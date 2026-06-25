import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Create the configured superuser if it does not already exist."

    def handle(self, *args, **options):
        username = os.getenv("DEV_SUPERUSER_USERNAME")
        email = os.getenv("DEV_SUPERUSER_EMAIL")
        password = os.getenv("DEV_SUPERUSER_PASSWORD")

        if not username:
            raise CommandError("DEV_SUPERUSER_USERNAME is required.")
        if not password:
            raise CommandError("DEV_SUPERUSER_PASSWORD is required.")
        if not email:
            raise CommandError("DEV_SUPERUSER_EMAIL is required.")

        User = get_user_model()
        if User.objects.filter(username=username).exists():
            self.stdout.write(
                self.style.WARNING(f"Superuser '{username}' already exists. Skipping creation.")
            )
            return

        User.objects.create_superuser(
            username=username,
            email=email,
            password=password,
        )
        self.stdout.write(self.style.SUCCESS(f"Created superuser '{username}'."))
