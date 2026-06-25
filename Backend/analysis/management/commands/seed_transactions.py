import csv
import os
from decimal import Decimal, InvalidOperation
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from analysis.models import SalesTransaction


EXPECTED_COLUMNS = {
    "Item",
    "Quantity",
    "Price Per Unit",
    "Total Spent",
    "Payment Method",
    "Location",
    "Transaction Date",
    "Province",
}


class Command(BaseCommand):
    help = "Seed sales transactions from the cleaned CSV."

    def add_arguments(self, parser):
        parser.add_argument(
            "--path",
            default=os.getenv("CLEANED_DATA_PATH", "/data/cleanedData.csv"),
            help="Path to cleanedData.csv inside the container.",
        )
        parser.add_argument(
            "--force",
            action="store_true",
            help="Import even when the sales transaction table already has rows.",
        )
        parser.add_argument(
            "--batch-size",
            type=int,
            default=1000,
            help="Rows to insert per bulk_create batch.",
        )

    def handle(self, *args, **options):
        csv_path = Path(options["path"])
        if not csv_path.exists():
            raise CommandError(f"CSV file not found: {csv_path}")

        existing_count = SalesTransaction.objects.count()
        if existing_count > 0 and not options["force"]:
            self.stdout.write(
                self.style.WARNING(
                    f"Skipping seed. SalesTransaction already has {existing_count} rows."
                )
            )
            return

        transactions = self._read_transactions(csv_path)
        before_count = SalesTransaction.objects.count()

        with transaction.atomic():
            SalesTransaction.objects.bulk_create(
                transactions,
                batch_size=options["batch_size"],
            )

        after_count = SalesTransaction.objects.count()
        inserted_count = after_count - before_count
        self.stdout.write(
            self.style.SUCCESS(
                f"Seed complete. Read {len(transactions)} rows, inserted {inserted_count} new rows."
            )
        )

    def _read_transactions(self, csv_path):
        transactions = []

        with csv_path.open(newline="", encoding="utf-8-sig") as handle:
            reader = csv.DictReader(handle)
            missing_columns = EXPECTED_COLUMNS - set(reader.fieldnames or [])
            if missing_columns:
                missing = ", ".join(sorted(missing_columns))
                raise CommandError(f"CSV is missing required columns: {missing}")

            for line_number, row in enumerate(reader, start=2):
                try:
                    transactions.append(
                        SalesTransaction(
                            item=row["Item"],
                            quantity=Decimal(row["Quantity"]),
                            price_per_unit=Decimal(row["Price Per Unit"]),
                            total_spent=Decimal(row["Total Spent"]),
                            payment_method=row["Payment Method"],
                            location=row["Location"],
                            transaction_date=row["Transaction Date"],
                            province=row["Province"],
                        )
                    )
                except (InvalidOperation, KeyError, ValueError) as exc:
                    raise CommandError(f"Invalid data on CSV line {line_number}: {exc}") from exc

        return transactions
