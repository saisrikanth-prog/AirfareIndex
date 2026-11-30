import urllib.request
import json

def post(url, payload):
    data = json.dumps(payload).encode('utf-8')
    req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})
    try:
        resp = urllib.request.urlopen(req)
        return json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        return json.loads(e.read().decode())

def get(url):
    req = urllib.request.Request(url)
    resp = urllib.request.urlopen(req)
    return json.loads(resp.read().decode())

print('=== 1. Health Status ===')
h = get('http://127.0.0.1:5000/api/health')
print('Domestic Model Loaded:', h['domestic_model_loaded'])
print('Global Model Loaded:', h['global_model_loaded'])
print('Global Model Name:', h['models']['global']['model_name'])
print('Global Model R2:', h['models']['global']['r2_percentage'])

routes = [
    ('London -> Mumbai', {'origin_airport': {'code': 'LHR', 'city': 'London'}, 'destination_airport': {'code': 'BOM', 'city': 'Mumbai'}, 'airline': 'British Airways', 'class': 'Economy', 'departure_date': '2026-12-15', 'duration': 9.25}),
    ('Dubai -> Singapore', {'origin_airport': {'code': 'DXB', 'city': 'Dubai'}, 'destination_airport': {'code': 'SIN', 'city': 'Singapore'}, 'airline': 'Emirates', 'class': 'Economy', 'departure_date': '2026-12-05', 'duration': 7.5}),
    ('New York -> London', {'origin_airport': {'code': 'JFK', 'city': 'New York'}, 'destination_airport': {'code': 'LHR', 'city': 'London'}, 'airline': 'Virgin Atlantic', 'class': 'Economy', 'departure_date': '2026-12-20', 'duration': 7.25}),
    ('Delhi -> Mumbai', {'origin_airport': {'code': 'DEL', 'city': 'Delhi'}, 'destination_airport': {'code': 'BOM', 'city': 'Mumbai'}, 'airline': 'Vistara', 'class': 'Economy', 'departure_date': '2026-11-28', 'duration': 2.25}),
    ('Bogota -> Santiago (Unsupported)', {'origin_airport': {'code': 'BOG', 'city': 'Bogota'}, 'destination_airport': {'code': 'SCL', 'city': 'Santiago'}, 'airline': 'Air India', 'class': 'Economy', 'departure_date': '2026-12-01', 'duration': 6.0})
]

print('\n=== 2. Route Verification ===')
for name, payload in routes:
    res = post('http://127.0.0.1:5000/api/predict', payload)
    if res.get('success'):
        price = res['predicted_price']
        currency = res['currency']
        model = res.get('model_used')
        m_type = res.get('model_type')
        print(f"[SUCCESS] {name}: INR {price:,.2f} {currency} | Model: {model} ({m_type})")
    else:
        err = res.get('error', 'Unknown error')
        print(f"[OUT-OF-DOMAIN SAFEGUARD] {name}: {err[:110]}...")
