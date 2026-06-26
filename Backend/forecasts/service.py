from decimal import Decimal

from django.db.models import Max, Min, Sum
from django.db.models.functions import TruncMonth, TruncQuarter

from .models import TotalSalesPrediction, ProvinceSalesPrediction, ItemSalesPrediction


FORECAST_DIMENSIONS = {"total", "item", "province"}
FORECAST_TIME_GRAINS = {"day", "month", "quarter"}
FORECAST_METRICS = {
    "predicted",
    "actual_2023",
    "projected_change",
    "projected_change_percent",
}


DIMENSION_CONFIG = {
    "total": {
        "model": TotalSalesPrediction,
        "entity_field": None,
        "filter_key": None,
    },
    "item": {
        "model": ItemSalesPrediction,
        "entity_field": "item",
        "filter_key": "items",
    },
    "province": {
        "model": ProvinceSalesPrediction,
        "entity_field": "province",
        "filter_key": "provinces",
    },
}


TIME_GRAIN_TRUNCATORS = {
    "month": TruncMonth,
    "quarter": TruncQuarter,
}


class MLForecastService:
    def query_forecast(
        self,
        start_date,
        end_date,
        dimension="total",
        time_grain="month",
        metric="predicted",
        filters=None,
        limit=10,
    ):
        filters = filters or {}
        config = DIMENSION_CONFIG[dimension]
        model = config["model"]
        entity_field = config["entity_field"]

        queryset = model.objects.filter(transaction_date__range=[start_date, end_date])
        filters_applied = {"items": [], "provinces": []}

        if entity_field:
            filter_key = config["filter_key"]
            selected_values = self._clean_filter_values(filters.get(filter_key, []))
            filters_applied[filter_key] = selected_values

            if selected_values:
                queryset = queryset.filter(**{f"{entity_field}__in": selected_values})
            elif limit:
                queryset = self._limit_to_top_entities(queryset, entity_field, metric, limit)

        data = self._get_grouped_predictions(queryset, entity_field, time_grain)
        summary = self._get_summary(queryset)

        return {
            "metadata": {
                "date_range": {
                    "start": str(start_date),
                    "end": str(end_date),
                },
                "dimension": dimension,
                "time_grain": time_grain,
                "metric": metric,
                "filters_applied": filters_applied,
                "row_count": len(data),
            },
            "summary": summary,
            "data": data,
        }

    def get_options(self):
        date_ranges = [
            model.objects.aggregate(
                start=Min("transaction_date"),
                end=Max("transaction_date"),
            )
            for model in (TotalSalesPrediction, ProvinceSalesPrediction, ItemSalesPrediction)
        ]
        start_dates = [item["start"] for item in date_ranges if item["start"]]
        end_dates = [item["end"] for item in date_ranges if item["end"]]

        items = list(
            ItemSalesPrediction.objects.order_by("item")
            .values_list("item", flat=True)
            .distinct()
        )
        provinces = list(
            ProvinceSalesPrediction.objects.order_by("province")
            .values_list("province", flat=True)
            .distinct()
        )

        return {
            "date_range": {
                "start": str(min(start_dates)) if start_dates else None,
                "end": str(max(end_dates)) if end_dates else None,
            },
            "items": items,
            "provinces": provinces,
        }

    def get_forecast_metrics(self, start_date, end_date, metrics):
        response_payload = {
            "metadata": {
                "forecast_start_date": str(start_date),
                "forecast_end_date": str(end_date),
                "metrics": metrics
            },
            "data": {}
        }

        if "predicted_total_sales" in metrics:
            response_payload["data"]["predicted_total_sales"] = self._get_total_predictions(start_date, end_date)

        if "predicted_sales_by_province" in metrics:
            response_payload["data"]["predicted_sales_by_province"] = self._get_province_predictions(start_date, end_date)

        if "predicted_item_sales" in metrics:
            response_payload["data"]["predicted_item_sales"] = self._get_item_predictions(start_date, end_date)

        return response_payload

    def _get_total_predictions(self, start_date, end_date):
        queryset = TotalSalesPrediction.objects.filter(
            transaction_date__range=[start_date, end_date]
        )

        final_list = []
        for record in queryset:
            data_dict = {
                "date": str(record.transaction_date),
                "predicted_total": float(record.predicted),
                "actual_2023": float(record.actual_2023),
                "projected_growth": float(record.projected_change),
                "projected_change": float(record.projected_change),
                "projected_change_percent": self._get_change_percent(
                    record.projected_change,
                    record.actual_2023,
                ),
            }
            final_list.append(data_dict)

        return final_list

    def _get_province_predictions(self, start_date, end_date):
        queryset = ProvinceSalesPrediction.objects.filter(
            transaction_date__range=[start_date, end_date]
        )

        final_list = []
        for record in queryset:
            data_dict = {
                "date": str(record.transaction_date),
                "province": record.province,
                "predicted_total": float(record.predicted),
                "actual_2023": float(record.actual_2023),
                "projected_growth": float(record.projected_change),
                "projected_change": float(record.projected_change),
                "projected_change_percent": self._get_change_percent(
                    record.projected_change,
                    record.actual_2023,
                ),
            }
            final_list.append(data_dict)

        return final_list

    def _get_item_predictions(self, start_date, end_date):
        queryset = ItemSalesPrediction.objects.filter(
            transaction_date__range=[start_date, end_date]
        )

        final_list = []
        for record in queryset:
            data_dict = {
                "date": str(record.transaction_date),
                "item": record.item,
                "predicted_total": float(record.predicted),
                "actual_2023": float(record.actual_2023),
                "projected_growth": float(record.projected_change),
                "projected_change": float(record.projected_change),
                "projected_change_percent": self._get_change_percent(
                    record.projected_change,
                    record.actual_2023,
                ),
            }
            final_list.append(data_dict)

        return final_list

    def _get_grouped_predictions(self, queryset, entity_field, time_grain):
        if time_grain == "day":
            period_field = "transaction_date"
            values = [period_field]
            grouped_queryset = queryset
        else:
            period_field = "period"
            values = [period_field]
            grouped_queryset = queryset.annotate(
                period=TIME_GRAIN_TRUNCATORS[time_grain]("transaction_date")
            )

        if entity_field:
            values.append(entity_field)

        grouped_rows = (
            grouped_queryset.values(*values)
            .annotate(
                predicted=Sum("predicted"),
                actual_2023=Sum("actual_2023"),
                projected_change=Sum("projected_change"),
            )
            .order_by(*values)
        )

        data = []
        for row in grouped_rows:
            predicted = row["predicted"] or Decimal("0")
            actual_2023 = row["actual_2023"] or Decimal("0")
            projected_change = row["projected_change"] or Decimal("0")
            item = {
                "date": self._serialize_date(row[period_field]),
                "predicted": float(predicted),
                "actual_2023": float(actual_2023),
                "projected_change": float(projected_change),
                "projected_change_percent": self._get_change_percent(
                    projected_change,
                    actual_2023,
                ),
            }

            if entity_field:
                item[entity_field] = row[entity_field]

            data.append(item)

        return data

    def _get_summary(self, queryset):
        summary = queryset.aggregate(
            predicted_total=Sum("predicted"),
            actual_2023_total=Sum("actual_2023"),
            projected_change=Sum("projected_change"),
        )
        predicted_total = summary["predicted_total"] or Decimal("0")
        actual_2023_total = summary["actual_2023_total"] or Decimal("0")
        projected_change = summary["projected_change"] or Decimal("0")

        return {
            "predicted_total": float(predicted_total),
            "actual_2023_total": float(actual_2023_total),
            "projected_change": float(projected_change),
            "projected_change_percent": self._get_change_percent(
                projected_change,
                actual_2023_total,
            ),
        }

    def _limit_to_top_entities(self, queryset, entity_field, metric, limit):
        ranked_rows = list(
            queryset.values(entity_field).annotate(
                predicted=Sum("predicted"),
                actual_2023=Sum("actual_2023"),
                projected_change=Sum("projected_change"),
            )
        )
        ranked_rows.sort(
            key=lambda row: self._get_metric_value(row, metric),
            reverse=True,
        )
        top_entities = [row[entity_field] for row in ranked_rows[:limit]]
        return queryset.filter(**{f"{entity_field}__in": top_entities})

    def _get_metric_value(self, row, metric):
        if metric == "projected_change_percent":
            return Decimal(
                str(
                    self._get_change_percent(
                        row["projected_change"] or Decimal("0"),
                        row["actual_2023"] or Decimal("0"),
                    )
                )
            )

        if metric == "projected_change":
            return row["projected_change"] or Decimal("0")

        if metric == "actual_2023":
            return row["actual_2023"] or Decimal("0")

        return row["predicted"] or Decimal("0")

    def _clean_filter_values(self, values):
        if not isinstance(values, list):
            return []

        return [value for value in values if value]

    def _get_change_percent(self, projected_change, actual_2023):
        if not actual_2023:
            return 0.0

        return float((projected_change / actual_2023) * Decimal("100"))

    def _serialize_date(self, value):
        if hasattr(value, "date"):
            value = value.date()

        return value.isoformat()
