import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Create or update a non-administrator portfolio demo user."

    def handle(self, *args, **options):
        username = os.getenv("DEMO_USERNAME")
        email = os.getenv("DEMO_EMAIL", "demo@example.invalid")
        password = os.getenv("DEMO_PASSWORD")

        if not username:
            raise CommandError("DEMO_USERNAME is required.")
        if not password:
            raise CommandError("DEMO_PASSWORD is required.")

        User = get_user_model()
        user = User.objects.filter(username=username).first()

        if user and (user.is_staff or user.is_superuser):
            raise CommandError(
                f"Refusing to convert privileged user '{username}' into a demo user."
            )

        if user is None:
            user = User(username=username)
            action = "Created"
        else:
            action = "Updated"

        user.email = email
        user.is_active = True
        user.is_staff = False
        user.is_superuser = False
        user.set_password(password)
        user.save()

        self.stdout.write(
            self.style.SUCCESS(f"{action} non-administrator demo user '{username}'.")
        )
