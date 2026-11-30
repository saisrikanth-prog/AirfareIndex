import json
from prediction_engine import prediction_engine

print("="*60)
print("TEST 1: DEL -> BOM (Tier 1 Domestic Hub Engine)")
r1, s1 = prediction_engine.predict_flight({
    'origin_code': 'DEL',
    'destination_code': 'BOM',
    'airline': 'Air India',
    'days_left': 14,
    'class': 'Economy'
})
print(f"Status: {s1}")
print(f"Model: {r1['model_tier']}")
print(f"Price: ₹{r1['predicted_price']:,.2f}")
print(f"Uncertainty: ₹{r1['uncertainty_interval']['lower_bound']:,.2f} - ₹{r1['uncertainty_interval']['upper_bound']:,.2f}")

print("\n" + "="*60)
print("TEST 2: JFK -> LHR (Tier 2 Global Trunk Corridor Engine)")
r2, s2 = prediction_engine.predict_flight({
    'origin_code': 'JFK',
    'destination_code': 'LHR',
    'airline': 'British Airways',
    'days_left': 30,
    'class': 'Economy'
})
print(f"Status: {s2}")
print(f"Model: {r2['model_tier']}")
print(f"Price: ₹{r2['predicted_price']:,.2f}")
print(f"Uncertainty: ₹{r2['uncertainty_interval']['lower_bound']:,.2f} - ₹{r2['uncertainty_interval']['upper_bound']:,.2f}")

print("\n" + "="*60)
print("TEST 3: LAX -> HYD (Tier 3 Universal Spatial Generalization Engine)")
r3, s3 = prediction_engine.predict_flight({
    'origin_code': 'LAX',
    'destination_code': 'HYD',
    'airline': 'Emirates',
    'days_left': 45,
    'class': 'Economy'
})
print(f"Status: {s3}")
print(f"Model: {r3['model_tier']}")
print(f"Price: ₹{r3['predicted_price']:,.2f}")
print(f"Route Type: {r3['spatial_profile']['route_type']}")
print(f"Distance: {r3['spatial_profile']['distance_km']} km ({r3['spatial_profile']['distance_nm']} NM)")
print(f"Estimated Duration: {r3['spatial_profile']['estimated_duration']} hrs")
print(f"Uncertainty: ₹{r3['uncertainty_interval']['lower_bound']:,.2f} - ₹{r3['uncertainty_interval']['upper_bound']:,.2f}")

print("\n" + "="*60)
print("TEST 4: SYD -> LHR (Tier 3 Long-Range Horizon 240 days)")
r4, s4 = prediction_engine.predict_flight({
    'origin_code': 'SYD',
    'destination_code': 'LHR',
    'airline': 'Qantas',
    'days_left': 240,
    'class': 'Economy'
})
print(f"Status: {s4}")
print(f"Model: {r4['model_tier']}")
print(f"Price: ₹{r4['predicted_price']:,.2f}")
print(f"Horizon: {r4['forecasting_horizon']['label']} ({r4['forecasting_horizon']['category']})")
print(f"Reliability: {r4['reliability_classification']['tier']}")
print(f"Uncertainty: ₹{r4['uncertainty_interval']['lower_bound']:,.2f} - ₹{r4['uncertainty_interval']['upper_bound']:,.2f}")
