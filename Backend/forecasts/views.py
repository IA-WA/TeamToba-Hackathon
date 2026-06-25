from django.shortcuts import render

# Create your views here.

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status
from datetime import datetime
from forecasts.service import MLForecastService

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