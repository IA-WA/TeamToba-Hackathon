from django.contrib import admin

from .models import ItemSalesPrediction, ProvinceSalesPrediction, TotalSalesPrediction


@admin.register(TotalSalesPrediction)
class TotalSalesPredictionAdmin(admin.ModelAdmin):
    list_display = ("transaction_date", "totals", "actual_2023", "projected_growth")
    list_filter = ("transaction_date",)
    date_hierarchy = "transaction_date"


@admin.register(ProvinceSalesPrediction)
class ProvinceSalesPredictionAdmin(admin.ModelAdmin):
    list_display = ("transaction_date", "province", "totals", "actual_2023", "projected_growth")
    list_filter = ("province", "transaction_date")
    search_fields = ("province",)
    date_hierarchy = "transaction_date"


@admin.register(ItemSalesPrediction)
class ItemSalesPredictionAdmin(admin.ModelAdmin):
    list_display = ("transaction_date", "item", "totals", "actual_2023", "projected_growth")
    list_filter = ("item", "transaction_date")
    search_fields = ("item",)
    date_hierarchy = "transaction_date"