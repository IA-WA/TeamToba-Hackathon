FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

COPY Backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY Backend/ ./
COPY Dataset/ /data/

ENV CLEANED_DATA_PATH=/data/cleanedData.csv

CMD ["sh", "-c", "gunicorn buglife.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers 2 --timeout 120"]
