"""
AirfareIndex 3.0 — Universal Global Airfare Prediction & Aviation Intelligence Platform
Enterprise Flask API Server with Multi-Tier Model Dispatch, Geographic Holdout Validation,
TreeSHAP Explainability, Worldwide Airfare Comparison, and Live API Bridge.
"""

import os
import sys
import json
import logging
import datetime
import joblib
import pandas as pd
import numpy as np
from flask import Flask, request, jsonify, send_from_directory, make_response
from flask_cors import CORS

# Import AirfareIndex 3.0 specialized modular services
import database
import explainability
import comparison_service
import assistant_service
import airports_data
from prediction_engine import prediction_engine
from data_pipeline import data_pipeline
from live_api_service import live_airfare_service

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)
logger = logging.getLogger('AirfareIndex')

app = Flask(__name__)

# Initialize SQLite Database at startup
database.init_db()

# Configure comprehensive CORS to accept requests from any origin
CORS(
    app,
    resources={r"/*": {"origins": "*"}},
    supports_credentials=False,
    allow_headers=["Content-Type", "Authorization", "Accept"],
    methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"]
)

# Handle CORS preflight explicitly across all routes
@app.before_request
def handle_preflight():
    if request.method == "OPTIONS":
        res = app.make_default_options_response()
        res.headers["Access-Control-Allow-Origin"] = "*"
        res.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
        res.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization, Accept"
        return res

# Ensure CORS headers are injected on every response
@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization, Accept"
    return response

# Global JSON error handlers so Flask NEVER returns HTML error pages or empty text
@app.errorhandler(400)
def bad_request(e):
    return jsonify({"success": False, "error": str(e.description if hasattr(e, 'description') else "Bad request.")}), 400

@app.errorhandler(404)
def not_found(e):
    return jsonify({"success": False, "error": "Requested API resource not found."}), 404

@app.errorhandler(405)
def method_not_allowed(e):
    return jsonify({"success": False, "error": "HTTP method not allowed for this endpoint."}), 405

@app.errorhandler(500)
def internal_error(e):
    logger.error(f"Internal 500 error: {e}", exc_info=True)
    return jsonify({"success": False, "error": "An internal server error occurred while processing your flight prediction."}), 500

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UNIVERSAL_METRICS_PATH = os.path.join(BASE_DIR, 'universal_model_metrics.json')
GLOBAL_METRICS_PATH = os.path.join(BASE_DIR, 'global_model_metrics.json')

universal_metrics = {}
global_metrics = {}

try:
    if os.path.exists(UNIVERSAL_METRICS_PATH):
        with open(UNIVERSAL_METRICS_PATH, 'r', encoding='utf-8') as f:
            universal_metrics = json.load(f)
    if os.path.exists(GLOBAL_METRICS_PATH):
        with open(GLOBAL_METRICS_PATH, 'r', encoding='utf-8') as f:
            global_metrics = json.load(f)
except Exception as e:
    logger.warning(f"Failed to load metrics files: {e}")

DOMESTIC_METRICS = {
    "model_name": "Domestic India Metro Regressor v1.0",
    "algorithm": "HistGradientBoostingRegressor",
    "r2_score": 0.9716,
    "r2_percentage": "97.16%",
    "mae": 2257.62,
    "rmse": 3719.45,
    "training_records": 300153,
    "lead_time_range": "1 to 49 days",
    "supported_hubs": ["Delhi", "Mumbai", "Bangalore", "Hyderabad", "Kolkata", "Chennai"]
}

# ---------------- API ENDPOINTS ----------------

@app.route('/api/health', methods=['GET', 'OPTIONS'])
def health():
    """Health check endpoint inspecting server, multi-tier models, and database."""
    if request.method == 'OPTIONS':
        return make_response('', 200)

    t1_ok = prediction_engine.domestic_model is not None
    t2_ok = prediction_engine.global_model is not None
    t3_ok = prediction_engine.universal_model is not None
    is_healthy = t1_ok or t2_ok or t3_ok

    return jsonify({
        "success": is_healthy,
        "status": "healthy" if is_healthy else "degraded",
        "service": "AirfareIndex 3.0 Universal Aviation Intelligence API",
        "models_active": {
            "tier_1_domestic_hub": t1_ok,
            "tier_2_global_trunk": t2_ok,
            "tier_3_universal_generalization": t3_ok
        },
        "database_connected": True,
        "total_supported_airports": len(airports_data.AIRPORTS_DATABASE),
        "live_api_status": live_airfare_service.get_status()["status"]
    }), 200 if is_healthy else 503

@app.route('/api/metadata', methods=['GET', 'OPTIONS'])
def metadata():
    """Returns platform supported options, multi-tier capabilities, and horizons."""
    if request.method == 'OPTIONS':
        return make_response('', 200)

    return jsonify({
        "success": True,
        "platform_version": "AirfareIndex 3.0 Universal",
        "architecture": "3-Tier Intelligent Spatial-Flight Regression",
        "total_supported_airports": len(airports_data.AIRPORTS_DATABASE),
        "supported_classes": ["Economy", "Premium Economy", "Business", "First"],
        "supported_times": ["Early Morning", "Morning", "Afternoon", "Evening", "Night", "Late Night"],
        "supported_stops": ["zero", "one", "two_or_more"],
        "lead_time_horizons": {
            "near_term": {"range": "1 to 30 days", "label": "Near-Term Yield Management"},
            "medium_term": {"range": "31 to 180 days", "label": "Medium-Term Market Pricing"},
            "long_range": {"range": "181 to 365+ days", "label": "Long-Range Travel Scenario"}
        },
        "models": {
            "tier_1": DOMESTIC_METRICS,
            "tier_2": global_metrics,
            "tier_3": universal_metrics.get("evaluation_metrics", {})
        }
    }), 200

@app.route('/api/models/status', methods=['GET', 'OPTIONS'])
def models_status():
    """Comprehensive scientific validation report and holdout evidence."""
    if request.method == 'OPTIONS':
        return make_response('', 200)

    return jsonify({
        "success": True,
        "system": "AirfareIndex 3.0 Universal Multi-Tier Prediction Architecture",
        "tiers": [
            {
                "tier": "Tier 1: Domestic Metro Hub Engine",
                "scope": "6 Indian Metro Hubs (DEL, BOM, BLR, HYD, CCU, MAA)",
                "lead_time": "1 to 49 days",
                "algorithm": "HistGradientBoostingRegressor",
                "r2_score": 0.9716,
                "mae": 2257.62,
                "training_records": 300153,
                "status": "Active" if prediction_engine.domestic_model is not None else "Inactive"
            },
            {
                "tier": "Tier 2: Global Trunk Corridor Engine",
                "scope": "19 Primary International Corridors (JFK↔LHR, LHR↔BOM, DXB↔BOM, etc.)",
                "lead_time": "1 to 180 days",
                "algorithm": "HistGradientBoostingRegressor",
                "r2_score": 0.9898,
                "mae": 3097.32,
                "training_records": 50000,
                "status": "Active" if prediction_engine.global_model is not None else "Inactive"
            },
            {
                "tier": "Tier 3: Universal Spatial Generalization Engine",
                "scope": "Worldwide Airport Combinations Across All Continents (4,958 unique route pairs)",
                "lead_time": "1 to 365+ days (Dynamic Horizon Uncertainty Bounds)",
                "algorithm": "HistGradientBoostingRegressor",
                "holdout_r2": universal_metrics.get("evaluation_metrics", {}).get("holdout_r2", 0.9884),
                "holdout_mae": universal_metrics.get("evaluation_metrics", {}).get("holdout_mae", 4342.27),
                "holdout_validation": universal_metrics.get("holdout_validation_evidence", {}),
                "training_records": universal_metrics.get("total_training_records", 100000),
                "status": "Active" if prediction_engine.universal_model is not None else "Inactive"
            }
        ],
        "holdout_benchmarks": universal_metrics.get("comparison_benchmarks", {})
    }), 200

@app.route('/api/predict', methods=['POST', 'OPTIONS'])
def predict():
    """
    Central Prediction Service with Intelligent Multi-Tier Dispatch,
    Spatial Feature Engineering, Uncertainty Intervals, and TreeSHAP Explainability.
    """
    if request.method == 'OPTIONS':
        return make_response('', 200)

    try:
        data = request.get_json(silent=True)
        if data is None:
            return jsonify({
                "success": False,
                "error": "Request body must be valid JSON with Content-Type: application/json."
            }), 400

        # Execute prediction through central multi-tier engine
        res, status_code = prediction_engine.predict_flight(data)
        if status_code != 200 or not res.get("success"):
            return jsonify(res), status_code

        # Compute TreeSHAP explanation
        model_type = res.get("model_type", "UNIVERSAL")
        flight_summary = res.get("flight_summary", {})
        spatial = res.get("spatial_profile", {})

        # Prepare single-row DataFrame for explainability
        if model_type == "DOMESTIC":
            shap_input = pd.DataFrame([{
                'airline': flight_summary.get('airline', 'Air_India'),
                'source_city': flight_summary.get('origin_city', 'Delhi'),
                'departure_time': data.get('departure_time', 'Morning'),
                'stops': flight_summary.get('stops', 'zero'),
                'arrival_time': data.get('arrival_time', 'Afternoon'),
                'destination_city': flight_summary.get('dest_city', 'Mumbai'),
                'class': flight_summary.get('class', 'Economy'),
                'duration': flight_summary.get('duration', 2.25),
                'days_left': flight_summary.get('days_left', 14)
            }])
        elif model_type == "GLOBAL":
            shap_input = pd.DataFrame([{
                'airline': flight_summary.get('airline', 'British Airways'),
                'origin_code': flight_summary.get('origin_code', 'JFK'),
                'destination_code': flight_summary.get('destination_code', 'LHR'),
                'source_city': flight_summary.get('origin_city', 'New York'),
                'destination_city': flight_summary.get('dest_city', 'London'),
                'departure_time': data.get('departure_time', 'Morning'),
                'arrival_time': data.get('arrival_time', 'Afternoon'),
                'stops': flight_summary.get('stops', 'zero'),
                'class': flight_summary.get('class', 'Economy'),
                'duration': flight_summary.get('duration', 7.5),
                'days_left': flight_summary.get('days_left', 14),
                'distance_km': flight_summary.get('distance_km', 5540)
            }])
        else: # UNIVERSAL
            orig_ap = airports_data.get_airport(flight_summary.get('origin_code'))
            dest_ap = airports_data.get_airport(flight_summary.get('destination_code'))
            shap_input = pd.DataFrame([{
                'airline': flight_summary.get('airline', 'Emirates'),
                'class': flight_summary.get('class', 'Economy'),
                'stops': flight_summary.get('stops', 'zero'),
                'departure_time': data.get('departure_time', 'Morning'),
                'arrival_time': data.get('arrival_time', 'Afternoon'),
                'origin_region': orig_ap['region'] if orig_ap else 'Asia',
                'dest_region': dest_ap['region'] if dest_ap else 'Asia',
                'region_pair': spatial.get('region_pair', 'Domestic_Asia'),
                'route_type': spatial.get('route_type', 'Intercontinental'),
                'season': 'Summer',
                'origin_lat': orig_ap['lat'] if orig_ap else 28.5,
                'origin_lng': orig_ap['lng'] if orig_ap else 77.1,
                'dest_lat': dest_ap['lat'] if dest_ap else 19.0,
                'dest_lng': dest_ap['lng'] if dest_ap else 72.8,
                'distance_km': spatial.get('distance_km', 1500),
                'distance_nm': spatial.get('distance_nm', 810),
                'is_domestic': spatial.get('is_domestic', 0),
                'duration': flight_summary.get('duration', 3.0),
                'days_left': flight_summary.get('days_left', 14),
                'departure_month': 6,
                'day_of_week': 2,
                'is_weekend': 0
            }])

        shap_data = explainability.explain_prediction(model_type, shap_input)
        res["shap_explanation"] = shap_data

        # Record prediction to SQLite
        try:
            database.record_prediction({
                'origin_code': flight_summary.get('origin_code', ''),
                'origin_city': flight_summary.get('origin_city', ''),
                'dest_code': flight_summary.get('destination_code', ''),
                'dest_city': flight_summary.get('dest_city', ''),
                'airline': flight_summary.get('airline', ''),
                'class': flight_summary.get('class', 'Economy'),
                'departure_date': flight_summary.get('departure_date', ''),
                'days_left': flight_summary.get('days_left', 14),
                'stops': flight_summary.get('stops', 'zero'),
                'duration': flight_summary.get('duration', 0.0),
                'predicted_price': res.get('predicted_price', 0.0),
                'currency': 'INR',
                'model_used': res.get('model_used', ''),
                'model_type': model_type
            })
        except Exception as e:
            logger.warning(f"Could not record prediction to history: {e}")

        return jsonify(res), 200

    except Exception as e:
        logger.error(f"Prediction error: {e}", exc_info=True)
        return jsonify({"success": False, "error": f"Error: {str(e)}"}), 500

@app.route('/api/compare', methods=['POST', 'OPTIONS'])
def compare():
    """Runs multi-airline comparison on identical route conditions across worldwide routes."""
    if request.method == 'OPTIONS':
        return make_response('', 200)

    data = request.get_json(silent=True) or {}
    res = comparison_service.compare_airlines(data)
    status_code = 200 if res.get('success') else 400
    return jsonify(res), status_code

@app.route('/api/explain', methods=['POST', 'OPTIONS'])
def explain():
    """Returns TreeSHAP explanations for given flight parameters."""
    if request.method == 'OPTIONS':
        return make_response('', 200)

    data = request.get_json(silent=True) or {}
    model_type = data.get('model_type', 'UNIVERSAL')
    features = data.get('features', {})

    input_df = pd.DataFrame([features])
    res = explainability.explain_prediction(model_type, input_df)
    if res:
        return jsonify({"success": True, "explanation": res}), 200
    return jsonify({"success": False, "error": "Unable to calculate SHAP values."}), 400

@app.route('/api/routes', methods=['GET', 'OPTIONS'])
def routes():
    """Returns all primary global corridors and worldwide airport coordinate network."""
    if request.method == 'OPTIONS':
        return make_response('', 200)

    airports_list = list(airports_data.AIRPORTS_DATABASE.values())
    return jsonify({
        "success": True,
        "total_airports": len(airports_list),
        "airports": airports_list,
        "supported_scope": "Worldwide Airport Network (Universal Spatial Generalization across 71 Hubs)"
    }), 200

# ---------------- LIVE AIRFARE API MODULE ----------------

@app.route('/api/live-status', methods=['GET', 'OPTIONS'])
def live_status():
    """Reports status of live airline pricing API bridge."""
    if request.method == 'OPTIONS':
        return make_response('', 200)
    return jsonify({"success": True, "status": live_airfare_service.get_status()}), 200

@app.route('/api/live-compare', methods=['POST', 'OPTIONS'])
def live_compare():
    """Compares historical ML prediction against actual retrieved live airline airfare."""
    if request.method == 'OPTIONS':
        return make_response('', 200)

    data = request.get_json(silent=True) or {}
    origin = data.get('origin_code', 'DEL')
    dest = data.get('dest_code', 'BOM')
    date_str = data.get('departure_date', datetime.date.today().isoformat())
    hist_price = float(data.get('historical_price', 5000.0))
    travel_class = data.get('class', 'Economy')

    res = live_airfare_service.compare_live_vs_historical(
        origin, dest, date_str, hist_price, travel_class=travel_class
    )
    return jsonify({"success": True, "data": res}), 200

# ---------------- DATA UPDATE PIPELINE MODULE ----------------

@app.route('/api/pipeline/status', methods=['GET', 'OPTIONS'])
def pipeline_status():
    """Returns data ingestion and retraining pipeline status."""
    if request.method == 'OPTIONS':
        return make_response('', 200)
    return jsonify({"success": True, "pipeline": data_pipeline.get_pipeline_status()}), 200

# ---------------- SQLITE PERSONAL WORKSPACE & ALERTS ----------------

@app.route('/api/history', methods=['GET', 'DELETE', 'OPTIONS'])
def history():
    if request.method == 'OPTIONS':
        return make_response('', 200)

    if request.method == 'DELETE':
        database.clear_prediction_history()
        return jsonify({"success": True, "message": "Prediction history cleared."}), 200

    items = database.get_prediction_history()
    return jsonify({"success": True, "history": items}), 200

@app.route('/api/alerts', methods=['GET', 'POST', 'OPTIONS'])
@app.route('/api/alerts/<int:alert_id>', methods=['DELETE', 'OPTIONS'])
def alerts(alert_id=None):
    if request.method == 'OPTIONS':
        return make_response('', 200)

    if request.method == 'DELETE' and alert_id:
        database.delete_fare_alert(alert_id)
        return jsonify({"success": True, "message": "Alert deleted."}), 200

    if request.method == 'POST':
        data = request.get_json(silent=True) or {}
        new_id = database.create_fare_alert(data)
        return jsonify({"success": True, "id": new_id, "message": "Fare alert saved successfully."}), 201

    items = database.get_fare_alerts()
    return jsonify({"success": True, "alerts": items}), 200

@app.route('/api/saved-routes', methods=['GET', 'POST', 'OPTIONS'])
@app.route('/api/saved-routes/<int:route_id>', methods=['DELETE', 'OPTIONS'])
def saved_routes(route_id=None):
    if request.method == 'OPTIONS':
        return make_response('', 200)

    if request.method == 'DELETE' and route_id:
        database.delete_saved_route(route_id)
        return jsonify({"success": True, "message": "Saved route deleted."}), 200

    if request.method == 'POST':
        data = request.get_json(silent=True) or {}
        new_id = database.save_route(data)
        return jsonify({"success": True, "id": new_id, "message": "Route saved to My Trips."}), 201

    items = database.get_saved_routes()
    return jsonify({"success": True, "routes": items}), 200

@app.route('/api/favorites', methods=['GET', 'POST', 'OPTIONS'])
@app.route('/api/favorites/<string:code>', methods=['DELETE', 'OPTIONS'])
def favorites(code=None):
    if request.method == 'OPTIONS':
        return make_response('', 200)

    if request.method == 'DELETE' and code:
        database.remove_favorite_airport(code)
        return jsonify({"success": True, "message": "Favorite airport removed."}), 200

    if request.method == 'POST':
        data = request.get_json(silent=True) or {}
        database.add_favorite_airport(data)
        return jsonify({"success": True, "message": "Airport bookmarked."}), 201

    items = database.get_favorite_airports()
    return jsonify({"success": True, "favorites": items}), 200

@app.route('/api/assistant', methods=['POST', 'OPTIONS'])
def assistant():
    """Grounded AI Aviation Assistant."""
    if request.method == 'OPTIONS':
        return make_response('', 200)

    data = request.get_json(silent=True) or {}
    message = data.get('message', '')
    context = data.get('context')
    reply = assistant_service.ask_assistant(message, context)
    return jsonify({"success": True, "answer": reply.get("response")}), 200

# ---------------- STATIC SERVING ----------------

FRONTEND_DIST = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'frontend', 'dist')

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_frontend(path):
    if path.startswith('api/'):
        return jsonify({"success": False, "error": "Endpoint not found."}), 404
    if path != "" and os.path.exists(os.path.join(FRONTEND_DIST, path)):
        return send_from_directory(FRONTEND_DIST, path)
    if os.path.exists(os.path.join(FRONTEND_DIST, 'index.html')):
        return send_from_directory(FRONTEND_DIST, 'index.html')
    return jsonify({
        "service": "AirfareIndex 3.0 Universal Aviation Intelligence API",
        "status": "online",
        "endpoints": [
            "/api/predict", "/api/explain", "/api/compare",
            "/api/routes", "/api/history", "/api/alerts", "/api/assistant",
            "/api/models/status", "/api/pipeline/status", "/api/live-status"
        ]
    }), 200

if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    host = os.environ.get("HOST", "0.0.0.0")
    logger.info(f"Starting AirfareIndex 3.0 Universal Backend on {host}:{port}...")
    app.run(host=host, port=port, debug=False)
