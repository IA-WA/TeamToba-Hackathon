from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status
from datetime import datetime

from forecasts.service import MLForecastService
from forecasts.service import FORECAST_DIMENSIONS, FORECAST_METRICS, FORECAST_TIME_GRAINS


VALID_METRICS = {
    "predicted_total_sales",
    "predicted_sales_by_province",
    "predicted_item_sales",
}

DEFAULT_LIMIT = 10
MAX_LIMIT = 50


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
        response_payload = service.get_forecast_metrics(start_date, end_date, metrics)

        return Response(response_payload, status=status.HTTP_200_OK)


class ForecastOptionsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, *args, **kwargs):
        service = MLForecastService()
        return Response(service.get_options(), status=status.HTTP_200_OK)


class ForecastQueryView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        payload = request.data
        date_range = payload.get("date_range", {})
        start_date_raw = date_range.get("start")
        end_date_raw = date_range.get("end")
        dimension = payload.get("dimension", "total")
        time_grain = payload.get("time_grain", "month")
        metric = payload.get("metric", "predicted")
        filters = payload.get("filters", {})

        if not start_date_raw or not end_date_raw:
            return Response(
                {"error": "Missing required fields: date_range.start or date_range.end."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if dimension not in FORECAST_DIMENSIONS:
            return Response(
                {
                    "error": f"Invalid dimension: {dimension}.",
                    "valid_dimensions": sorted(FORECAST_DIMENSIONS),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if time_grain not in FORECAST_TIME_GRAINS:
            return Response(
                {
                    "error": f"Invalid time_grain: {time_grain}.",
                    "valid_time_grains": sorted(FORECAST_TIME_GRAINS),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if metric not in FORECAST_METRICS:
            return Response(
                {
                    "error": f"Invalid metric: {metric}.",
                    "valid_metrics": sorted(FORECAST_METRICS),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            start_date = datetime.strptime(start_date_raw, "%Y-%m-%d").date()
            end_date = datetime.strptime(end_date_raw, "%Y-%m-%d").date()
        except ValueError:
            return Response(
                {"error": "Invalid date format. Expected YYYY-MM-DD."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if start_date > end_date:
            return Response(
                {"error": "date_range.start cannot exceed date_range.end."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            limit = int(payload.get("limit", DEFAULT_LIMIT))
        except (TypeError, ValueError):
            return Response(
                {"error": "limit must be a positive integer."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if limit < 1:
            return Response(
                {"error": "limit must be a positive integer."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        service = MLForecastService()
        response_payload = service.query_forecast(
            start_date=start_date,
            end_date=end_date,
            dimension=dimension,
            time_grain=time_grain,
            metric=metric,
            filters=filters if isinstance(filters, dict) else {},
            limit=min(limit, MAX_LIMIT),
        )

        return Response(response_payload, status=status.HTTP_200_OK)
