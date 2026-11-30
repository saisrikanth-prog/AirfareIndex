"""
AirfareIndex 3.0 — Explainable AI (XAI) Service
Implements TreeSHAP for local feature attribution and natural-language
interpretability on HistGradientBoostingRegressor pipelines across all tiers.
"""

import os
import logging
import shap
import joblib
import pandas as pd
import numpy as np

logger = logging.getLogger('AirfareIndex.XAI')

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DOMESTIC_MODEL_PATH = os.path.join(BASE_DIR, 'airfareindex_model.pkl')
GLOBAL_MODEL_PATH = os.path.join(BASE_DIR, 'airfareindex_global_model.pkl')
UNIVERSAL_MODEL_PATH = os.path.join(BASE_DIR, 'airfareindex_universal_model.pkl')

_domestic_pipeline = None
_global_pipeline = None
_universal_pipeline = None
_domestic_explainer = None
_global_explainer = None
_universal_explainer = None

DOMESTIC_FEATURE_NAMES = [
    'airline', 'source_city', 'departure_time', 'stops',
    'arrival_time', 'destination_city', 'class', 'duration', 'days_left'
]

DOMESTIC_FEATURE_LABELS = {
    'airline': 'Airline Carrier',
    'source_city': 'Origin City',
    'departure_time': 'Departure Window',
    'stops': 'Flight Layovers / Stops',
    'arrival_time': 'Arrival Window',
    'destination_city': 'Destination City',
    'class': 'Cabin Travel Class',
    'duration': 'Flight Duration',
    'days_left': 'Booking Lead Time'
}

GLOBAL_FEATURE_NAMES = [
    'airline', 'origin_code', 'destination_code', 'source_city',
    'destination_city', 'departure_time', 'arrival_time', 'stops',
    'class', 'duration', 'days_left', 'distance_km'
]

GLOBAL_FEATURE_LABELS = {
    'airline': 'Airline Carrier',
    'origin_code': 'Origin Airport (IATA)',
    'destination_code': 'Destination Airport (IATA)',
    'source_city': 'Origin City',
    'destination_city': 'Destination City',
    'departure_time': 'Departure Time Window',
    'arrival_time': 'Arrival Time Window',
    'stops': 'Flight Layovers / Stops',
    'class': 'Cabin Travel Class',
    'duration': 'Flight Duration (hrs)',
    'days_left': 'Booking Lead Time (days)',
    'distance_km': 'Geodesic Flight Distance (km)'
}

UNIVERSAL_FEATURE_NAMES = [
    'airline', 'class', 'stops', 'departure_time', 'arrival_time',
    'origin_region', 'dest_region', 'region_pair', 'route_type', 'season',
    'origin_lat', 'origin_lng', 'dest_lat', 'dest_lng',
    'distance_km', 'distance_nm', 'is_domestic',
    'duration', 'days_left', 'departure_month', 'day_of_week', 'is_weekend'
]

UNIVERSAL_FEATURE_LABELS = {
    'airline': 'Airline Carrier',
    'class': 'Cabin Travel Class',
    'stops': 'Flight Layovers / Stops',
    'departure_time': 'Departure Window',
    'arrival_time': 'Arrival Window',
    'origin_region': 'Origin Continent',
    'dest_region': 'Destination Continent',
    'region_pair': 'Continental Corridors',
    'route_type': 'Route Classification',
    'season': 'Seasonal Demand Cycle',
    'origin_lat': 'Origin Latitude',
    'origin_lng': 'Origin Longitude',
    'dest_lat': 'Destination Latitude',
    'dest_lng': 'Destination Longitude',
    'distance_km': 'Geodesic Distance (km)',
    'distance_nm': 'Geodesic Distance (NM)',
    'is_domestic': 'Domestic vs International',
    'duration': 'Flight Duration (hrs)',
    'days_left': 'Booking Lead Time (days)',
    'departure_month': 'Travel Month',
    'day_of_week': 'Day of Departure',
    'is_weekend': 'Weekend Travel Factor'
}

def init_explainers():
    """Initializes TreeSHAP explainers for all active regression models."""
    global _domestic_pipeline, _global_pipeline, _universal_pipeline
    global _domestic_explainer, _global_explainer, _universal_explainer

    try:
        if _domestic_pipeline is None and os.path.exists(DOMESTIC_MODEL_PATH):
            _domestic_pipeline = joblib.load(DOMESTIC_MODEL_PATH)
            reg = _domestic_pipeline.named_steps['regressor']
            _domestic_explainer = shap.TreeExplainer(reg)
            logger.info("Initialized TreeSHAP explainer for Domestic Model.")

        if _global_pipeline is None and os.path.exists(GLOBAL_MODEL_PATH):
            _global_pipeline = joblib.load(GLOBAL_MODEL_PATH)
            reg = _global_pipeline.named_steps['regressor']
            _global_explainer = shap.TreeExplainer(reg)
            logger.info("Initialized TreeSHAP explainer for Global Model.")

        if _universal_pipeline is None and os.path.exists(UNIVERSAL_MODEL_PATH):
            _universal_pipeline = joblib.load(UNIVERSAL_MODEL_PATH)
            reg = _universal_pipeline.named_steps['regressor']
            _universal_explainer = shap.TreeExplainer(reg)
            logger.info("Initialized TreeSHAP explainer for Universal Model.")
    except Exception as e:
        logger.error(f"Error initializing TreeSHAP explainers: {e}")

def explain_prediction(model_type, input_df):
    """
    Computes exact local TreeSHAP values for a single prediction row.
    Returns base_value, feature contributions list, and narrative text.
    """
    init_explainers()

    try:
        mtype = str(model_type).upper()
        if mtype == 'DOMESTIC' and _domestic_pipeline is not None:
            preprocessor = _domestic_pipeline.named_steps['preprocessor']
            explainer = _domestic_explainer
            feature_names = DOMESTIC_FEATURE_NAMES
            feature_labels = DOMESTIC_FEATURE_LABELS
        elif mtype == 'GLOBAL' and _global_pipeline is not None:
            preprocessor = _global_pipeline.named_steps['preprocessor']
            explainer = _global_explainer
            feature_names = GLOBAL_FEATURE_NAMES
            feature_labels = GLOBAL_FEATURE_LABELS
        elif (mtype == 'UNIVERSAL' or _universal_pipeline is not None) and _universal_pipeline is not None:
            preprocessor = _universal_pipeline.named_steps['preprocessor']
            explainer = _universal_explainer
            feature_names = UNIVERSAL_FEATURE_NAMES
            feature_labels = UNIVERSAL_FEATURE_LABELS
        else:
            return None

        # 1. Preprocess features through pipeline
        transformed = preprocessor.transform(input_df)

        # 2. Compute TreeSHAP values
        shap_res = explainer(transformed)
        values = shap_res.values[0]
        base_value = float(shap_res.base_values[0])

        # 3. Assemble feature contribution entries
        contributions = []
        positive_drivers = []
        negative_drivers = []

        for i, feat in enumerate(feature_names):
            if i >= len(values):
                break
            shap_val = float(values[i])
            user_val = input_df[feat].iloc[0] if feat in input_df.columns else ''
            entry = {
                "feature": feat,
                "label": feature_labels.get(feat, feat.title()),
                "user_value": str(user_val),
                "shap_value": round(shap_val, 2),
                "abs_impact": round(abs(shap_val), 2),
                "direction": "increase" if shap_val >= 0 else "decrease"
            }
            contributions.append(entry)

            if shap_val > 500:
                positive_drivers.append(f"{entry['label']} ({user_val}, +₹{shap_val:,.0f})")
            elif shap_val < -500:
                negative_drivers.append(f"{entry['label']} ({user_val}, -₹{abs(shap_val):,.0f})")

        # Sort contributions by absolute impact descending
        contributions.sort(key=lambda x: x['abs_impact'], reverse=True)

        # 4. Generate Natural Language Explanation
        predicted_fare = max(0.0, round(base_value + float(np.sum(values)), 2))
        diff_from_base = predicted_fare - base_value

        narrative_parts = []
        if diff_from_base < 0:
            narrative_parts.append(
                f"Your estimated fare of ₹{predicted_fare:,.2f} is ₹{abs(diff_from_base):,.2f} lower than the overall market baseline (₹{base_value:,.2f})."
            )
        else:
            narrative_parts.append(
                f"Your estimated fare of ₹{predicted_fare:,.2f} is ₹{diff_from_base:,.2f} above the overall market baseline (₹{base_value:,.2f})."
            )

        if contributions:
            top_feature = contributions[0]
            narrative_parts.append(
                f"The single strongest predictive driver is {top_feature['label']} ({top_feature['user_value']}), shifting the fare by {'+₹' if top_feature['shap_value']>=0 else '-₹'}{abs(top_feature['shap_value']):,.2f}."
            )

        if negative_drivers:
            narrative_parts.append(f"Significant cost savings came from {', '.join(negative_drivers[:2])}.")
        if positive_drivers:
            narrative_parts.append(f"Upward price pressure resulted from {', '.join(positive_drivers[:2])}.")

        narrative = " ".join(narrative_parts)

        return {
            "base_value": round(base_value, 2),
            "predicted_value": predicted_fare,
            "currency": "INR",
            "narrative": narrative,
            "contributions": contributions[:10] # Top 10 most influential drivers
        }

    except Exception as e:
        logger.error(f"Error computing TreeSHAP explanation: {e}", exc_info=True)
        return None
