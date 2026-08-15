# CanAI Cafe Intelligence

CanAI Cafe Intelligence is TeamToba's end-to-end submission for the June 2026 CanAI Garage Hackathon. It turns a deliberately messy year of cafe transaction data into a cleaned analytical dataset, business summaries, 2024 sales forecasts, and an authenticated web dashboard.

The repository contains the complete workflow:

1. Clean the raw 2023 transactions.
2. Generate daily, item-level, and province-level time-series features.
3. Train three XGBoost forecasting models.
4. Export historical summaries and 2024 predictions.
5. Seed those results into PostgreSQL through Django.
6. Explore the results in a React dashboard.

## What the application shows

After signing in, the dashboard has three views:

- **Overview** - 2023 KPIs and charts for monthly revenue, weekday demand, product performance, and regional performance. This view reads pre-generated JSON files shipped with the frontend.
- **Forecasting** - interactive 2024 forecasts by total sales, product, or province. Users can select the date range, time grain, metric, entity, and top-N limit. This view queries the Django forecast API.
- **Historical Analysis** - date, product, and province filters over the cleaned 2023 transactions. This view queries the authenticated Django historical analytics API.

## Technology stack

- **Frontend:** React 19, Vite 8, Recharts
- **Backend:** Python 3.12, Django 6, Django REST Framework, token authentication
- **Database:** PostgreSQL 16
- **Data and ML:** pandas, NumPy, scikit-learn, XGBoost, Jupyter notebooks
- **Runtime:** Docker Compose

## Repository layout

```text
TeamToba-Hackathon/
|-- Backend/                         Django API and database models
|   |-- analysis/                    Historical transaction API and seeding
|   |-- forecasts/                   Forecast API, models, and seeding
|   `-- buglife/                     Django settings and root URL configuration
|-- Data-Handling/
|   |-- dataCleaning.ipynb           Raw-data cleaning workflow
|   |-- featureEngineering.ipynb     Calendar, lag, and rolling features
|   `-- modelling.ipynb              XGBoost training and 2024 forecasting
|-- DataAnalysis/
|   |-- analysis.py                  Historical summaries and recommendations
|   `-- Outputs/                     Generated analysis JSON files
|-- Dataset/
|   |-- CanAI-Cafe-2023-Sales-Information.*  Original CSV/XLSX data
|   |-- cleanedData.csv              Cleaned transactions used by Django
|   |-- FeatureEngineeredSets/       Model-ready intermediate datasets
|   `-- output/                      Saved models and 2024 forecast CSVs
|-- Frontend/buglife/                React application
|   `-- public/data/                 Static JSON used by the Overview page
|-- Hackathon-Info/                  Challenge, kickoff, and runbook documents
|-- docker-compose.yml               Full local application stack
`-- .env.example                     Development configuration template
```

## Quick start with Docker

Docker is the recommended way to run the project. It starts PostgreSQL, installs the backend and frontend dependencies, applies migrations, creates a development user, imports all data, and starts both servers.

### Prerequisites

- Docker Desktop, or Docker Engine with the Compose plugin
- At least 2 GB of free memory for the three containers
- Ports `5173`, `8000`, and `5432` available locally

### 1. Configure the environment

From the `TeamToba-Hackathon` directory, create `.env` from the example file.

Linux/macOS:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

The included values are intended only for local development. In particular, change the database password, Django secret, and development superuser credentials before using the application in any shared environment.

### 2. Build and start the application

```bash
docker compose up --build
```

The first build downloads the base images and installs dependencies, so it takes longer than later starts. Keep this terminal open while using the application.

### 3. Open the dashboard

Visit [http://localhost:5173](http://localhost:5173) and sign in with the default development account:

```text
Username: admin
Password: admin
```

The account comes from `.env.example`. If you changed `DEV_SUPERUSER_USERNAME` or `DEV_SUPERUSER_PASSWORD`, use the new values instead.

Other useful URLs:

- Django admin: [http://localhost:8000/admin/](http://localhost:8000/admin/)
- Forecast options API: [http://localhost:8000/api/forecasts/options/](http://localhost:8000/api/forecasts/options/)
- Browsable API login: [http://localhost:8000/api-auth/login/](http://localhost:8000/api-auth/login/)

### 4. Stop the application

```bash
docker compose down
```

This stops the containers but preserves the PostgreSQL volume. To delete the local database and force a clean import on the next start, run:

```bash
docker compose down -v
```

`down -v` permanently removes this project's local PostgreSQL data volume.

## Expected startup output

On a new database, the backend performs these operations automatically:

- waits for PostgreSQL to become healthy;
- creates and applies Django migrations;
- creates the configured development superuser;
- imports **9,742** cleaned transactions;
- imports **366** total, **1,464** province, and **2,928** item forecast rows;
- starts Django on `0.0.0.0:8000`;
- starts Vite on `0.0.0.0:5173`.

Representative backend messages are:

```text
Created superuser 'admin'.
Seed complete. Read 9742 rows, inserted 9742 new rows.
Seed complete. Inserted 366 total, 1464 province, and 2928 item prediction rows.
Starting development server at http://0.0.0.0:8000/
```

On later starts, the transaction import and superuser creation report that existing records were found. Forecast rows are deliberately refreshed on every start because Compose runs `seed_predictions --force`.

## Expected dashboard results

The supplied artifacts cover 2023 historical data and a full leap-year forecast from January 1 through December 31, 2024.

### Historical data

The main 2023 results are:

| Metric | Expected value |
|---|---:|
| Cleaned transactions | 9,742 |
| Total revenue | $84,169.00 CAD |
| Average order value | $8.64 CAD |
| Top product | Sandwich ($20,128.00) |
| Top known province | BC ($27,741.00) |
| Best month | August 2023 ($7,641.50) |
| Worst month | July 2023 ($6,464.50) |

The product mix is led by sandwich (23.9% of revenue) and coffee (22.4%). Weekday revenue averages about $14.9K per day-of-week bucket, while Saturday and Sunday are each below $5.1K for the year. The analysis also flags 607 high-value transactions using an interquartile-range rule.

### Forecast data

The default full-year 2024 total forecast produces:

| Metric | Expected value |
|---|---:|
| Predicted 2024 sales | $85,301.34 CAD |
| Weekday-matched 2023 baseline | $84,838.03 CAD |
| Projected change | +$463.31 (+0.55%) |
| Highest predicted month | January 2024 ($7,521.65) |

The UI formats large currency values compactly, so the KPI cards may display values such as `$85K` while chart tooltips and the underlying API retain more precision.

## API overview

The frontend uses Django REST Framework token authentication. Login returns a token that the browser stores under `canaiAuthToken` in local storage.

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| POST | `/api/auth/login/` | Obtain a login token | No |
| POST | `/historicalAnalyticsView/` | Aggregate historical metrics | Token required |
| GET | `/api/forecasts/options/` | Get forecast date, item, and province options | No |
| POST | `/api/forecasts/query/` | Query grouped forecast data | No |
| POST | `/MLForecastService/` | Legacy forecast response | No |
| GET | `/admin/` | Django administration | Session login |

Example login:

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin"}'
```

Expected response:

```json
{"key":"<authentication-token>"}
```

Example forecast query:

```bash
curl -X POST http://localhost:8000/api/forecasts/query/ \
  -H "Content-Type: application/json" \
  -d '{
    "date_range":{"start":"2024-01-01","end":"2024-12-31"},
    "dimension":"total",
    "time_grain":"month",
    "metric":"predicted",
    "filters":{},
    "limit":5
  }'
```

The response contains request metadata, an overall summary, and grouped rows with `predicted`, `actual_2023`, `projected_change`, and `projected_change_percent` values.

## Data and forecasting pipeline

The web application runs from committed output artifacts; retraining is not required for the quick start.

### 1. Cleaning

`Data-Handling/dataCleaning.ipynb` reads the raw CSV and:

- standardizes item names and province codes;
- reconstructs quantity from total spent and unit price;
- infers missing item names from known unit prices;
- parses transaction dates and drops unusable dates;
- drops the very small Ontario subset;
- replaces unresolved payment, location, and province values with `Unknown`;
- exports `Dataset/cleanedData.csv`.

Duplicate transaction IDs are retained because some duplicates contain different transaction values and the identifier is not used as an ML feature.

### 2. Feature engineering

`Data-Handling/featureEngineering.ipynb` produces separate daily datasets for total, item, and province sales. It adds month, day, quarter, weekday, weekend, and season fields plus one-day/seven-day lags and seven-day/30-day rolling averages. Categorical fields are integer-encoded for XGBoost.

### 3. Modelling

`Data-Handling/modelling.ipynb` uses a September 30, 2023 time split and five-fold `TimeSeriesSplit` grid search. It trains total, item, and province XGBoost regressors, compares them with a seven-day-lag baseline, saves all three models, and recursively forecasts every day of 2024.

Recorded holdout results in the notebook are:

| Series | Lag-7 MAE / RMSE | XGBoost MAE / RMSE |
|---|---:|---:|
| Total | 60.67 / 76.53 | 45.05 / 56.44 |
| Item | 18.51 / 27.47 | 13.88 / 19.81 |
| Province | 29.89 / 40.11 | 21.53 / 28.41 |

The published total forecast is the average of the direct total prediction, the sum of item predictions, and the sum of province predictions. Its `Actual 2023` comparison is a weekday-average baseline, not a same-calendar-date value.

### 4. Historical analysis exports

Run `DataAnalysis/analysis.py` from the `DataAnalysis` directory to regenerate summaries for revenue, monthly and quarterly trends, products, provinces, locations, payment methods, weekdays, anomalies, and business recommendations.

The Overview page does not read `DataAnalysis/Outputs` directly. After regenerating analysis, copy the frontend-facing files into `Frontend/buglife/public/data` before rebuilding the UI.

## Reproducing the notebooks (optional)

The data-science environment is separate from the Dockerized web runtime and is not pinned in a requirements file. A suitable local environment can be created with:

```bash
python -m venv .venv
```

Activate it, then install the notebook dependencies:

```bash
python -m pip install jupyter pandas numpy scikit-learn xgboost
jupyter notebook
```

Open and run the notebooks in this order:

1. `Data-Handling/dataCleaning.ipynb`
2. `Data-Handling/featureEngineering.ipynb`
3. `Data-Handling/modelling.ipynb`

The notebooks use relative Windows-style paths and were authored to run with `Data-Handling` as the working directory. Path adjustments may be required on Linux or macOS.

## Common development commands

```bash
# Start existing images/containers
docker compose up

# Rebuild after dependency or Dockerfile changes
docker compose up --build

# Follow all service logs
docker compose logs -f

# Run Django's checks
docker compose exec backend python manage.py check

# Run backend tests
docker compose exec backend python manage.py test

# Run the frontend linter
docker compose exec frontend npm run lint

# Build a production frontend bundle
docker compose exec frontend npm run build

# Create another Django superuser interactively
docker compose exec backend python manage.py createsuperuser
```

## Current limitations

- Local Docker Compose uses development servers. The Railway configuration uses Gunicorn, Nginx, HTTPS-aware Django settings, and a managed PostgreSQL database for production.
- The automated Django test files are placeholders and currently contain no substantive test cases.
- The modelling environment is not dependency-pinned or included in Docker Compose.
- Overview data is a static JSON snapshot; it does not automatically update when the database or analysis output changes.
- The Historical Analysis monthly line chart is sourced from the static Overview JSON, so its date/product/province filters affect the KPI, product, and province results but not that monthly chart.
- Some displayed narrative values are hard-coded, including the Historical Analysis "In-store vs Takeaway" KPI.
- Forecast API endpoints currently allow unauthenticated requests even though the dashboard itself requires login.
- `sanity_check.py` is a small optional dataset validation helper and is not part of the supported run workflow.

## Free Render deployment

The recommended portfolio deployment uses one free Render web service. `Dockerfile.render` builds the React application and copies it into the Django image, where WhiteNoise serves the compiled assets and Gunicorn serves both the UI and API from one HTTPS origin.

Render sets `USE_SQLITE=1`, so startup creates a disposable SQLite database, applies migrations, creates the non-administrator demo account, and seeds the showcase data. Losing the local database during a restart is intentional because the service recreates the same read-only demonstration state automatically. Production secrets are entered in Render's Blueprint creation form and are never stored in Git.

Deploy the repository as a Render Blueprint using `render.yaml`. You will be prompted for `DEMO_PASSWORD`; share that credential only with people who need to access the portfolio demo. The public health endpoint is `/health/`.

On Render's free service tier, an external UptimeRobot HTTP monitor can check `/health/` every five minutes. This provides uptime alerts and normally supplies enough inbound traffic to prevent the service's 15-minute idle timeout, subject to Render's free-tier limits and maintenance.

## Railway deployment alternative

The repository also retains an alternative three-service Railway configuration:

1. A managed PostgreSQL database.
2. A private Django/Gunicorn backend built from the repository root `Dockerfile`.
3. A public React/Nginx frontend built from `Frontend/Dockerfile.production`.

Nginx proxies API requests to Django over Railway's private network, so the browser never receives a database address or internal backend hostname. Railway environment variables provide the Django secret key, PostgreSQL credentials, allowed hosts, and a non-administrator demo account; no production secret belongs in Git.

The backend's pre-deploy command applies migrations, collects static files, creates or refreshes the demo user, and seeds the showcase dataset only when the corresponding tables are empty. The demo user has no Django staff or superuser privileges.

## Troubleshooting

### A port is already in use

Stop the program using `5173`, `8000`, or `5432`, or change the corresponding host-side port in `docker-compose.yml`.

### Login fails after changing `.env`

The development user is only created when the username does not already exist. Reset the local database with `docker compose down -v`, then start again, or update the user through Django admin.

### The database contains unexpected duplicate transaction rows

`seed_transactions` skips a non-empty table by default. If a previous manual import was interrupted or repeated with `--force`, reset the volume and let Compose perform a clean seed.

### Overview loads but API-backed views fail

Overview uses frontend JSON and can work even when the backend is unavailable. Check `docker compose ps` and `docker compose logs backend`, then confirm that `http://localhost:8000/api/forecasts/options/` responds.

### Docker configuration changes are not reflected

Run `docker compose down`, followed by `docker compose up --build`.
