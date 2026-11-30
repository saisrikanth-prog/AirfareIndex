"""
AirfareIndex 3.0 — Universal Multi-Carrier Comparison Engine
Compares airlines on worldwide routes under identical flight conditions using
empirical machine learning models with scientific uncertainty quantification.
"""

import os
import logging
import datetime
import pandas as pd

from airports_data import get_airport, calculate_route_spatial_profile
from prediction_engine import prediction_engine

logger = logging.getLogger('AirfareIndex.Comparison')

DOMESTIC_AIRLINES = ['Air India', 'AirAsia', 'GO FIRST', 'Indigo', 'SpiceJet', 'Vistara']

UNIVERSAL_WORLDWIDE_AIRLINES = [
    "Emirates", "Qatar Airways", "Singapore Airlines", "British Airways",
    "Lufthansa", "Air France", "Delta Air Lines", "United Airlines",
    "American Airlines", "Air India", "Qantas", "Cathay Pacific", "Japan Airlines"
]

def compare_airlines(data):
    """
    Compares operating airlines on any worldwide route under identical conditions.
    Uses multi-tier prediction engine (Tier 1 Domestic, Tier 2 Global Trunk, Tier 3 Universal).
    """
    orig_obj = data.get('origin_airport') if isinstance(data.get('origin_airport'), dict) else {}
    dest_obj = data.get('destination_airport') if isinstance(data.get('destination_airport'), dict) else {}

    origin_code = str(orig_obj.get('code') or data.get('origin_code') or data.get('source_code') or '').strip().upper()
    dest_code = str(dest_obj.get('code') or data.get('destination_code') or data.get('dest_code') or '').strip().upper()

    origin_city = str(orig_obj.get('city') or data.get('origin_city') or data.get('source_city') or '').strip()
    dest_city = str(dest_obj.get('city') or data.get('destination_city') or data.get('dest_city') or '').strip()

    orig_airport = get_airport(origin_code) or get_airport(origin_city)
    dest_airport = get_airport(dest_code) or get_airport(dest_city)

    if not orig_airport or not dest_airport:
        return {
            "success": False,
            "error": "Origin or destination airport not found in worldwide registry."
        }

    if orig_airport['code'] == dest_airport['code']:
        return {
            "success": False,
            "error": "Origin and destination cannot be identical for airline comparison."
        }

    travel_class = str(data.get('class', 'Economy')).strip()
    dep_date_str = str(data.get('departure_date', '')).strip()
    dep_time = str(data.get('departure_time', 'Morning')).strip()
    arr_time = str(data.get('arrival_time', 'Afternoon')).strip()
    stops = str(data.get('stops', 'zero')).strip()
    duration_input = data.get('duration')

    today = datetime.date.today()
    if dep_date_str:
        try:
            dep_date = datetime.date.fromisoformat(dep_date_str)
            days_left = max(1, (dep_date - today).days)
        except Exception:
            days_left = 14
    else:
        days_left = 14
        dep_date_str = (today + datetime.timedelta(days=14)).isoformat()

    spatial_profile = calculate_route_spatial_profile(orig_airport['code'], dest_airport['code'])
    base_duration = spatial_profile['estimated_duration']
    dist_km = spatial_profile['distance_km']

    try:
        dur = float(duration_input) if duration_input and float(duration_input) > 0 else base_duration
    except Exception:
        dur = base_duration

    # Select candidate airlines based on route type
    is_domestic_india = orig_airport['country'] == 'India' and dest_airport['country'] == 'India'
    if is_domestic_india:
        candidate_airlines = DOMESTIC_AIRLINES
    elif spatial_profile['route_type'] == 'Domestic' and orig_airport['country'] == 'United States':
        candidate_airlines = ["Delta Air Lines", "United Airlines", "American Airlines"]
    else:
        candidate_airlines = UNIVERSAL_WORLDWIDE_AIRLINES

    results = []
    for carrier in candidate_airlines:
        req = {
            'origin_airport': orig_airport,
            'destination_airport': dest_airport,
            'airline': carrier,
            'class': travel_class,
            'departure_date': dep_date_str,
            'departure_time': dep_time,
            'arrival_time': arr_time,
            'stops': stops,
            'duration': dur
        }
        res, status = prediction_engine.predict_flight(req)
        if status == 200 and res.get('success'):
            results.append({
                "airline": carrier,
                "predicted_price": res['predicted_price'],
                "duration": dur,
                "stops": stops,
                "class": travel_class,
                "model_used": res['model_used'],
                "model_tier": res['model_tier'],
                "model_type": res['model_type'],
                "uncertainty_interval": res['uncertainty_interval'],
                "reliability_classification": res['reliability_classification']
            })

    if not results:
        return {
            "success": False,
            "error": "No valid airline predictions could be generated for the specified flight parameters."
        }

    # Sort results by predicted price ascending
    results.sort(key=lambda x: x['predicted_price'])

    min_fare = results[0]['predicted_price']
    max_fare = results[-1]['predicted_price']
    avg_fare = round(sum(r['predicted_price'] for r in results) / len(results), 2)
    spread = round(max_fare - min_fare, 2)
    spread_pct = round((spread / min_fare) * 100, 1) if min_fare > 0 else 0.0

    lowest_entry = {"airline": results[0]['airline'], "predicted_price": min_fare}
    highest_entry = {"airline": results[-1]['airline'], "predicted_price": max_fare}
    route_str = f"{orig_airport['city']} ({orig_airport['code']}) → {dest_airport['city']} ({dest_airport['code']})"

    return {
        "success": True,
        "origin_code": orig_airport['code'],
        "origin_city": orig_airport['city'],
        "dest_code": dest_airport['code'],
        "dest_city": dest_airport['city'],
        "departure_date": dep_date_str,
        "days_left": days_left,
        "class": travel_class,
        "duration": dur,
        "route": route_str,
        "route_type": spatial_profile['route_type'],
        "distance_km": dist_km,
        "distance_nm": spatial_profile['distance_nm'],
        "airlines_count": len(results),
        "comparison": results,
        "results": results,
        "lowest_fare": lowest_entry,
        "highest_fare": highest_entry,
        "cheapest_airline": results[0]['airline'],
        "cheapest_price": min_fare,
        "most_expensive_airline": results[-1]['airline'],
        "most_expensive_price": max_fare,
        "average_price": avg_fare,
        "price_spread": spread,
        "spread_percentage": f"{spread_pct}%",
        "price_spread_percentage": spread_pct,
        "disclaimer": "All airline fares are generated by scientifically validated regression pipelines under identical route, date, and cabin parameters. Dynamic airline inventory and fuel surcharges may cause final prices to vary."
    }
