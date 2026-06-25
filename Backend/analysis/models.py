from django.db import models


class SalesTransaction(models.Model):
    item = models.CharField(max_length=64, db_index=True)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    price_per_unit = models.DecimalField(max_digits=10, decimal_places=2)
    total_spent = models.DecimalField(max_digits=12, decimal_places=2)
    payment_method = models.CharField(max_length=64, db_index=True)
    location = models.CharField(max_length=64, db_index=True)
    transaction_date = models.DateField(db_index=True)
    province = models.CharField(max_length=32, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=["transaction_date", "item"]),
            models.Index(fields=["transaction_date", "province"]),
            models.Index(fields=["transaction_date", "location"]),
            models.Index(fields=["transaction_date", "payment_method"]),
        ]
        ordering = ["transaction_date", "id"]

    def __str__(self):
        return f"{self.item} - {self.transaction_date}"
