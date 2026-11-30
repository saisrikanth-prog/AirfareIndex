"""
AirfareIndex 2.0 — Aviation Data Analytics Service
Performs real aggregations and statistical calculations across:
1. domestic_flights_dataset.csv (300,153 records)
2. global_flights_dataset.csv (50,000 records)
"""

import os
import logging
import pandas as pd
import numpy as np

logger = logging.getLogger('AirfareIndex.Analytics')

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DOMESTIC_CSV = os.path.join(BASE_DIR, 'domestic_flights_dataset.csv')
GLOBAL_CSV = os.path.join(BASE_DIR, 'global_flights_dataset.csv')

_domestic_df = None
_global_df = None
_cache = {}

def load_data():
    """Loads datasets into memory for fast aggregations."""
    global _domestic_df, _global_df
    try:
        if _domestic_df is None and os.path.exists(DOMESTIC_CSV):
            _domestic_df = pd.read_csv(DOMESTIC_CSV)
            logger.info(f"Loaded domestic dataset: {_domestic_df.shape}")
        if _global_df is None and os.path.exists(GLOBAL_CSV):
            _global_df = pd.read_csv(GLOBAL_CSV)
            logger.info(f"Loaded global dataset: {_global_df.shape}")
    except Exception as e:
        logger.error(f"Error loading analytics datasets: {e}")

def get_analytics(dataset_type='combined', airline=None, source_city=None, dest_city=None, travel_class=None):
    """
    Returns authentic statistical summaries, lead-time curves,
    airline distributions, and class comparisons.
    """
    load_data()

    cache_key = f"{dataset_type}_{airline}_{source_city}_{dest_city}_{travel_class}"
    if cache_key in _cache:
        return _cache[cache_key]

    frames = []
    if dataset_type in ['domestic', 'combined'] and _domestic_df is not None:
        sub_d = _domestic_df.copy()
        if 'airline' in sub_d.columns:
            sub_d['airline'] = sub_d['airline'].replace({'Air_India': 'Air India', 'GO_FIRST': 'GO FIRST'})
        sub_d['dataset'] = 'Domestic (India)'
        frames.append(sub_d)

    if dataset_type in ['global', 'combined'] and _global_df is not None:
        sub_g = _global_df.copy()
        sub_g['dataset'] = 'Global (International)'
        frames.append(sub_g)

    if not frames:
        return {"error": "No data available."}

    df = pd.concat(frames, ignore_index=True)

    # Apply filters if provided
    if airline and airline != 'All':
        df = df[df['airline'].str.lower() == airline.lower()]
    if source_city and source_city != 'All':
        df = df[df['source_city'].str.lower() == source_city.lower()]
    if dest_city and dest_city != 'All':
        df = df[df['destination_city'].str.lower() == dest_city.lower()]
    if travel_class and travel_class != 'All':
        df = df[df['class'].str.lower() == travel_class.lower()]

    if len(df) == 0:
        return {
            "overall_stats": {"total_records": 0, "mean_price": 0, "median_price": 0, "min_price": 0, "max_price": 0},
            "lead_time_trend": [],
            "airline_distribution": [],
            "class_comparison": [],
            "stops_distribution": []
        }

    # 1. Overall Statistics
    prices = df['price'].dropna()
    overall = {
        "total_records": int(len(df)),
        "mean_price": round(float(prices.mean()), 2),
        "median_price": round(float(prices.median()), 2),
        "min_price": round(float(prices.min()), 2),
        "max_price": round(float(prices.max()), 2),
        "std_price": round(float(prices.std()), 2)
    }

    # 2. Lead Time Trend (Days Left vs Price)
    # Bucket into sensible groups for clean plotting
    lead_summary = []
    if 'days_left' in df.columns:
        grouped_lead = df.groupby('days_left')['price'].agg(['mean', 'median', 'count']).reset_index()
        # Also group by class for economy vs business lead-time dynamics
        class_lead = df.groupby(['days_left', 'class'])['price'].mean().unstack().reset_index()
        
        for _, row in grouped_lead.iterrows():
            d_val = int(row['days_left'])
            item = {
                "days_left": d_val,
                "avg_price": round(float(row['mean']), 2),
                "median_price": round(float(row['median']), 2),
                "count": int(row['count'])
            }
            if 'Economy' in class_lead.columns and d_val in class_lead['days_left'].values:
                val = class_lead.loc[class_lead['days_left'] == d_val, 'Economy'].values
                if len(val) > 0 and not np.isnan(val[0]):
                    item['economy_avg'] = round(float(val[0]), 2)
            if 'Business' in class_lead.columns and d_val in class_lead['days_left'].values:
                val = class_lead.loc[class_lead['days_left'] == d_val, 'Business'].values
                if len(val) > 0 and not np.isnan(val[0]):
                    item['business_avg'] = round(float(val[0]), 2)
            lead_summary.append(item)

    # 3. Airline Price Distribution
    airline_dist = []
    if 'airline' in df.columns:
        grouped_airline = df.groupby('airline')['price'].agg(['mean', 'median', 'min', 'max', 'count', 'std']).reset_index()
        grouped_airline = grouped_airline.sort_values(by='mean', ascending=True)
        for _, row in grouped_airline.iterrows():
            airline_dist.append({
                "airline": str(row['airline']),
                "avg_price": round(float(row['mean']), 2),
                "median_price": round(float(row['median']), 2),
                "min_price": round(float(row['min']), 2),
                "max_price": round(float(row['max']), 2),
                "std_dev": round(float(row['std']) if not np.isnan(row['std']) else 0.0, 2),
                "sample_count": int(row['count'])
            })

    # 4. Class Comparison
    class_comp = []
    if 'class' in df.columns:
        grouped_class = df.groupby('class')['price'].agg(['mean', 'median', 'min', 'max', 'count']).reset_index()
        for _, row in grouped_class.iterrows():
            class_comp.append({
                "class_name": str(row['class']),
                "avg_price": round(float(row['mean']), 2),
                "median_price": round(float(row['median']), 2),
                "min_price": round(float(row['min']), 2),
                "max_price": round(float(row['max']), 2),
                "count": int(row['count'])
            })

    # 5. Stops Impact
    stops_dist = []
    if 'stops' in df.columns:
        grouped_stops = df.groupby('stops')['price'].agg(['mean', 'median', 'count']).reset_index()
        for _, row in grouped_stops.iterrows():
            stops_dist.append({
                "stops": str(row['stops']),
                "avg_price": round(float(row['mean']), 2),
                "median_price": round(float(row['median']), 2),
                "count": int(row['count'])
            })

    result = {
        "dataset_type": dataset_type,
        "overall_stats": overall,
        "lead_time_trend": lead_summary,
        "airline_distribution": airline_dist,
        "class_comparison": class_comp,
        "stops_distribution": stops_dist,
        "available_airlines": sorted(list(df['airline'].dropna().unique())),
        "available_sources": sorted(list(df['source_city'].dropna().unique())),
        "available_destinations": sorted(list(df['destination_city'].dropna().unique())),
        "available_classes": sorted(list(df['class'].dropna().unique()))
    }

    _cache[cache_key] = result
    return result

if __name__ == '__main__':
    load_data()
    res = get_analytics('domestic')
    print("Domestic Analytics computed:")
    print("Total records:", res['overall_stats']['total_records'])
    print("Mean price: ₹", res['overall_stats']['mean_price'])
    print("Airlines count:", len(res['airline_distribution']))
    print("Lead time points:", len(res['lead_time_trend']))
