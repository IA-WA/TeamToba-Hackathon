import csv
import os
from datetime import datetime
from decimal import Decimal, InvalidOperation
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from forecasts.models import (
    ItemSalesPrediction,
    ProvinceSalesPrediction,
    TotalSalesPrediction,
)


DATE_FORMATS = ("%Y-%m-%d", "%m-%d-%Y", "%d-%m-%Y")
TOTAL_COLUMNS = {"Transaction Date", "Totals"}
PROVINCE_COLUMNS = {"Transaction Date", "Province", "Totals"}
ITEM_COLUMNS = {"Transaction Date", "Item", "Totals"}


def default_prediction_path(filename):
    docker_path = Path("/data/output") / filename
    if docker_path.exists():
        return docker_path
    return settings.BASE_DIR.parent / "Dataset" / "output" / filename


class Command(BaseCommand):
    help = "Seed sales prediction data from real ML prediction CSV exports."

    def add_arguments(self, parser):
        parser.add_argument(
            "--total-path",
            default=os.getenv(
                "PREDICTED_TOTAL_SALES_PATH",
                default_prediction_path("predicted_Ttotal_sales.csv"),
            ),
            help="Path to predicted_Ttotal_sales.csv.",
        )
        parser.add_argument(
            "--province-path",
            default=os.getenv(
                "PREDICTED_PROVINCE_SALES_PATH",
                default_prediction_path("predicted_province_sales.csv"),
            ),
            help="Path to predicted_province_sales.csv.",
        )
        parser.add_argument(
            "--item-path",
            default=os.getenv(
                "PREDICTED_ITEM_SALES_PATH",
                default_prediction_path("predicted_items_sales.csv"),
            ),
            help="Path to predicted_items_sales.csv.",
        )
        parser.add_argument(
            "--force",
            action="store_true",
            help="Clear and re-import prediction rows even when prediction tables already have rows.",
        )
        parser.add_argument(
            "--batch-size",
            type=int,
            default=1000,
            help="Rows to insert per bulk_create batch.",
        )

    def handle(self, *args, **options):
        paths = {
            "total": Path(options["total_path"]),
            "province": Path(options["province_path"]),
            "item": Path(options["item_path"]),
        }
        for label, csv_path in paths.items():
            if not csv_path.exists():
                raise CommandError(
                    f"{label.title()} prediction CSV file not found: {csv_path}")

        models = (TotalSalesPrediction,
                  ProvinceSalesPrediction, ItemSalesPrediction)
        existing_count = sum(model.objects.count() for model in models)
        if existing_count > 0 and not options["force"]:
            self.stdout.write(
                self.style.WARNING(
                    f"Skipping seed. Prediction tables already have {existing_count} rows."
                )
            )
            return

        total_predictions = self._read_total_predictions(paths["total"])
        province_predictions = self._read_province_predictions(
            paths["province"])
        item_predictions = self._read_item_predictions(paths["item"])

        with transaction.atomic():
            if options["force"]:
                for model in models:
                    model.objects.all().delete()

            TotalSalesPrediction.objects.bulk_create(
                total_predictions,
                batch_size=options["batch_size"],
            )
            ProvinceSalesPrediction.objects.bulk_create(
                province_predictions,
                batch_size=options["batch_size"],
            )
            ItemSalesPrediction.objects.bulk_create(
                item_predictions,
                batch_size=options["batch_size"],
            )

        self.stdout.write(
            self.style.SUCCESS(
                "Seed complete. "
                f"Inserted {len(total_predictions)} total, "
                f"{len(province_predictions)} province, "
                f"and {len(item_predictions)} item prediction rows."
            )
        )

    def _read_total_predictions(self, csv_path):
        predictions = []
        for line_number, row in self._read_csv_rows(csv_path, TOTAL_COLUMNS):
            try:
                predictions.append(
                    TotalSalesPrediction(
                        transaction_date=self._parse_date(
                            row["Transaction Date"]),
                        predicted=self._parse_decimal(row["Predicted"]),
                        actual_2023=self._parse_decimal(row["Actual 2023"]),
                        projected_change=self._parse_decimal(
                            row["Projected Growth"]),
                    )
                )
            except (InvalidOperation, KeyError, ValueError) as exc:
                raise CommandError(
                    f"Invalid total prediction on CSV line {line_number}: {exc}") from exc
        return predictions

    def _read_province_predictions(self, csv_path):
        predictions = []
        for line_number, row in self._read_csv_rows(csv_path, PROVINCE_COLUMNS):
            try:
                predictions.append(
                    ProvinceSalesPrediction(
                        transaction_date=self._parse_date(
                            row["Transaction Date"]),
                        province=row["Province"],
                        predicted=self._parse_decimal(row["Predicted"]),
                        actual_2023=self._parse_decimal(row["Actual 2023"]),
                        projected_change=self._parse_decimal(
                            row["Projected Growth"]),
                    )
                )
            except (InvalidOperation, KeyError, ValueError) as exc:
                raise CommandError(
                    f"Invalid province prediction on CSV line {line_number}: {exc}"
                ) from exc
        return predictions

    def _read_item_predictions(self, csv_path):
        predictions = []
        for line_number, row in self._read_csv_rows(csv_path, ITEM_COLUMNS):
            try:
                predictions.append(
                    ItemSalesPrediction(
                        transaction_date=self._parse_date(
                            row["Transaction Date"]),
                        item=row["Item"],
                        predicted=self._parse_decimal(row["Predicted"]),
                        actual_2023=self._parse_decimal(row["Actual 2023"]),
                        projected_change=self._parse_decimal(
                            row["Projected Growth"]),
                    )
                )
            except (InvalidOperation, KeyError, ValueError) as exc:
                raise CommandError(
                    f"Invalid item prediction on CSV line {line_number}: {exc}") from exc
        return predictions

    def _read_csv_rows(self, csv_path, expected_columns):
        with csv_path.open(newline="", encoding="utf-8-sig") as handle:
            reader = csv.DictReader(handle, skipinitialspace=True)
            missing_columns = expected_columns - set(reader.fieldnames or [])
            if missing_columns:
                missing = ", ".join(sorted(missing_columns))
                raise CommandError(
                    f"{csv_path} is missing required columns: {missing}")

            for line_number, row in enumerate(reader, start=2):
                yield line_number, row

    def _parse_date(self, value):
        cleaned_value = value.strip()
        for date_format in DATE_FORMATS:
            try:
                return datetime.strptime(cleaned_value, date_format).date()
            except ValueError:
                continue
        raise ValueError(f"Unsupported date format: {value}")

    def _parse_decimal(self, value):
        return Decimal(value.strip().replace(",", ""))
