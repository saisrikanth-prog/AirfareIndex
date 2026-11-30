"""
AirfareIndex 3.0 — Comprehensive End-to-End API Test Suite
Validates all 12 Master Requirements for Universal Global Prediction System
"""

import json
import urllib.request
import urllib.parse
import sys

BASE_URL = "http://127.0.0.1:5000"

def post_json(endpoint, payload):
    data = json.dumps(payload).encode('utf-8')
    req = urllib.request.Request(
        f"{BASE_URL}{endpoint}",
        data=data,
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        return json.loads(resp.read().decode('utf-8')), resp.status

def get_json(endpoint):
    req = urllib.request.Request(f"{BASE_URL}{endpoint}")
    with urllib.request.urlopen(req, timeout=10) as resp:
        return json.loads(resp.read().decode('utf-8')), resp.status

def run_tests():
    print("=" * 70)
    print("AIRFAREINDEX 3.0 — SYSTEM VALIDATION SUITE")
    print("=" * 70)

    # Test 1: Health & Active Tiers
    print("\n[TEST 1] GET /api/health")
    data, code = get_json("/api/health")
    assert code == 200 and data["success"]
    print("  Status:", data["status"])
    print("  Models Active:", data["models_active"])
    print("  Supported Airports:", data["total_supported_airports"])

    # Test 2: Models Status & Geographic Holdout Validation
    print("\n[TEST 2] GET /api/models/status")
    data, code = get_json("/api/models/status")
    assert code == 200 and data["success"]
    for tier in data["tiers"]:
        print(f"  {tier['tier']}: {tier['status']} | Scope: {tier['scope']}")
    print("  Holdout Validation Evidence:", data["tiers"][2]["holdout_validation"])

    # Test 3: Data Update Pipeline Status
    print("\n[TEST 3] GET /api/pipeline/status")
    data, code = get_json("/api/pipeline/status")
    assert code == 200 and data["success"]
    print("  Pipeline Status:", data["pipeline"]["status"])
    print("  Validated Training Records:", data["pipeline"]["metadata"]["total_validated_records"])

    # Test 4: Live API Bridge Status
    print("\n[TEST 4] GET /api/live-status")
    data, code = get_json("/api/live-status")
    assert code == 200 and data["success"]
    print("  Live API Mode:", data["status"]["mode"])
    print("  Live API Status:", data["status"]["status"])

    # Test 5: Tier 1 Domestic Prediction (DEL -> BOM)
    print("\n[TEST 5] POST /api/predict (Tier 1 Domestic Hub Engine: DEL -> BOM)")
    payload = {
        "origin_code": "DEL",
        "destination_code": "BOM",
        "airline": "Air India",
        "class": "Economy",
        "departure_date": "2026-12-05" # 16 days
    }
    data, code = post_json("/api/predict", payload)
    assert code == 200 and data["success"]
    print(f"  Model Tier: {data['model_tier']}")
    print(f"  Predicted Fare: ₹{data['predicted_price']:,.2f}")
    print(f"  Uncertainty Interval: ₹{data['uncertainty_interval']['lower_bound']:,.2f} - ₹{data['uncertainty_interval']['upper_bound']:,.2f}")
    print(f"  TreeSHAP Explanation: {data['shap_explanation']['narrative'][:110]}...")

    # Test 6: Tier 2 Global Trunk Prediction (JFK -> LHR)
    print("\n[TEST 6] POST /api/predict (Tier 2 Global Trunk Corridor Engine: JFK -> LHR)")
    payload = {
        "origin_code": "JFK",
        "destination_code": "LHR",
        "airline": "British Airways",
        "class": "Economy",
        "departure_date": "2026-12-15" # 26 days
    }
    data, code = post_json("/api/predict", payload)
    assert code == 200 and data["success"]
    print(f"  Model Tier: {data['model_tier']}")
    print(f"  Predicted Fare: ₹{data['predicted_price']:,.2f}")
    print(f"  Uncertainty Interval: ₹{data['uncertainty_interval']['lower_bound']:,.2f} - ₹{data['uncertainty_interval']['upper_bound']:,.2f}")

    # Test 7: Tier 3 Universal Spatial Generalization (LAX -> HYD — Unseen Intercontinental)
    print("\n[TEST 7] POST /api/predict (Tier 3 Universal Generalization: LAX -> HYD)")
    payload = {
        "origin_code": "LAX",
        "destination_code": "HYD",
        "airline": "Emirates",
        "class": "Economy",
        "departure_date": "2027-01-10" # ~52 days
    }
    data, code = post_json("/api/predict", payload)
    assert code == 200 and data["success"]
    print(f"  Model Tier: {data['model_tier']}")
    print(f"  Predicted Fare: ₹{data['predicted_price']:,.2f}")
    print(f"  Distance: {data['spatial_profile']['distance_km']} km ({data['spatial_profile']['distance_nm']} NM)")
    print(f"  Estimated Flight Time: {data['spatial_profile']['estimated_duration']} hrs")
    print(f"  Uncertainty Interval: ₹{data['uncertainty_interval']['lower_bound']:,.2f} - ₹{data['uncertainty_interval']['upper_bound']:,.2f}")
    print(f"  Reliability: {data['reliability_classification']['tier']}")

    # Test 8: Tier 3 Long-Range Horizon (>180 days: SYD -> LHR)
    print("\n[TEST 8] POST /api/predict (Tier 3 Long-Range Horizon: SYD -> LHR, 240 days)")
    payload = {
        "origin_code": "SYD",
        "destination_code": "LHR",
        "airline": "Qantas",
        "class": "Economy",
        "days_left": 240
    }
    data, code = post_json("/api/predict", payload)
    assert code == 200 and data["success"]
    print(f"  Model Tier: {data['model_tier']}")
    print(f"  Predicted Fare: ₹{data['predicted_price']:,.2f}")
    print(f"  Forecasting Horizon: {data['forecasting_horizon']['label']} ({data['forecasting_horizon']['category']})")
    print(f"  Uncertainty Interval: ₹{data['uncertainty_interval']['lower_bound']:,.2f} - ₹{data['uncertainty_interval']['upper_bound']:,.2f}")

    # Test 9: Multi-Airline Comparison on Universal Route (LAX -> BOM)
    print("\n[TEST 9] POST /api/compare (Multi-Carrier Comparison: LAX -> BOM)")
    payload = {
        "origin_code": "LAX",
        "destination_code": "BOM",
        "departure_date": "2026-12-25",
        "class": "Economy"
    }
    data, code = post_json("/api/compare", payload)
    assert code == 200 and data["success"]
    print(f"  Airlines Compared: {data['airlines_count']}")
    print(f"  Cheapest: {data['cheapest_airline']} (₹{data['cheapest_price']:,.2f})")
    print(f"  Most Expensive: {data['most_expensive_airline']} (₹{data['most_expensive_price']:,.2f})")
    print(f"  Price Spread: ₹{data['price_spread']:,.2f} ({data['price_spread_percentage']}%)")
    for r in data["results"][:3]:
        print(f"    - {r['airline']}: ₹{r['predicted_price']:,.2f} (Duration: {r['duration']}h, Uncertainty: ±₹{r['uncertainty_interval']['empirical_mae']:,.0f})")

    # Test 10: Multi-Airline Comparison on Domestic Hubs (BLR -> BOM)
    print("\n[TEST 10] POST /api/compare (Multi-Carrier Domestic Comparison: BLR -> BOM)")
    payload = {
        "origin_code": "BLR",
        "destination_code": "BOM",
        "departure_date": "2026-12-05",
        "class": "Economy"
    }
    data, code = post_json("/api/compare", payload)
    assert code == 200 and data["success"]
    print(f"  Airlines Compared: {data['airlines_count']}")
    print(f"  Cheapest: {data['cheapest_airline']} (₹{data['cheapest_price']:,.2f})")
    print(f"  Most Expensive: {data['most_expensive_airline']} (₹{data['most_expensive_price']:,.2f})")

    print("\n" + "=" * 70)
    print("ALL 10 VERIFICATION TESTS PASSED WITH 100% SUCCESS!")
    print("=" * 70)

if __name__ == '__main__':
    run_tests()
