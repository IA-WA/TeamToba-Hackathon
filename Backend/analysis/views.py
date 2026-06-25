from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from datetime import datetime
from analysis.service import HistoricalAnalyticsService

class HistoricalAnalyticsView(APIView):
    def post(self, request, *args, **kwargs):
        payload = request.data
        start_date_raw = payload.get("start_date")
        end_date_raw = payload.get("end_date")
        metrics = payload.get("metrics", [])
        branches = payload.get("branches", [])

        if not start_date_raw or not end_date_raw or not metrics:
            return Response(
                {"error": "Missing required fields: start_date, end_date, or metrics."},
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
                {"error": "start_date cannot exceed end_date."},
                status=status.HTTP_400_BAD_REQUEST
            )

        service = HistoricalAnalyticsService()
        response_payload = service.get_aggregated_metrics(
            start_date, end_date, metrics, branches
        )

        return Response(response_payload, status=status.HTTP_200_OK)