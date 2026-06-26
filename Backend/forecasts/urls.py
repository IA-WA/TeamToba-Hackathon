from django.urls import path

from .views import ForecastOptionsView, ForecastQueryView


urlpatterns = [
    path("options/", ForecastOptionsView.as_view(), name="forecast-options"),
    path("query/", ForecastQueryView.as_view(), name="forecast-query"),
]
