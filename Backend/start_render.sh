#!/bin/sh
set -eu

python manage.py migrate --noinput
python manage.py collectstatic --noinput
python manage.py create_demo_user
python manage.py seed_transactions
python manage.py seed_predictions

exec gunicorn buglife.wsgi:application \
    --bind "0.0.0.0:${PORT:-10000}" \
    --workers 2 \
    --timeout 120
