"""
AirfareIndex 3.0 — Central Intelligent Prediction Service
Multi-Tier Model Routing, Spatial Generalization, and Uncertainty Quantification Architecture
"""

import os
import math
import datetime
import json
import logging
import numpy as np
import pandas as pd
import joblib

from airports_data import AIRPORTS_DATABASE, get_airport, calculate_route_spatial_profile

logger = logging.getLogger(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DOMESTIC_MODEL_PATH = os.path.join(BASE_DIR, 'airfareindex_model.pkl')
GLOBAL_MODEL_PATH = os.path.join(BASE_DIR, 'airfareindex_global_model.pkl')
UNIVERSAL_MODEL_PATH = os.path.join(BASE_DIR, 'airfareindex_universal_model.pkl')
UNIVERSAL_METRICS_PATH = os.path.join(BASE_DIR, 'universal_model_metrics.json')
GLOBAL_METRICS_PATH = os.path.join(BASE_DIR, 'global_model_metrics.json')

# Domestic 6 Hubs
DOMESTIC_HUBS = {
    'DEL': 'Delhi', 'BOM': 'Mumbai', 'BLR': 'Bangalore',
    'HYD': 'Hyderabad', 'CCU': 'Kolkata', 'MAA': 'Chennai'
}
CITY_TO_HUB_CODE = {v.lower(): k for k, v in DOMESTIC_HUBS.items()}

# Primary Global Trunk Corridors
PRIMARY_GLOBAL_CORRIDORS = {
    ("JFK", "LHR"): {"dist_km": 5540, "base_dur": 7.25, "orig_city": "New York", "dest_city": "London"},
    ("LHR", "JFK"): {"dist_km": 5540, "base_dur": 7.75, "orig_city": "London", "dest_city": "New York"},
    ("EWR", "LHR"): {"dist_km": 5570, "base_dur": 7.30, "orig_city": "New York", "dest_city": "London"},
    ("JFK", "CDG"): {"dist_km": 5840, "base_dur": 7.50, "orig_city": "New York", "dest_city": "Paris"},
    ("LHR", "BOM"): {"dist_km": 7190, "base_dur": 9.25, "orig_city": "London", "dest_city": "Mumbai"},
    ("BOM", "LHR"): {"dist_km": 7190, "base_dur": 9.50, "orig_city": "Mumbai", "dest_city": "London"},
    ("LHR", "DEL"): {"dist_km": 6710, "base_dur": 8.50, "orig_city": "London", "dest_city": "Delhi"},
    ("FRA", "DEL"): {"dist_km": 6120, "base_dur": 7.75, "orig_city": "Frankfurt", "dest_city": "Delhi"},
    ("CDG", "BOM"): {"dist_km": 7010, "base_dur": 8.75, "orig_city": "Paris", "dest_city": "Mumbai"},
    ("DXB", "SIN"): {"dist_km": 5840, "base_dur": 7.50, "orig_city": "Dubai", "dest_city": "Singapore"},
    ("SIN", "DXB"): {"dist_km": 5840, "base_dur": 7.50, "orig_city": "Singapore", "dest_city": "Dubai"},
    ("DXB", "BOM"): {"dist_km": 1930, "base_dur": 3.25, "orig_city": "Dubai", "dest_city": "Mumbai"},
    ("DEL", "DXB"): {"dist_km": 2180, "base_dur": 3.75, "orig_city": "Delhi", "dest_city": "Dubai"},
    ("LHR", "DXB"): {"dist_km": 5500, "base_dur": 7.00, "orig_city": "London", "dest_city": "Dubai"},
    ("SIN", "SYD"): {"dist_km": 6300, "base_dur": 8.00, "orig_city": "Singapore", "dest_city": "Sydney"},
    ("SYD", "SIN"): {"dist_km": 6300, "base_dur": 8.25, "orig_city": "Sydney", "dest_city": "Singapore"},
    ("SIN", "HND"): {"dist_km": 5320, "base_dur": 6.75, "orig_city": "Singapore", "dest_city": "Tokyo"},
    ("HND", "SFO"): {"dist_km": 8270, "base_dur": 9.50, "orig_city": "Tokyo", "dest_city": "San Francisco"},
    ("DEL", "BOM"): {"dist_km": 1150, "base_dur": 2.25, "orig_city": "Delhi", "dest_city": "Mumbai"}
}

SEASONS = {
    12: "Winter", 1: "Winter", 2: "Winter",
    3: "Spring", 4: "Spring", 5: "Spring",
    6: "Summer", 7: "Summer", 8: "Summer",
    9: "Autumn", 10: "Autumn", 11: "Autumn"
}

VALID_TIMES = ["Early Morning", "Morning", "Afternoon", "Evening", "Night", "Late Night"]
DOMESTIC_TIME_MAP = {
    'Early Morning': 'Early_Morning',
    'Morning': 'Morning',
    'Afternoon': 'Afternoon',
    'Evening': 'Evening',
    'Night': 'Night',
    'Late Night': 'Late_Night'
}

DOMESTIC_AIRLINES_MAP = {
    'Air India': 'Air_India',
    'AirIndia': 'Air_India',
    'Vistara': 'Vistara',
    'Indigo': 'Indigo',
    'IndiGo': 'Indigo',
    'AirAsia': 'AirAsia',
    'GO FIRST': 'GO_FIRST',
    'Go First': 'GO_FIRST',
    'SpiceJet': 'SpiceJet'
}

class PredictionEngine:
    def __init__(self):
        self.domestic_model = None
        self.global_model = None
        self.universal_model = None
        self.universal_metrics = {}
        self.global_metrics = {}
        self._load_models()

    def _load_models(self):
        # 1. Load Tier 1 Domestic Model
        try:
            if os.path.exists(DOMESTIC_MODEL_PATH):
                self.domestic_model = joblib.load(DOMESTIC_MODEL_PATH)
                logger.info("Tier 1 Domestic India Model loaded.")
        except Exception as e:
            logger.warning(f"Could not load Domestic Model: {e}")

        # 2. Load Tier 2 Global Model
        try:
            if os.path.exists(GLOBAL_MODEL_PATH):
                self.global_model = joblib.load(GLOBAL_MODEL_PATH)
                logger.info("Tier 2 Global Trunk Corridor Model loaded.")
        except Exception as e:
            logger.warning(f"Could not load Global Trunk Model: {e}")

        # 3. Load Tier 3 Universal Spatial Generalization Model
        try:
            if os.path.exists(UNIVERSAL_MODEL_PATH):
                self.universal_model = joblib.load(UNIVERSAL_MODEL_PATH)
                logger.info("Tier 3 Universal Spatial Generalization Model loaded.")
        except Exception as e:
            logger.warning(f"Could not load Universal Generalization Model: {e}")

        # Load Metrics
        try:
            if os.path.exists(UNIVERSAL_METRICS_PATH):
                with open(UNIVERSAL_METRICS_PATH, 'r', encoding='utf-8') as f:
                    self.universal_metrics = json.load(f)
            if os.path.exists(GLOBAL_METRICS_PATH):
                with open(GLOBAL_METRICS_PATH, 'r', encoding='utf-8') as f:
                    self.global_metrics = json.load(f)
        except Exception as e:
            logger.warning(f"Could not load metrics files: {e}")

    def predict_flight(self, request_data):
        """
        Intelligent Central Prediction Service
        Executes multi-tier model selection, feature engineering, and uncertainty quantification.
        """
        # 1. Extract and Resolve Airports
        origin_obj = request_data.get('origin_airport') if isinstance(request_data.get('origin_airport'), dict) else {}
        dest_obj = request_data.get('destination_airport') if isinstance(request_data.get('destination_airport'), dict) else {}

        raw_origin_code = str(origin_obj.get('code') or request_data.get('origin_code', '')).strip().upper()
        raw_dest_code = str(dest_obj.get('code') or request_data.get('destination_code', '')).strip().upper()

        raw_origin_city = str(origin_obj.get('city') or request_data.get('source_city', '')).strip()
        raw_dest_city = str(dest_obj.get('city') or request_data.get('destination_city', '')).strip()

        orig_airport = get_airport(raw_origin_code) or get_airport(raw_origin_city)
        dest_airport = get_airport(raw_dest_code) or get_airport(raw_dest_city)

        if not orig_airport:
            return {
                "success": False,
                "error": f"Origin airport '{raw_origin_code or raw_origin_city}' not found in worldwide airport registry."
            }, 400

        if not dest_airport:
            return {
                "success": False,
                "error": f"Destination airport '{raw_dest_code or raw_dest_city}' not found in worldwide airport registry."
            }, 400

        if orig_airport['code'] == dest_airport['code']:
            return {
                "success": False,
                "error": "Origin and destination airports cannot be identical. Please select different airports."
            }, 400

        orig_code = orig_airport['code']
        dest_code = dest_airport['code']

        # 2. Date & Horizon Calculation
        today = datetime.date.today()
        dep_date_str = str(request_data.get('departure_date', '')).strip()
        raw_days_left = request_data.get('days_left')

        days_left_val = None
        dep_date_obj = None

        if dep_date_str:
            try:
                dep_date_obj = datetime.date.fromisoformat(dep_date_str)
                delta_days = (dep_date_obj - today).days
                if delta_days < 0:
                    return {
                        "success": False,
                        "error": f"Departure date {dep_date_str} is in the past. Please select today or a future date."
                    }, 400
                days_left_val = max(1, delta_days)
            except ValueError:
                return {
                    "success": False,
                    "error": f"Invalid date format '{dep_date_str}'. Use YYYY-MM-DD."
                }, 400

        if days_left_val is None:
            if raw_days_left is not None:
                try:
                    days_left_val = int(raw_days_left)
                    if days_left_val < 1:
                        return {"success": False, "error": "Lead time days_left must be at least 1."}, 400
                    dep_date_obj = today + datetime.timedelta(days=days_left_val)
                    dep_date_str = dep_date_obj.isoformat()
                except (ValueError, TypeError):
                    return {"success": False, "error": "Invalid days_left value."}, 400
            else:
                # Default to 14 days
                days_left_val = 14
                dep_date_obj = today + datetime.timedelta(days=14)
                dep_date_str = dep_date_obj.isoformat()

        month = dep_date_obj.month
        day_of_week = dep_date_obj.weekday()
        is_weekend = 1 if day_of_week in [5, 6] else 0
        season = SEASONS[month]

        # Categorize Forecasting Horizon
        if days_left_val <= 30:
            horizon_category = "near_term"
            horizon_label = "Near-Term Yield Management"
            horizon_desc = "Dynamic revenue management curve active with close-in volatility."
        elif days_left_val <= 180:
            horizon_category = "medium_term"
            horizon_label = "Medium-Term Market Pricing"
            horizon_desc = "Standard published inventory and base fare booking window."
        else:
            horizon_category = "long_range"
            horizon_label = "Long-Range Travel Scenario"
            horizon_desc = "Strategic schedule baseline subject to seasonal market indexing."

        # 3. Spatial Route Profile
        spatial_profile = calculate_route_spatial_profile(orig_code, dest_code)
        dist_km = spatial_profile["distance_km"]
        dist_nm = spatial_profile["distance_nm"]
        base_dur = spatial_profile["estimated_duration"]
        is_domestic = spatial_profile["is_domestic"]
        route_type = spatial_profile["route_type"]
        region_pair = spatial_profile["region_pair"]

        # Flight duration input
        raw_duration = request_data.get('duration')
        try:
            duration_val = float(raw_duration) if raw_duration is not None and float(raw_duration) > 0 else base_dur
        except Exception:
            duration_val = base_dur

        # Operational Parameters
        airline = str(request_data.get('airline', 'Air India')).strip()
        dep_time = str(request_data.get('departure_time', 'Morning')).strip()
        if dep_time not in VALID_TIMES:
            dep_time = "Morning"
        arr_time = str(request_data.get('arrival_time', 'Afternoon')).strip()
        if arr_time not in VALID_TIMES:
            arr_time = "Afternoon"

        stops = str(request_data.get('stops', 'zero')).strip()
        if stops not in ['zero', 'one', 'two_or_more']:
            stops = 'zero'

        travel_class = str(request_data.get('class', 'Economy')).strip()
        if travel_class not in ['Economy', 'Premium Economy', 'Business', 'First']:
            travel_class = 'Economy'

        # 4. Model Selection Routing
        # Check Tier 1: Domestic Metro Hubs (DEL, BOM, BLR, HYD, CCU, MAA; days_left 1-49)
        is_tier1_eligible = (
            orig_code in DOMESTIC_HUBS and
            dest_code in DOMESTIC_HUBS and
            days_left_val <= 49 and
            self.domestic_model is not None
        )

        # Check Tier 2: Global Trunk Corridors (19 corridors; days_left 1-180)
        corridor_key = (orig_code, dest_code)
        corridor_info = PRIMARY_GLOBAL_CORRIDORS.get(corridor_key)
        is_tier2_eligible = (
            corridor_info is not None and
            days_left_val <= 180 and
            self.global_model is not None
        )

        # Execute Prediction
        if is_tier1_eligible:
            result = self._predict_tier1(
                orig_airport, dest_airport, airline, dep_time, arr_time,
                stops, travel_class, duration_val, days_left_val, dep_date_str,
                dist_km, dist_nm, spatial_profile, horizon_category, horizon_label, horizon_desc
            )
        elif is_tier2_eligible:
            result = self._predict_tier2(
                orig_airport, dest_airport, corridor_info, airline, dep_time, arr_time,
                stops, travel_class, duration_val, days_left_val, dep_date_str,
                dist_km, dist_nm, spatial_profile, horizon_category, horizon_label, horizon_desc
            )
        else:
            # Tier 3: Universal Spatial Generalization Engine
            result = self._predict_tier3(
                orig_airport, dest_airport, airline, dep_time, arr_time,
                stops, travel_class, duration_val, days_left_val, dep_date_str,
                month, day_of_week, is_weekend, season,
                dist_km, dist_nm, spatial_profile, horizon_category, horizon_label, horizon_desc
            )

        return result, 200

    def _predict_tier1(self, orig_airport, dest_airport, airline, dep_time, arr_time,
                       stops, travel_class, duration_val, days_left_val, dep_date_str,
                       dist_km, dist_nm, spatial_profile, horizon_cat, horizon_lbl, horizon_desc):
        """Tier 1: Domestic Metro Precision Engine (India 6 Metro Hubs)"""
        norm_class = travel_class if travel_class in ['Economy', 'Business'] else 'Economy'
        norm_airline = DOMESTIC_AIRLINES_MAP.get(airline, 'Air_India')
        norm_dep_time = DOMESTIC_TIME_MAP.get(dep_time, 'Morning')
        norm_arr_time = DOMESTIC_TIME_MAP.get(arr_time, 'Afternoon')

        input_df = pd.DataFrame([{
            'airline': norm_airline,
            'source_city': DOMESTIC_HUBS[orig_airport['code']],
            'departure_time': norm_dep_time,
            'stops': stops,
            'arrival_time': norm_arr_time,
            'destination_city': DOMESTIC_HUBS[dest_airport['code']],
            'class': norm_class,
            'duration': duration_val,
            'days_left': days_left_val
        }])

        raw_pred = self.domestic_model.predict(input_df)[0]
        predicted_price = max(1500.0, round(float(raw_pred), 2))

        mae = 2257.62
        lower_bound = max(1200.0, round(predicted_price - 1.25 * mae, 2))
        upper_bound = round(predicted_price + 1.25 * mae, 2)

        return {
            "success": True,
            "predicted_price": predicted_price,
            "currency": "INR",
            "model_tier": "Tier 1: High-Precision Metro Hub Engine",
            "model_type": "DOMESTIC",
            "model_used": "Domestic India Metro Regressor v1.0",
            "days_left": days_left_val,
            "uncertainty_interval": {
                "lower_bound": lower_bound,
                "upper_bound": upper_bound,
                "empirical_mae": mae,
                "confidence_level": "80% Empirical Error Bound"
            },
            "forecasting_horizon": {
                "category": horizon_cat,
                "label": horizon_lbl,
                "description": horizon_desc
            },
            "reliability_classification": {
                "tier": "Tier 1 - High Precision",
                "r2_score": 0.9716,
                "mae": mae,
                "evidence": "Trained on 300,153 validated domestic metro flights across 6 Indian metropolitan hubs."
            },
            "spatial_profile": spatial_profile,
            "flight_summary": {
                "airline": airline,
                "origin_code": orig_airport['code'],
                "destination_code": dest_airport['code'],
                "origin_city": orig_airport['city'],
                "dest_city": dest_airport['city'],
                "departure_date": dep_date_str,
                "days_left": days_left_val,
                "class": travel_class,
                "stops": stops,
                "duration": duration_val,
                "distance_km": dist_km,
                "distance_nm": dist_nm,
                "route_type": spatial_profile['route_type']
            },
            "model_features_used": list(input_df.columns),
            "disclaimer": "Scientific fare prediction generated by the Tier 1 Domestic Metro Regressor (R²: 97.16%). Actual airline fares fluctuate dynamically."
        }

    def _predict_tier2(self, orig_airport, dest_airport, corridor_info, airline, dep_time, arr_time,
                       stops, travel_class, duration_val, days_left_val, dep_date_str,
                       dist_km, dist_nm, spatial_profile, horizon_cat, horizon_lbl, horizon_desc):
        """Tier 2: Global Trunk Corridor Engine (19 Primary International Trunk Corridors)"""
        input_df = pd.DataFrame([{
            'airline': airline,
            'origin_code': orig_airport['code'],
            'destination_code': dest_airport['code'],
            'source_city': corridor_info['orig_city'],
            'destination_city': corridor_info['dest_city'],
            'departure_time': dep_time,
            'arrival_time': arr_time,
            'stops': stops,
            'class': travel_class,
            'duration': duration_val,
            'days_left': days_left_val,
            'distance_km': dist_km
        }])

        raw_pred = self.global_model.predict(input_df)[0]
        predicted_price = max(2500.0, round(float(raw_pred), 2))

        mae = 3097.32
        lower_bound = max(2000.0, round(predicted_price - 1.25 * mae, 2))
        upper_bound = round(predicted_price + 1.25 * mae, 2)

        return {
            "success": True,
            "predicted_price": predicted_price,
            "currency": "INR",
            "model_tier": "Tier 2: Specialized International Corridor Engine",
            "model_type": "GLOBAL",
            "model_used": "Global Trunk Airfare Regressor v1.0",
            "days_left": days_left_val,
            "uncertainty_interval": {
                "lower_bound": lower_bound,
                "upper_bound": upper_bound,
                "empirical_mae": mae,
                "confidence_level": "80% Empirical Error Bound"
            },
            "forecasting_horizon": {
                "category": horizon_cat,
                "label": horizon_lbl,
                "description": horizon_desc
            },
            "reliability_classification": {
                "tier": "Tier 2 - Specialized High-Density Corridor",
                "r2_score": 0.9898,
                "mae": mae,
                "evidence": "Trained on 50,000 multi-corridor international flights with deep airline revenue management feature representation."
            },
            "spatial_profile": spatial_profile,
            "flight_summary": {
                "airline": airline,
                "origin_code": orig_airport['code'],
                "destination_code": dest_airport['code'],
                "origin_city": orig_airport['city'],
                "dest_city": dest_airport['city'],
                "departure_date": dep_date_str,
                "days_left": days_left_val,
                "class": travel_class,
                "stops": stops,
                "duration": duration_val,
                "distance_km": dist_km,
                "distance_nm": dist_nm,
                "route_type": spatial_profile['route_type']
            },
            "model_features_used": list(input_df.columns),
            "disclaimer": "Scientific fare prediction generated by the Tier 2 Global Trunk Corridor Regressor (R²: 98.98%). Actual airline fares fluctuate dynamically."
        }

    def _predict_tier3(self, orig_airport, dest_airport, airline, dep_time, arr_time,
                       stops, travel_class, duration_val, days_left_val, dep_date_str,
                       month, day_of_week, is_weekend, season,
                       dist_km, dist_nm, spatial_profile, horizon_cat, horizon_lbl, horizon_desc):
        """Tier 3: Universal Spatial Generalization Engine (Worldwide Airport Combinations)"""
        if self.universal_model is None:
            # Fallback if universal model is uninstantiated
            return {
                "success": False,
                "error": "Universal Generalization Model pipeline is not loaded. Please ensure training artifacts exist."
            }

        input_df = pd.DataFrame([{
            'airline': airline,
            'class': travel_class,
            'stops': stops,
            'departure_time': dep_time,
            'arrival_time': arr_time,
            'origin_region': orig_airport['region'],
            'dest_region': dest_airport['region'],
            'region_pair': spatial_profile['region_pair'],
            'route_type': spatial_profile['route_type'],
            'season': season,
            'origin_lat': orig_airport['lat'],
            'origin_lng': orig_airport['lng'],
            'dest_lat': dest_airport['lat'],
            'dest_lng': dest_airport['lng'],
            'distance_km': dist_km,
            'distance_nm': dist_nm,
            'is_domestic': spatial_profile['is_domestic'],
            'duration': duration_val,
            'days_left': days_left_val,
            'departure_month': month,
            'day_of_week': day_of_week,
            'is_weekend': is_weekend
        }])

        raw_pred = self.universal_model.predict(input_df)[0]
        predicted_price = max(2000.0, round(float(raw_pred), 2))

        # Scientific Prediction Uncertainty Interval
        # Base Holdout MAE is ₹4,342.27
        base_mae = self.universal_metrics.get("evaluation_metrics", {}).get("holdout_mae", 4342.27)
        
        # Expand interval for long-range planning horizons (>180 days)
        if days_left_val > 180:
            volatility_factor = 1.0 + math.log(days_left_val / 180.0) * 0.35
            eff_mae = round(base_mae * volatility_factor, 2)
            tier_class_label = "Tier 3 - Long-Range Travel Scenario Projection"
            evidence_desc = (
                f"Projected via Universal Spatial Generalization Engine with seasonal base indexing. "
                f"Booking window ({days_left_val} days) is beyond near-term revenue yield management; "
                f"empirical uncertainty interval adjusted by horizon factor {volatility_factor:.2f}x."
            )
        else:
            eff_mae = base_mae
            tier_class_label = "Tier 3 - Validated Spatial-Flight Generalization"
            evidence_desc = (
                f"Validated on 991 unseen geographic holdout routes (Holdout R²: 0.9884, Holdout MAE: ±₹{base_mae:,.2f}). "
                f"Predicts worldwide airport combinations using geodesic distance, regional connectivity, and flight duration profiles."
            )

        lower_bound = max(1800.0, round(predicted_price - 1.28 * eff_mae, 2))
        upper_bound = round(predicted_price + 1.28 * eff_mae, 2)

        return {
            "success": True,
            "predicted_price": predicted_price,
            "currency": "INR",
            "model_tier": "Tier 3: Universal Spatial Generalization Engine",
            "model_type": "UNIVERSAL",
            "model_used": "Universal Spatial Generalization Engine v3.0",
            "days_left": days_left_val,
            "uncertainty_interval": {
                "lower_bound": lower_bound,
                "upper_bound": upper_bound,
                "empirical_mae": eff_mae,
                "confidence_level": "80% Empirical Holdout Error Bound"
            },
            "forecasting_horizon": {
                "category": horizon_cat,
                "label": horizon_lbl,
                "description": horizon_desc
            },
            "reliability_classification": {
                "tier": tier_class_label,
                "holdout_r2": self.universal_metrics.get("evaluation_metrics", {}).get("holdout_r2", 0.9884),
                "holdout_mae": eff_mae,
                "evidence": evidence_desc
            },
            "spatial_profile": spatial_profile,
            "flight_summary": {
                "airline": airline,
                "origin_code": orig_airport['code'],
                "destination_code": dest_airport['code'],
                "origin_city": orig_airport['city'],
                "dest_city": dest_airport['city'],
                "departure_date": dep_date_str,
                "days_left": days_left_val,
                "class": travel_class,
                "stops": stops,
                "duration": duration_val,
                "distance_km": dist_km,
                "distance_nm": dist_nm,
                "route_type": spatial_profile['route_type']
            },
            "model_features_used": list(input_df.columns),
            "disclaimer": "Scientific fare prediction generated by the Tier 3 Universal Spatial Generalization Engine using geographic distance, regional connectivity, and flight profiles. Actual airline ticket prices may vary."
        }

# Global singleton
prediction_engine = PredictionEngine()
