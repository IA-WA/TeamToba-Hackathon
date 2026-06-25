from django.contrib import admin

from .models import SalesTransaction


@admin.register(SalesTransaction)
class SalesTransactionAdmin(admin.ModelAdmin):
    list_display = (
        "transaction_date",
        "item",
        "quantity",
        "total_spent",
        "province",
        "location",
        "payment_method",
    )
    list_filter = ("item", "province", "location", "payment_method", "transaction_date")
    search_fields = ("item", "province")
    date_hierarchy = "transaction_date"
