from datetime import date, datetime
from decimal import Decimal

from django.db.models import F, Max, Min, Sum
from django.db.models.functions import TruncMonth, TruncQuarter

from .models import ItemSalesPrediction, ProvinceSalesPrediction, TotalSalesPrediction


FORECAST_MODELS = {
    "total": {
        "model": TotalSalesPrediction,
        "category_field": None,
        "filter_key": None,
    },
    "province": {
        "model": ProvinceSalesPrediction,
        "category_field": "province",
        "filter_key": "provinces",
    },
    "item": {
        "model": ItemSalesPrediction,
        "category_field": "item",
        "filter_key": "items",
    },
}

class ForecastQueryService:
    def get_options(self):
        bounds = TotalSalesPrediction.objects.aggregate(
            start=Min("transaction_date"),
            end=Max("transaction_date"),
        )

        return {
            "date_range": {
                "start": self._serialize_value(bounds["start"]),
                "end": self._serialize_value(bounds["end"]),
            },
            "items": list(
                ItemSalesPrediction.objects.order_by("item")
                .values_list("item", flat=True)
                .distinct()
            ),
            "provinces": list(
                ProvinceSalesPrediction.objects.order_by("province")
                .values_list("province", flat=True)
                .distinct()
            ),
        }

    def run(self, payload):
        dimension = payload.get("dimension", "total")
        time_grain = payload.get("time_grain", "month")
        metric = payload.get("metric", "predicted")
        limit = payload.get("limit", 10)
        date_range = payload.get("date_range") or {}
        start_date = date_range["start"]
        end_date = date_range["end"]

        config = FORECAST_MODELS[dimension]
        category_field = config["category_field"]

        queryset = config["model"].objects.filter(
            transaction_date__gte=start_date,
            transaction_date__lte=end_date,
        )
        queryset = self._apply_filters(queryset, config, payload.get("filters") or {})

        data = self._get_time_series(queryset, time_grain, category_field)
        breakdown = self._get_breakdown(queryset, category_field, metric, limit)
        summary = self._get_summary(queryset)

        return {
            "metadata": {
                "date_range": {
                    "start": self._serialize_value(start_date),
                    "end": self._serialize_value(end_date),
                },
                "dimension": dimension,
                "time_grain": time_grain,
                "metric": metric,
                "filters_applied": payload.get("filters") or {},
                "row_count": len(data),
            },
            "summary": summary,
            "breakdown": breakdown,
            "data": data,
        }

    def _apply_filters(self, queryset, config, filters):
        category_field = config["category_field"]
        filter_key = config["filter_key"]

        if not category_field or not filter_key:
            return queryset

        values = filters.get(filter_key) or []
        if not values:
            return queryset

        return queryset.filter(**{f"{category_field}__in": values})

    def _get_time_series(self, queryset, time_grain, category_field):
        values = ["date"]
        if category_field:
            values.append(category_field)

        queryset = (
            queryset.annotate(date=self._get_date_annotation(time_grain))
            .values(*values)
            .annotate(
                predicted=Sum("predicted"),
                actual_2023=Sum("actual_2023"),
                projected_change=Sum("projected_change"),
            )
            .order_by(*values)
        )

        return [self._serialize_forecast_row(row, category_field) for row in queryset]

    def _get_breakdown(self, queryset, category_field, metric, limit):
        if not category_field:
            return []

        rows = (
            queryset.values(category_field)
            .annotate(
                predicted=Sum("predicted"),
                actual_2023=Sum("actual_2023"),
                projected_change=Sum("projected_change"),
            )
            .order_by(category_field)
        )

        serialized_rows = [
            self._serialize_forecast_row(row, category_field) for row in rows
        ]
        serialized_rows.sort(
            key=lambda row: row.get(metric, Decimal("0")) or 0,
            reverse=True,
        )

        return serialized_rows[:limit]

    def _get_summary(self, queryset):
        summary = queryset.aggregate(
            predicted=Sum("predicted"),
            actual_2023=Sum("actual_2023"),
            projected_change=Sum("projected_change"),
        )

        return self._serialize_forecast_row(summary)

    def _get_date_annotation(self, time_grain):
        if time_grain == "quarter":
            return TruncQuarter("transaction_date")
        if time_grain == "month":
            return TruncMonth("transaction_date")
        return F("transaction_date")

    def _serialize_forecast_row(self, row, category_field=None):
        predicted = row.get("predicted") or Decimal("0")
        actual_2023 = row.get("actual_2023") or Decimal("0")
        projected_change = row.get("projected_change") or Decimal("0")

        serialized = {
            "predicted": self._serialize_value(predicted),
            "actual_2023": self._serialize_value(actual_2023),
            "projected_change": self._serialize_value(projected_change),
            "projected_change_percent": self._get_change_percent(
                projected_change,
                actual_2023,
            ),
        }

        if "date" in row:
            serialized["date"] = self._serialize_value(row["date"])

        if category_field:
            serialized[category_field] = row[category_field]

        return serialized

    def _get_change_percent(self, projected_change, actual_2023):
        if not actual_2023:
            return 0

        return round(float((projected_change / actual_2023) * Decimal("100")), 2)

    def _serialize_value(self, value):
        if isinstance(value, Decimal):
            return float(value)
        if isinstance(value, datetime):
            return value.date().isoformat()
        if isinstance(value, date):
            return value.isoformat()
        return value


class MLForecastService:
    def get_forecast_metrics(self, start_date, end_date, metrics):
        response_payload = {
            "metadata": {
                "forecast_start_date": str(start_date),
                "forecast_end_date": str(end_date),
                "metrics": metrics,
            },
            "data": {},
        }

        if "predicted_total_sales" in metrics:
            response_payload["data"]["predicted_total_sales"] = self._get_total_predictions(
                start_date,
                end_date,
            )

        if "predicted_sales_by_province" in metrics:
            response_payload["data"]["predicted_sales_by_province"] = (
                self._get_province_predictions(start_date, end_date)
            )

        if "predicted_item_sales" in metrics:
            response_payload["data"]["predicted_item_sales"] = self._get_item_predictions(
                start_date,
                end_date,
            )

        return response_payload

    def _get_total_predictions(self, start_date, end_date):
        queryset = TotalSalesPrediction.objects.filter(
            transaction_date__range=[start_date, end_date]
        )

        return [self._serialize_legacy_record(record) for record in queryset]

    def _get_province_predictions(self, start_date, end_date):
        queryset = ProvinceSalesPrediction.objects.filter(
            transaction_date__range=[start_date, end_date]
        )

        return [
            self._serialize_legacy_record(record, {"province": record.province})
            for record in queryset
        ]

    def _get_item_predictions(self, start_date, end_date):
        queryset = ItemSalesPrediction.objects.filter(
            transaction_date__range=[start_date, end_date]
        )

        return [
            self._serialize_legacy_record(record, {"item": record.item})
            for record in queryset
        ]

    def _serialize_legacy_record(self, record, extra_fields=None):
        actual_2023 = record.actual_2023
        projected_change = record.projected_change
        projected_change_percent = 0
        if actual_2023:
            projected_change_percent = round(
                float((projected_change / actual_2023) * Decimal("100")),
                2,
            )

        data = {
            "date": str(record.transaction_date),
            "predicted_total": float(record.predicted),
            "actual_2023": float(actual_2023),
            "projected_change": float(projected_change),
            "projected_growth": float(projected_change),
            "projected_change_percent": projected_change_percent,
        }

        if extra_fields:
            data.update(extra_fields)

        return data
