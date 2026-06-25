import pandas as pd
import numpy as np
import json

df = pd.read_csv("../Dataset/cleanedData.csv", parse_dates=["Transaction Date"])

# I am filtering out the provinces marked as UNKNOWN cause in the bar chart 5th bar "UNKNOWN" is useless and does not serve any purpose
df_known_provinces = df[df["Province"] != "UNKNOWN"].copy()
df_known_locations = df[df["Location"] != "UNKNOWN"].copy()

# Data loaded successfully
print("Data loaded successfully (rows, col): ", df.shape)
print(f"Total revenue: ${df["Total Spent"].sum():,.2f}\n")

# Below will be our summary page
total_revenue = float(df["Total Spent"].sum())
average_order_value = float(round(df["Total Spent"].mean(), 2))
total_transactions = int(len(df))
top_province = df_known_provinces.groupby("Province")["Total Spent"].sum().idxmax()
top_product = df.groupby("Item")["Total Spent"].sum().idxmax()
worst_month = str(df.groupby(df["Transaction Date"].dt.to_period("M"))["Total Spent"].sum().idxmin())
best_month = str(df.groupby(df["Transaction Date"].dt.to_period("M"))["Total Spent"].sum().idxmax())
top_product_revenue = round(float(df.groupby("Item")["Total Spent"].sum().max()), 2)
in_store_ratio = round(len(df_known_locations["Location"] == "In-store") / len(df_known_locations) * 100, 1)

summary = {
    "total_revenue" : total_revenue,
    "total_transactions" : total_transactions,
    "average_order_value" : average_order_value,
    "top_province" : top_province,
    "top_product" : top_product,
    "worst_month" : worst_month,
    "best_month" : best_month,
    "top_product_revenue" : top_product_revenue,
    "in_store_ratio" : in_store_ratio,
    "num_provinces" : int(df_known_provinces["Province"].nunique()),
    "num_products" : int(df["Item"].nunique())
}

with open("../DataAnalysis/Outputs/Summary.json", "w") as f:
    json.dump(summary, f, indent=2)

# Figuring out month over month growth
monthly = df.groupby(df["Transaction Date"].dt.to_period("M"))["Total Spent"].sum()
monthly.index = monthly.index.astype(str)

monthly_growth = monthly.pct_change() * 100
monthly_growth = monthly_growth.fillna(0).round(2)

monthly_transactions = df.groupby(df["Transaction Date"].dt.to_period("M"))["Transaction ID"].count()
monthly_transactions.index = monthly_transactions.index.astype(str)

monthly_growth_summary = {
    "revenue" : {
        k: round(float(v), 2) for k, v in monthly.items()
    },

    "transactions" : {
        k: int(v) for k, v in monthly_transactions.items()
    },

    "monthly_growth" : {
        k: round(float(v), 2) for k, v in monthly_growth.items()
    }
}

with open('../DataAnalysis/Outputs/Monthly_Summary.json', "w") as f:
    json.dump(monthly_growth_summary, f, indent=2)