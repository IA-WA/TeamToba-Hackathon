from django.db import models


class TotalSalesPrediction(models.Model):
    transaction_date = models.DateField(db_index=True)
    predicted = models.DecimalField(max_digits=12, decimal_places=2)
    actual_2023 = models.DecimalField(
        max_digits=12, decimal_places=2, default=0)
    projected_change = models.DecimalField(
        max_digits=12, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["transaction_date", "id"]

    def __str__(self):
        return f"Total sales prediction - {self.transaction_date}"


class ProvinceSalesPrediction(models.Model):
    transaction_date = models.DateField(db_index=True)
    province = models.CharField(max_length=32, db_index=True)
    predicted = models.DecimalField(max_digits=12, decimal_places=2)
    actual_2023 = models.DecimalField(
        max_digits=12, decimal_places=2, default=0)
    projected_change = models.DecimalField(
        max_digits=12, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=["transaction_date", "province"]),
        ]
        ordering = ["transaction_date", "province", "id"]

    def __str__(self):
        return f"{self.province} sales prediction - {self.transaction_date}"


class ItemSalesPrediction(models.Model):
    transaction_date = models.DateField(db_index=True)
    item = models.CharField(max_length=64, db_index=True)
    predicted = models.DecimalField(max_digits=12, decimal_places=2)
    actual_2023 = models.DecimalField(
        max_digits=12, decimal_places=2, default=0)
    projected_change = models.DecimalField(
        max_digits=12, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=["transaction_date", "item"]),
        ]
        ordering = ["transaction_date", "item", "id"]

    def __str__(self):
        return f"{self.item} sales prediction - {self.transaction_date}"
