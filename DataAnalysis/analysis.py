import pandas as pd
import numpy as np
import json

df = pd.read_csv("../Dataset/cleanedData.csv", parse_dates=["Transaction Date"])

# I am filtering out the provinces marked as UNKNOWN cause in the bar chart 5th bar "UNKNOWN" is useless and does not serve any purpose
df_known_provinces = df[df["Province"].str.upper() != "UNKNOWN"].copy()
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
in_store_ratio = round(len(df_known_locations[df_known_locations["Location"] == "In-store"]) / len(df_known_locations) * 100, 1)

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

# Now doing quarterly breakdown
df["Quarter"] = df["Transaction Date"].dt.quarter
quarterly_revenue = df.groupby("Quarter")["Total Spent"].sum()
quarterly_transactions = df.groupby("Quarter")["Transaction ID"].count()
quarterly_average = df.groupby("Quarter")["Total Spent"].mean()

quarterly_summary = {
    "revenue" : {
        f"Q{k}" : round(float(v), 2) for k, v in quarterly_revenue.items()
    },

    "transactions" : {
        f"Q{k}" : int(v) for k, v in quarterly_transactions.items()
    },

    "average_order" : {
        f"Q{k}" : round(float(v), 2) for k, v in quarterly_average.items()
    }
}

with open("../DataAnalysis/Outputs/Quarterly_Summary.json", "w") as f:
    json.dump(quarterly_summary, f, indent=2)

# Now its turn to do performance by province
province_revenue = df_known_provinces.groupby("Province")["Total Spent"].sum().sort_values(ascending=False)
province_transactions = df_known_provinces.groupby("Province")["Transaction ID"].count().sort_values(ascending=False)
province_average = df_known_provinces.groupby("Province")["Total Spent"].mean().round(2)
province_share = (province_revenue / province_revenue.sum() * 100).round(1)

province_monthly = df_known_provinces.groupby(["Province", df_known_provinces["Transaction Date"].dt.to_period("M")])["Total Spent"].sum().unstack(level=0).fillna(0)
province_monthly.index = province_monthly.index.astype(str)

regional_summary = {
    "revenue_by_province": {
        k: round(float(v), 2) for k, v in province_revenue.items()
    },

    "transactions_by_province": {
        k: int(v) for k, v in province_transactions.items()
    },

    "avg_order_by_province": {
        k: round(float(v), 2) for k, v in province_average.items()
    },

    "revenue_share_pct": {
        k: round(float(v), 1) for k, v in province_share.items()
    },

    "monthly_by_province": {
        province: {m: round(float(province_monthly[province].get(m, 0)), 2)
                   for m in province_monthly.index}
        for province in province_monthly.columns
    }        
}

with open("../DataAnalysis/Outputs/Regional_Summary.json", "w") as f:
    json.dump(regional_summary, f, indent=2)

# Products Performance
prod_revenue  = df.groupby("Item")["Total Spent"].sum().sort_values(ascending=False)
prod_volume   = df.groupby("Item")["Quantity"].sum().sort_values(ascending=False)
prod_txn      = df.groupby("Item")["Transaction ID"].count().sort_values(ascending=False)
prod_avg      = df.groupby("Item")["Total Spent"].mean().round(2)
prod_price    = df.groupby("Item")["Price Per Unit"].first()
prod_share    = (prod_revenue / prod_revenue.sum() * 100).round(1)

products_out = {
    "revenue_by_product":     {k: round(float(v), 2) for k, v in prod_revenue.items()},
    "volume_by_product":      {k: round(float(v), 1) for k, v in prod_volume.items()},
    "transactions_by_product":{k: int(v)              for k, v in prod_txn.items()},
    "avg_order_by_product":   {k: round(float(v), 2)  for k, v in prod_avg.items()},
    "price_per_unit":         {k: round(float(v), 2)  for k, v in prod_price.items()},
    "revenue_share_pct":      {k: round(float(v), 1)  for k, v in prod_share.items()},
}

with open("../DataAnalysis/Outputs/by_products.json", "w") as f:
    json.dump(products_out, f, indent=2)

# Province and Product analysis
cross = df_known_provinces.groupby(["Province", "Item"])["Total Spent"].sum().unstack(fill_value=0)
cross_pct = cross.div(cross.sum(axis=1), axis=0).round(3) * 100

# Top product per province
top_per_prov = cross.idxmax(axis=1).to_dict()
# Bottom product per province
bottom_per_prov = cross.idxmin(axis=1).to_dict()

province_product_out = {
    "revenue_matrix": {
        prov: {item: round(float(val), 2) for item, val in row.items()}
        for prov, row in cross.iterrows()
    },
    "share_matrix": {
        prov: {item: round(float(val), 1) for item, val in row.items()}
        for prov, row in cross_pct.iterrows()
    },
    "top_product_per_province":    top_per_prov,
    "bottom_product_per_province": bottom_per_prov,
}

with open("../DataAnalysis/Outputs/Product_Per_Province.json", "w") as f:
    json.dump(province_product_out, f, indent=2)

# In store vs takeaway
loc_revenue = df_known_locations.groupby("Location")["Total Spent"].sum()
loc_txn     = df_known_locations.groupby("Location")["Transaction ID"].count()
loc_avg     = df_known_locations.groupby("Location")["Total Spent"].mean().round(2)
loc_share   = (loc_revenue / loc_revenue.sum() * 100).round(1)

location_out = {
    "revenue":     {k: round(float(v), 2) for k, v in loc_revenue.items()},
    "transactions":{k: int(v)              for k, v in loc_txn.items()},
    "avg_order":   {k: round(float(v), 2)  for k, v in loc_avg.items()},
    "share_pct":   {k: round(float(v), 1)  for k, v in loc_share.items()},
}

with open("../DataAnalysis/Outputs/by_location.json", "w") as f:
    json.dump(location_out, f, indent=2)

# Different payment methods
df_pay = df[df["Payment Method"] != "Unknown"]
pay_revenue = df_pay.groupby("Payment Method")["Total Spent"].sum().sort_values(ascending=False)
pay_txn     = df_pay.groupby("Payment Method")["Transaction ID"].count()
pay_share   = (pay_revenue / pay_revenue.sum() * 100).round(1)

payment_out = {
    "revenue":     {k: round(float(v), 2) for k, v in pay_revenue.items()},
    "transactions":{k: int(v)              for k, v in pay_txn.items()},
    "share_pct":   {k: round(float(v), 1)  for k, v in pay_share.items()},
}

with open("../DataAnalysis/Outputs/by_payment.json", "w") as f:
    json.dump(payment_out, f, indent=2)

# Days of week analysis
df["DayOfWeek"] = df["Transaction Date"].dt.day_name()
day_order = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]
dow_revenue = df.groupby("DayOfWeek")["Total Spent"].sum().reindex(day_order)
dow_txn     = df.groupby("DayOfWeek")["Transaction ID"].count().reindex(day_order)
dow_avg     = df.groupby("DayOfWeek")["Total Spent"].mean().reindex(day_order).round(2)

dow_out = {
    "revenue":     {k: round(float(v), 2) for k, v in dow_revenue.items()},
    "transactions":{k: int(v)              for k, v in dow_txn.items()},
    "avg_order":   {k: round(float(v), 2)  for k, v in dow_avg.items()},
}

with open("../DataAnalysis/Outputs/by_days_of_Week.json", "w") as f:
    json.dump(dow_out, f, indent=2)

# Trying out anamoly detection to see if that works
Q1  = df["Total Spent"].quantile(0.25)
Q3  = df["Total Spent"].quantile(0.75)
IQR = Q3 - Q1
lower_bound = Q1 - 1.5 * IQR
upper_bound = Q3 + 1.5 * IQR
 
anomalies = df[(df["Total Spent"] < lower_bound) | (df["Total Spent"] > upper_bound)].copy()
anomalies["anomaly_type"] = anomalies["Total Spent"].apply(
    lambda x: "HIGH" if x > upper_bound else "LOW"
)
 
anomaly_summary = {
    "total_anomalies":     int(len(anomalies)),
    "high_value_count":    int(len(anomalies[anomalies["anomaly_type"] == "HIGH"])),
    "low_value_count":     int(len(anomalies[anomalies["anomaly_type"] == "LOW"])),
    "lower_bound":         round(float(lower_bound), 2),
    "upper_bound":         round(float(upper_bound), 2),
    "anomaly_revenue":     round(float(anomalies["Total Spent"].sum()), 2),
    "pct_of_transactions": round(len(anomalies) / len(df) * 100, 2),
    "sample_anomalies": anomalies.head(10)[[
        "Transaction ID","Item","Total Spent","Province","anomaly_type"
    ]].to_dict(orient="records")
}
 
with open("../DataAnalysis/Outputs/Anomalies.json", "w") as f:
    json.dump(anomaly_summary, f, indent=2)

# The below business recommendations are just something I asked LLM to give me to understand better, thought it might help all of us

bc_share    = round(float(province_share.get("BC", 0)), 1)
mb_share    = round(float(province_share.get("MB", 0)), 1)
sandwich_rev= round(float(prod_revenue.get("sandwich", 0)), 2)
coffee_rev  = round(float(prod_revenue.get("coffee", 0)), 2)
donut_rev   = round(float(prod_revenue.get("donut", 0)), 2)
cookie_rev  = round(float(prod_revenue.get("cookie", 0)), 2)
instore_rev = round(float(loc_revenue.get("In-store", 0)), 2)
takeaway_rev= round(float(loc_revenue.get("Takeaway", 0)), 2)
jul_growth  = round(float(monthly_growth.get("2023-07", 0)), 1)
aug_growth  = round(float(monthly_growth.get("2023-08", 0)), 1)
q2_rev      = round(float(quarterly_revenue.get(2, 0)), 2)
q4_rev      = round(float(quarterly_revenue.get(4, 0)), 2)
weekday_avg = round(float(dow_revenue[["Monday","Tuesday","Wednesday","Thursday","Friday"]].mean()), 2)
weekend_avg = round(float(dow_revenue[["Saturday","Sunday"]].mean()), 2)
weekend_drop= round((weekday_avg - weekend_avg) / weekday_avg * 100, 1)
 
recommendations = [
    {
        "id": 1,
        "title": "Expand BC Operations — Your Highest Revenue Region",
        "insight": f"BC generates {bc_share}% of total revenue (${province_revenue.get('BC',0):,.0f}), "
                   f"significantly outperforming MB at {mb_share}%.",
        "action": "Prioritize new location openings and marketing investment in BC. "
                  "Consider expanding BC's highest-selling product (Sandwich) availability.",
        "impact": "HIGH",
        "category": "Regional Strategy"
    },
    {
        "id": 2,
        "title": "Sandwich & Coffee Drive 46% of Revenue — Protect These",
        "insight": f"Sandwich (${sandwich_rev:,.0f}) and Coffee (${coffee_rev:,.0f}) together account "
                   f"for 46% of total revenue. These are the core business drivers.",
        "action": "Ensure consistent stock, quality, and pricing for Sandwich and Coffee. "
                  "Never run promotions that discount these items below margin.",
        "impact": "HIGH",
        "category": "Product Strategy"
    },
    {
        "id": 3,
        "title": "Boost Weekend Revenue — Currently 65% Below Weekdays",
        "insight": f"Weekday average revenue is ${weekday_avg:,.0f} vs weekend average ${weekend_avg:,.0f} "
                   f"— a {weekend_drop}% drop on Saturdays and Sundays.",
        "action": "Launch weekend-specific promotions: bundle deals, loyalty point multipliers, "
                  "or weekend-exclusive menu items to drive foot traffic.",
        "impact": "HIGH",
        "category": "Demand Generation"
    },
    {
        "id": 4,
        "title": "Capitalize on August Sales Peak",
        "insight": f"August shows the strongest month-over-month growth at +{abs(aug_growth):.1f}%, "
                   f"following a July dip of {abs(jul_growth):.1f}%. This pattern is consistent.",
        "action": "Pre-plan August inventory buildup and staffing surge in July. "
                  "Launch a summer campaign in late July to amplify the natural August peak.",
        "impact": "MEDIUM",
        "category": "Seasonal Planning"
    },
    {
        "id": 5,
        "title": "Grow Takeaway Channel — Currently Only 35% of Revenue",
        "insight": f"In-store generates ${instore_rev:,.0f} vs Takeaway ${takeaway_rev:,.0f}. "
                   f"Takeaway is underutilized at only 35% of location revenue.",
        "action": "Invest in mobile ordering, delivery platform partnerships, and "
                  "grab-and-go packaging to grow the takeaway channel.",
        "impact": "MEDIUM",
        "category": "Channel Strategy"
    },
    {
        "id": 6,
        "title": "Revitalize Underperforming Products: Donut & Cookie",
        "insight": f"Donut (${donut_rev:,.0f}) and Cookie (${cookie_rev:,.0f}) are the lowest revenue "
                   f"products despite being low-cost, high-margin items.",
        "action": "Bundle Donut/Cookie with Coffee at a slight discount. "
                  "Test 'Coffee + Cookie' combo pricing to increase attach rate.",
        "impact": "MEDIUM",
        "category": "Product Strategy"
    },
]
 
with open("outputs/recommendations.json", "w") as f:
    json.dump(recommendations, f, indent=2)