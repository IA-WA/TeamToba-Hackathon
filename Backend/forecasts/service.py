from .models import TotalSalesPrediction, ProvinceSalesPrediction, ItemSalesPrediction


class MLForecastService:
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
                "predicted_total": float(record.totals),
                "actual_2023": float(record.actual_2023),
                "projected_growth": float(record.projected_growth),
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
                "predicted_total": float(record.totals),
                "actual_2023": float(record.actual_2023),
                "projected_growth": float(record.projected_growth),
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
                "predicted_total": float(record.totals),
                "actual_2023": float(record.actual_2023),
                "projected_growth": float(record.projected_growth),
            }
            final_list.append(data_dict)

        return final_list