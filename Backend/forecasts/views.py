from django.shortcuts import render

from forecasts.service import ForecastQueryService, MLForecastService


VALID_METRICS = {
    "predicted_total_sales",
    "predicted_sales_by_province",
    "predicted_item_sales",
}

VALID_DIMENSIONS = {"total", "item", "province"}
VALID_TIME_GRAINS = {"day", "month", "quarter"}
VALID_QUERY_METRICS = {
    "predicted",
    "actual_2023",
    "projected_change",
    "projected_change_percent",
}
MAX_LIMIT = 50


class ForecastOptionsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, *args, **kwargs):
        service = ForecastQueryService()
        return Response(service.get_options(), status=status.HTTP_200_OK)


class ForecastQueryView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        payload = request.data
        date_range = payload.get("date_range") or {}
        start_date_raw = date_range.get("start")
        end_date_raw = date_range.get("end")
        dimension = payload.get("dimension", "total")
        time_grain = payload.get("time_grain", "month")
        metric = payload.get("metric", "predicted")
        limit = payload.get("limit", 10)

        if not start_date_raw or not end_date_raw:
            return Response(
                {"error": "date_range.start and date_range.end are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if dimension not in VALID_DIMENSIONS:
            return Response(
                {
                    "error": f"Invalid dimension: {dimension}.",
                    "valid_dimensions": sorted(VALID_DIMENSIONS),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if time_grain not in VALID_TIME_GRAINS:
            return Response(
                {
                    "error": f"Invalid time_grain: {time_grain}.",
                    "valid_time_grains": sorted(VALID_TIME_GRAINS),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if metric not in VALID_QUERY_METRICS:
            return Response(
                {
                    "error": f"Invalid metric: {metric}.",
                    "valid_metrics": sorted(VALID_QUERY_METRICS),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            start_date = datetime.strptime(start_date_raw, "%Y-%m-%d").date()
            end_date = datetime.strptime(end_date_raw, "%Y-%m-%d").date()
            limit = int(limit)
        except (TypeError, ValueError):
            return Response(
                {
                    "error": (
                        "Invalid request. Dates must use YYYY-MM-DD and limit must be a number."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if start_date > end_date:
            return Response(
                {"error": "date_range.start cannot exceed date_range.end."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if limit < 1 or limit > MAX_LIMIT:
            return Response(
                {"error": f"limit must be between 1 and {MAX_LIMIT}."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        normalized_payload = {
            **payload,
            "date_range": {
                "start": start_date,
                "end": end_date,
            },
            "dimension": dimension,
            "time_grain": time_grain,
            "metric": metric,
            "limit": limit,
            "filters": payload.get("filters") or {},
        }

        service = ForecastQueryService()
        return Response(service.run(normalized_payload), status=status.HTTP_200_OK)


class DemandForecastView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        payload = request.data
        start_date_raw = payload.get("forecast_start_date")
        end_date_raw = payload.get("forecast_end_date")
        metrics = payload.get("metrics", [])

        if not start_date_raw or not end_date_raw or not metrics:
            return Response(
                {"error": "Missing required fields: forecast_start_date, forecast_end_date, or metrics."},
                status=status.HTTP_400_BAD_REQUEST
            )

        invalid_metrics = [m for m in metrics if m not in VALID_METRICS]
        if invalid_metrics:
            return Response(
                {
                    "error": f"Invalid metric(s): {', '.join(invalid_metrics)}.",
                    "valid_metrics": sorted(VALID_METRICS),
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            start_date = datetime.strptime(start_date_raw, "%Y-%m-%d").date()
            end_date = datetime.strptime(end_date_raw, "%Y-%m-%d").date()
        except ValueError:
            return Response(
                {"error": "Invalid date format. Expected YYYY-MM-DD."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if start_date > end_date:
            return Response(
                {"error": "forecast_start_date cannot exceed forecast_end_date."},
                status=status.HTTP_400_BAD_REQUEST
            )

        service = MLForecastService()
        response_payload = service.get_forecast_metrics(
            start_date, end_date, metrics)

        return Response(response_payload, status=status.HTTP_200_OK)
