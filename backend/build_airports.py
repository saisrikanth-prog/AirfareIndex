"""
AirfareIndex 3.0 - Comprehensive Worldwide Airport Database Generator
Generates:
1. backend/airports_data.py (Python dictionary & spatial utilities)
2. frontend/src/data/airports.js (ES Module for React UI)
"""

import json
import math

AIRPORTS = [
    # --- India ---
    {"code": "DEL", "icao": "VIDP", "name": "Indira Gandhi International Airport", "city": "Delhi", "country": "India", "flag": "🇮🇳", "region": "Asia", "lat": 28.5562, "lng": 77.1000, "timezone": "Asia/Kolkata", "modelCity": "Delhi"},
    {"code": "BOM", "icao": "VABB", "name": "Chhatrapati Shivaji Maharaj International Airport", "city": "Mumbai", "country": "India", "flag": "🇮🇳", "region": "Asia", "lat": 19.0896, "lng": 72.8656, "timezone": "Asia/Kolkata", "modelCity": "Mumbai"},
    {"code": "BLR", "icao": "VOBL", "name": "Kempegowda International Airport", "city": "Bangalore", "country": "India", "flag": "🇮🇳", "region": "Asia", "lat": 13.1986, "lng": 77.7066, "timezone": "Asia/Kolkata", "modelCity": "Bangalore"},
    {"code": "HYD", "icao": "VOHS", "name": "Rajiv Gandhi International Airport", "city": "Hyderabad", "country": "India", "flag": "🇮🇳", "region": "Asia", "lat": 17.2403, "lng": 78.4294, "timezone": "Asia/Kolkata", "modelCity": "Hyderabad"},
    {"code": "CCU", "icao": "VECC", "name": "Netaji Subhash Chandra Bose International Airport", "city": "Kolkata", "country": "India", "flag": "🇮🇳", "region": "Asia", "lat": 22.6547, "lng": 88.4467, "timezone": "Asia/Kolkata", "modelCity": "Kolkata"},
    {"code": "MAA", "icao": "VOMM", "name": "Chennai International Airport", "city": "Chennai", "country": "India", "flag": "🇮🇳", "region": "Asia", "lat": 12.9941, "lng": 80.1709, "timezone": "Asia/Kolkata", "modelCity": "Chennai"},
    {"code": "GOI", "icao": "VAGO", "name": "Dabolim International Airport", "city": "Goa", "country": "India", "flag": "🇮🇳", "region": "Asia", "lat": 15.3808, "lng": 73.8314, "timezone": "Asia/Kolkata", "modelCity": None},
    {"code": "COK", "icao": "VOCI", "name": "Cochin International Airport", "city": "Kochi", "country": "India", "flag": "🇮🇳", "region": "Asia", "lat": 10.1556, "lng": 76.3908, "timezone": "Asia/Kolkata", "modelCity": None},
    {"code": "AMD", "icao": "VAAH", "name": "Sardar Vallabhbhai Patel International Airport", "city": "Ahmedabad", "country": "India", "flag": "🇮🇳", "region": "Asia", "lat": 23.0772, "lng": 72.6347, "timezone": "Asia/Kolkata", "modelCity": None},
    {"code": "PNQ", "icao": "VAPO", "name": "Pune Airport", "city": "Pune", "country": "India", "flag": "🇮🇳", "region": "Asia", "lat": 18.5821, "lng": 73.9197, "timezone": "Asia/Kolkata", "modelCity": None},
    {"code": "JAI", "icao": "VIJP", "name": "Jaipur International Airport", "city": "Jaipur", "country": "India", "flag": "🇮🇳", "region": "Asia", "lat": 26.8242, "lng": 75.8122, "timezone": "Asia/Kolkata", "modelCity": None},
    {"code": "LKO", "icao": "VILK", "name": "Chaudhary Charan Singh International Airport", "city": "Lucknow", "country": "India", "flag": "🇮🇳", "region": "Asia", "lat": 26.7606, "lng": 80.8893, "timezone": "Asia/Kolkata", "modelCity": None},

    # --- Europe ---
    {"code": "LHR", "icao": "EGLL", "name": "Heathrow Airport", "city": "London", "country": "United Kingdom", "flag": "🇬🇧", "region": "Europe", "lat": 51.4700, "lng": -0.4543, "timezone": "Europe/London", "modelCity": None},
    {"code": "LGW", "icao": "EGKK", "name": "Gatwick Airport", "city": "London", "country": "United Kingdom", "flag": "🇬🇧", "region": "Europe", "lat": 51.1537, "lng": -0.1821, "timezone": "Europe/London", "modelCity": None},
    {"code": "CDG", "icao": "LFPG", "name": "Charles de Gaulle Airport", "city": "Paris", "country": "France", "flag": "🇫🇷", "region": "Europe", "lat": 49.0097, "lng": 2.5479, "timezone": "Europe/Paris", "modelCity": None},
    {"code": "FRA", "icao": "EDDF", "name": "Frankfurt Airport", "city": "Frankfurt", "country": "Germany", "flag": "🇩🇪", "region": "Europe", "lat": 50.0379, "lng": 8.5622, "timezone": "Europe/Berlin", "modelCity": None},
    {"code": "AMS", "icao": "EHAM", "name": "Amsterdam Airport Schiphol", "city": "Amsterdam", "country": "Netherlands", "flag": "🇳🇱", "region": "Europe", "lat": 52.3105, "lng": 4.7683, "timezone": "Europe/Amsterdam", "modelCity": None},
    {"code": "MAD", "icao": "LEMD", "name": "Adolfo Suárez Madrid–Barajas Airport", "city": "Madrid", "country": "Spain", "flag": "🇪🇸", "region": "Europe", "lat": 40.4839, "lng": -3.5680, "timezone": "Europe/Madrid", "modelCity": None},
    {"code": "BCN", "icao": "LEBL", "name": "Josep Tarradellas Barcelona-El Prat Airport", "city": "Barcelona", "country": "Spain", "flag": "🇪🇸", "region": "Europe", "lat": 41.2974, "lng": 2.0833, "timezone": "Europe/Madrid", "modelCity": None},
    {"code": "FCO", "icao": "LIRF", "name": "Leonardo da Vinci–Fiumicino Airport", "city": "Rome", "country": "Italy", "flag": "🇮🇹", "region": "Europe", "lat": 41.8003, "lng": 12.2389, "timezone": "Europe/Rome", "modelCity": None},
    {"code": "ZRH", "icao": "LSZH", "name": "Zurich Airport", "city": "Zurich", "country": "Switzerland", "flag": "🇨🇭", "region": "Europe", "lat": 47.4582, "lng": 8.5555, "timezone": "Europe/Zurich", "modelCity": None},
    {"code": "MUC", "icao": "EDDM", "name": "Munich Airport", "city": "Munich", "country": "Germany", "flag": "🇩🇪", "region": "Europe", "lat": 48.3537, "lng": 11.7750, "timezone": "Europe/Berlin", "modelCity": None},
    {"code": "IST", "icao": "LTFM", "name": "Istanbul Airport", "city": "Istanbul", "country": "Turkey", "flag": "🇹🇷", "region": "Europe", "lat": 41.2753, "lng": 28.7519, "timezone": "Europe/Istanbul", "modelCity": None},
    {"code": "DUB", "icao": "EIDW", "name": "Dublin Airport", "city": "Dublin", "country": "Ireland", "flag": "🇮🇪", "region": "Europe", "lat": 53.4264, "lng": -6.2499, "timezone": "Europe/Dublin", "modelCity": None},
    {"code": "VIE", "icao": "LOWW", "name": "Vienna International Airport", "city": "Vienna", "country": "Austria", "flag": "🇦🇹", "region": "Europe", "lat": 48.1103, "lng": 16.5697, "timezone": "Europe/Vienna", "modelCity": None},

    # --- Middle East ---
    {"code": "DXB", "icao": "OMDB", "name": "Dubai International Airport", "city": "Dubai", "country": "United Arab Emirates", "flag": "🇦🇪", "region": "Middle East", "lat": 25.2532, "lng": 55.3657, "timezone": "Asia/Dubai", "modelCity": None},
    {"code": "DOH", "icao": "OTHH", "name": "Hamad International Airport", "city": "Doha", "country": "Qatar", "flag": "🇶🇦", "region": "Middle East", "lat": 25.2731, "lng": 51.6081, "timezone": "Asia/Qatar", "modelCity": None},
    {"code": "AUH", "icao": "OMAA", "name": "Zayed International Airport", "city": "Abu Dhabi", "country": "United Arab Emirates", "flag": "🇦🇪", "region": "Middle East", "lat": 24.4330, "lng": 54.6511, "timezone": "Asia/Dubai", "modelCity": None},
    {"code": "RUH", "icao": "OERK", "name": "King Khalid International Airport", "city": "Riyadh", "country": "Saudi Arabia", "flag": "🇸🇦", "region": "Middle East", "lat": 24.9576, "lng": 46.6988, "timezone": "Asia/Riyadh", "modelCity": None},
    {"code": "JED", "icao": "OEJN", "name": "King Abdulaziz International Airport", "city": "Jeddah", "country": "Saudi Arabia", "flag": "🇸🇦", "region": "Middle East", "lat": 21.6796, "lng": 39.1565, "timezone": "Asia/Riyadh", "modelCity": None},
    {"code": "TLV", "icao": "LLBG", "name": "Ben Gurion Airport", "city": "Tel Aviv", "country": "Israel", "flag": "🇮🇱", "region": "Middle East", "lat": 32.0055, "lng": 34.8854, "timezone": "Asia/Jerusalem", "modelCity": None},
    {"code": "BAH", "icao": "OBBI", "name": "Bahrain International Airport", "city": "Manama", "country": "Bahrain", "flag": "🇧🇭", "region": "Middle East", "lat": 26.2708, "lng": 50.6336, "timezone": "Asia/Bahrain", "modelCity": None},
    {"code": "MCT", "icao": "OOMS", "name": "Muscat International Airport", "city": "Muscat", "country": "Oman", "flag": "🇴🇲", "region": "Middle East", "lat": 23.5933, "lng": 58.2844, "timezone": "Asia/Muscat", "modelCity": None},

    # --- North America ---
    {"code": "JFK", "icao": "KJFK", "name": "John F. Kennedy International Airport", "city": "New York", "country": "United States", "flag": "🇺🇸", "region": "North America", "lat": 40.6413, "lng": -73.7781, "timezone": "America/New_York", "modelCity": None},
    {"code": "EWR", "icao": "KEWR", "name": "Newark Liberty International Airport", "city": "New York", "country": "United States", "flag": "🇺🇸", "region": "North America", "lat": 40.6895, "lng": -74.1745, "timezone": "America/New_York", "modelCity": None},
    {"code": "LAX", "icao": "KLAX", "name": "Los Angeles International Airport", "city": "Los Angeles", "country": "United States", "flag": "🇺🇸", "region": "North America", "lat": 33.9416, "lng": -118.4085, "timezone": "America/Los_Angeles", "modelCity": None},
    {"code": "ORD", "icao": "KORD", "name": "O'Hare International Airport", "city": "Chicago", "country": "United States", "flag": "🇺🇸", "region": "North America", "lat": 41.9742, "lng": -87.9073, "timezone": "America/Chicago", "modelCity": None},
    {"code": "SFO", "icao": "KSFO", "name": "San Francisco International Airport", "city": "San Francisco", "country": "United States", "flag": "🇺🇸", "region": "North America", "lat": 37.6213, "lng": -122.3790, "timezone": "America/Los_Angeles", "modelCity": None},
    {"code": "ATL", "icao": "KATL", "name": "Hartsfield-Jackson Atlanta International Airport", "city": "Atlanta", "country": "United States", "flag": "🇺🇸", "region": "North America", "lat": 33.6407, "lng": -84.4277, "timezone": "America/New_York", "modelCity": None},
    {"code": "DFW", "icao": "KDFW", "name": "Dallas/Fort Worth International Airport", "city": "Dallas", "country": "United States", "flag": "🇺🇸", "region": "North America", "lat": 32.8998, "lng": -97.0403, "timezone": "America/Chicago", "modelCity": None},
    {"code": "MIA", "icao": "KMIA", "name": "Miami International Airport", "city": "Miami", "country": "United States", "flag": "🇺🇸", "region": "North America", "lat": 25.7959, "lng": -80.2870, "timezone": "America/New_York", "modelCity": None},
    {"code": "SEA", "icao": "KSEA", "name": "Seattle-Tacoma International Airport", "city": "Seattle", "country": "United States", "flag": "🇺🇸", "region": "North America", "lat": 47.4502, "lng": -122.3088, "timezone": "America/Los_Angeles", "modelCity": None},
    {"code": "YYZ", "icao": "CYYZ", "name": "Toronto Pearson International Airport", "city": "Toronto", "country": "Canada", "flag": "🇨🇦", "region": "North America", "lat": 43.6777, "lng": -79.6248, "timezone": "America/Toronto", "modelCity": None},
    {"code": "YVR", "icao": "CYVR", "name": "Vancouver International Airport", "city": "Vancouver", "country": "Canada", "flag": "🇨🇦", "region": "North America", "lat": 49.1967, "lng": -123.1815, "timezone": "America/Vancouver", "modelCity": None},
    {"code": "YUL", "icao": "CYUL", "name": "Montréal-Pierre Elliott Trudeau International Airport", "city": "Montreal", "country": "Canada", "flag": "🇨🇦", "region": "North America", "lat": 45.4657, "lng": -73.7455, "timezone": "America/Montreal", "modelCity": None},
    {"code": "MEX", "icao": "MMMX", "name": "Mexico City International Airport", "city": "Mexico City", "country": "Mexico", "flag": "🇲🇽", "region": "North America", "lat": 19.4361, "lng": -99.0719, "timezone": "America/Mexico_City", "modelCity": None},

    # --- Asia-Pacific & Oceania ---
    {"code": "SIN", "icao": "WSSS", "name": "Singapore Changi Airport", "city": "Singapore", "country": "Singapore", "flag": "🇸🇬", "region": "Asia", "lat": 1.3644, "lng": 103.9915, "timezone": "Asia/Singapore", "modelCity": None},
    {"code": "HND", "icao": "RJTT", "name": "Tokyo Haneda Airport", "city": "Tokyo", "country": "Japan", "flag": "🇯🇵", "region": "Asia", "lat": 35.5494, "lng": 139.7798, "timezone": "Asia/Tokyo", "modelCity": None},
    {"code": "NRT", "icao": "RJAA", "name": "Narita International Airport", "city": "Tokyo", "country": "Japan", "flag": "🇯🇵", "region": "Asia", "lat": 35.7720, "lng": 140.3929, "timezone": "Asia/Tokyo", "modelCity": None},
    {"code": "HKG", "icao": "VHHH", "name": "Hong Kong International Airport", "city": "Hong Kong", "country": "Hong Kong", "flag": "🇭🇰", "region": "Asia", "lat": 22.3080, "lng": 113.9185, "timezone": "Asia/Hong_Kong", "modelCity": None},
    {"code": "BKK", "icao": "VTBS", "name": "Suvarnabhumi Airport", "city": "Bangkok", "country": "Thailand", "flag": "🇹🇭", "region": "Asia", "lat": 13.6900, "lng": 100.7501, "timezone": "Asia/Bangkok", "modelCity": None},
    {"code": "ICN", "icao": "RKSI", "name": "Incheon International Airport", "city": "Seoul", "country": "South Korea", "flag": "🇰🇷", "region": "Asia", "lat": 37.4602, "lng": 126.4407, "timezone": "Asia/Seoul", "modelCity": None},
    {"code": "KUL", "icao": "WMKK", "name": "Kuala Lumpur International Airport", "city": "Kuala Lumpur", "country": "Malaysia", "flag": "🇲🇾", "region": "Asia", "lat": 2.7456, "lng": 101.7072, "timezone": "Asia/Kuala_Lumpur", "modelCity": None},
    {"code": "TPE", "icao": "RCTP", "name": "Taiwan Taoyuan International Airport", "city": "Taipei", "country": "Taiwan", "flag": "🇹🇼", "region": "Asia", "lat": 25.0797, "lng": 121.2342, "timezone": "Asia/Taipei", "modelCity": None},
    {"code": "PEK", "icao": "ZBAA", "name": "Beijing Capital International Airport", "city": "Beijing", "country": "China", "flag": "🇨🇳", "region": "Asia", "lat": 40.0799, "lng": 116.6031, "timezone": "Asia/Shanghai", "modelCity": None},
    {"code": "PVG", "icao": "ZSPD", "name": "Shanghai Pudong International Airport", "city": "Shanghai", "country": "China", "flag": "🇨🇳", "region": "Asia", "lat": 31.1443, "lng": 121.8083, "timezone": "Asia/Shanghai", "modelCity": None},
    {"code": "CGK", "icao": "WIII", "name": "Soekarno–Hatta International Airport", "city": "Jakarta", "country": "Indonesia", "flag": "🇮🇩", "region": "Asia", "lat": -6.1275, "lng": 106.6537, "timezone": "Asia/Jakarta", "modelCity": None},
    {"code": "MNL", "icao": "RPLL", "name": "Ninoy Aquino International Airport", "city": "Manila", "country": "Philippines", "flag": "🇵🇭", "region": "Asia", "lat": 14.5086, "lng": 121.0194, "timezone": "Asia/Manila", "modelCity": None},
    {"code": "SYD", "icao": "YSSY", "name": "Sydney Kingsford Smith Airport", "city": "Sydney", "country": "Australia", "flag": "🇦🇺", "region": "Oceania", "lat": -33.9399, "lng": 151.1753, "timezone": "Australia/Sydney", "modelCity": None},
    {"code": "MEL", "icao": "YMML", "name": "Melbourne Airport", "city": "Melbourne", "country": "Australia", "flag": "🇦🇺", "region": "Oceania", "lat": -37.6690, "lng": 144.8410, "timezone": "Australia/Melbourne", "modelCity": None},
    {"code": "BNE", "icao": "YBBN", "name": "Brisbane Airport", "city": "Brisbane", "country": "Australia", "flag": "🇦🇺", "region": "Oceania", "lat": -27.3942, "lng": 153.1218, "timezone": "Australia/Brisbane", "modelCity": None},
    {"code": "AKL", "icao": "NZAA", "name": "Auckland Airport", "city": "Auckland", "country": "New Zealand", "flag": "🇳🇿", "region": "Oceania", "lat": -37.0082, "lng": 174.7850, "timezone": "Pacific/Auckland", "modelCity": None},

    # --- Africa ---
    {"code": "CAI", "icao": "HECA", "name": "Cairo International Airport", "city": "Cairo", "country": "Egypt", "flag": "🇪🇬", "region": "Africa", "lat": 30.1219, "lng": 31.4056, "timezone": "Africa/Cairo", "modelCity": None},
    {"code": "JNB", "icao": "FAOR", "name": "O. R. Tambo International Airport", "city": "Johannesburg", "country": "South Africa", "flag": "🇿🇦", "region": "Africa", "lat": -26.1367, "lng": 28.2411, "timezone": "Africa/Johannesburg", "modelCity": None},
    {"code": "CPT", "icao": "FACT", "name": "Cape Town International Airport", "city": "Cape Town", "country": "South Africa", "flag": "🇿🇦", "region": "Africa", "lat": -33.9715, "lng": 18.6021, "timezone": "Africa/Johannesburg", "modelCity": None},
    {"code": "NBO", "icao": "HKJK", "name": "Jomo Kenyatta International Airport", "city": "Nairobi", "country": "Kenya", "flag": "🇰🇪", "region": "Africa", "lat": -1.3192, "lng": 36.9275, "timezone": "Africa/Nairobi", "modelCity": None},
    {"code": "ADD", "icao": "HAAB", "name": "Addis Ababa Bole International Airport", "city": "Addis Ababa", "country": "Ethiopia", "flag": "🇪🇹", "region": "Africa", "lat": 8.9779, "lng": 38.7993, "timezone": "Africa/Addis_Ababa", "modelCity": None},

    # --- South America ---
    {"code": "GRU", "icao": "SBGR", "name": "São Paulo/Guarulhos International Airport", "city": "São Paulo", "country": "Brazil", "flag": "🇧🇷", "region": "South America", "lat": -23.4356, "lng": -46.4731, "timezone": "America/Sao_Paulo", "modelCity": None},
    {"code": "EZE", "icao": "SAEZ", "name": "Ministro Pistarini International Airport", "city": "Buenos Aires", "country": "Argentina", "flag": "🇦🇷", "region": "South America", "lat": -34.8222, "lng": -58.5358, "timezone": "America/Argentina/Buenos_Aires", "modelCity": None},
    {"code": "BOG", "icao": "SKBO", "name": "El Dorado International Airport", "city": "Bogotá", "country": "Colombia", "flag": "🇨🇴", "region": "South America", "lat": 4.7016, "lng": -74.1469, "timezone": "America/Bogota", "modelCity": None},
    {"code": "SCL", "icao": "SCEL", "name": "Arturo Merino Benítez International Airport", "city": "Santiago", "country": "Chile", "flag": "🇨🇱", "region": "South America", "lat": -33.3930, "lng": -70.7858, "timezone": "America/Santiago", "modelCity": None}
]

def generate():
    # 1. Generate backend/airports_data.py
    # Load dictionary via json.loads in the file so null -> None naturally
    json_str = json.dumps({a['code']: a for a in AIRPORTS}, ensure_ascii=False)
    backend_code = [
        '"""',
        'AirfareIndex 3.0 Worldwide Airport Database and Spatial Utilities.',
        'Supports all 71 primary global airports with ICAO, IATA, Timezones, and coordinates.',
        '"""',
        '',
        'import math',
        'import json',
        '',
        f'_RAW_JSON = {repr(json_str)}',
        'AIRPORTS_DATABASE = json.loads(_RAW_JSON)',
        '',
        'AIRPORT_COORDS = {k: (v["lat"], v["lng"]) for k, v in AIRPORTS_DATABASE.items()}',
        '',
        'def get_airport(identifier):',
        '    """Lookup airport by IATA code, ICAO code, or city name."""',
        '    if not identifier:',
        '        return None',
        '    identifier_clean = str(identifier).strip().upper()',
        '    if identifier_clean in AIRPORTS_DATABASE:',
        '        return AIRPORTS_DATABASE[identifier_clean]',
        '    # Fallback search by city or icao',
        '    for code, info in AIRPORTS_DATABASE.items():',
        '        if info.get("icao", "").upper() == identifier_clean or info["city"].upper() == identifier_clean:',
        '            return info',
        '    return None',
        '',
        'def haversine_distance(lat1, lon1, lat2, lon2):',
        '    """Calculates geodesic distance in kilometers between two lat/lon points."""',
        '    R = 6371.0 # Earth radius in km',
        '    dlat = math.radians(lat2 - lat1)',
        '    dlon = math.radians(lon2 - lon1)',
        '    a = math.sin(dlat / 2.0)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2.0)**2',
        '    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))',
        '    km = R * c',
        '    nm = km * 0.539957',
        '    miles = km * 0.621371',
        '    return {',
        '        "km": round(km, 1),',
        '        "nm": round(nm, 1),',
        '        "miles": round(miles, 1)',
        '    }',
        '',
        'def calculate_route_spatial_profile(orig_code, dest_code):',
        '    """Calculates full spatial, regional, and duration profile for any airport pair."""',
        '    orig = get_airport(orig_code)',
        '    dest = get_airport(dest_code)',
        '    if not orig or not dest:',
        '        return None',
        '    dist_info = haversine_distance(orig["lat"], orig["lng"], dest["lat"], dest["lng"])',
        '    km = dist_info["km"]',
        '    is_domestic = 1 if orig["country"] == dest["country"] else 0',
        '    # Region pair',
        '    r1, r2 = sorted([orig["region"], dest["region"]])',
        '    region_pair = f"{r1}_{r2}" if r1 != r2 else f"Domestic_{r1}"',
        '    # Route type',
        '    if is_domestic:',
        '        route_type = "Domestic"',
        '    elif orig["region"] == dest["region"]:',
        '        route_type = "Regional"',
        '    else:',
        '        route_type = "Intercontinental"',
        '    # Base flight duration estimation (avg 820 km/h cruise + 0.5h taxi/ascent/descent)',
        '    base_duration = round(max(0.75, (km / 820.0) + 0.5), 2)',
        '    return {',
        '        "orig_airport": orig,',
        '        "dest_airport": dest,',
        '        "distance_km": km,',
        '        "distance_nm": dist_info["nm"],',
        '        "distance_miles": dist_info["miles"],',
        '        "is_domestic": is_domestic,',
        '        "route_type": route_type,',
        '        "origin_region": orig["region"],',
        '        "dest_region": dest["region"],',
        '        "region_pair": region_pair,',
        '        "estimated_duration": base_duration',
        '    }',
        ''
    ]
    with open(r'C:\Users\padal\.gemini\antigravity\scratch\airfareindex\backend\airports_data.py', 'w', encoding='utf-8') as f:
        f.write('\n'.join(backend_code))
    print("Wrote backend/airports_data.py successfully.")

    # 2. Generate frontend/src/data/airports.js
    frontend_airports = []
    for a in AIRPORTS:
        item = {
            "code": a["code"],
            "icao": a["icao"],
            "name": a["name"],
            "city": a["city"],
            "country": a["country"],
            "flag": a["flag"],
            "region": a["region"],
            "lat": a["lat"],
            "lng": a["lng"],
            "timezone": a["timezone"],
            "isModelSupported": True
        }
        if a["modelCity"]:
            item["modelCity"] = a["modelCity"]
        frontend_airports.append(item)

    frontend_code = [
        '/**',
        ' * AirfareIndex 3.0 Worldwide Airport Database',
        ' * Curated dataset of major international and domestic hubs with full',
        ' * IATA, ICAO, geographic coordinates, timezones, and regional metadata.',
        ' */',
        '',
        'export const AIRPORTS = ' + json.dumps(frontend_airports, indent=2, ensure_ascii=False) + ';',
        '',
        'export const DEFAULT_ORIGIN = AIRPORTS[0]; // DEL',
        'export const DEFAULT_DESTINATION = AIRPORTS[1]; // BOM',
        '',
        'export const AIRPORT_MAP = new Map(AIRPORTS.map(a => [a.code, a]));',
        '',
        'export function getAirport(code) {',
        '  if (!code) return null;',
        '  return AIRPORT_MAP.get(String(code).toUpperCase()) || null;',
        '}',
        '',
        'export function searchAirports(query = "", excludeCode = null, limit = 10) {',
        '  const q = String(query).toLowerCase().trim();',
        '  const filtered = AIRPORTS.filter(airport => {',
        '    if (excludeCode && airport.code === excludeCode) return false;',
        '    if (!q) return true;',
        '    return (',
        '      airport.code.toLowerCase().includes(q) ||',
        '      (airport.icao && airport.icao.toLowerCase().includes(q)) ||',
        '      airport.city.toLowerCase().includes(q) ||',
        '      airport.country.toLowerCase().includes(q) ||',
        '      airport.name.toLowerCase().includes(q) ||',
        '      airport.region.toLowerCase().includes(q)',
        '    );',
        '  });',
        '  return limit ? filtered.slice(0, limit) : filtered;',
        '}',
        '',
        'export function haversineDistance(lat1, lon1, lat2, lon2) {',
        '  const R = 6371.0;',
        '  const dlat = ((lat2 - lat1) * Math.PI) / 180.0;',
        '  const dlon = ((lon2 - lon1) * Math.PI) / 180.0;',
        '  const a =',
        '    Math.sin(dlat / 2.0) ** 2 +',
        '    Math.cos((lat1 * Math.PI) / 180.0) *',
        '    Math.cos((lat2 * Math.PI) / 180.0) *',
        '    Math.sin(dlon / 2.0) ** 2;',
        '  const c = 2.0 * Math.atan2(Math.sqrt(a), Math.sqrt(1.0 - a));',
        '  const km = R * c;',
        '  return {',
        '    km: Math.round(km),',
        '    nm: Math.round(km * 0.539957),',
        '    miles: Math.round(km * 0.621371)',
        '  };',
        '}',
        '',
        'export function estimateFlightDuration(distanceKm) {',
        '  if (!distanceKm || distanceKm <= 0) return 2.0;',
        '  // Standard airline block time: (Distance / 820 km/h cruise) + 0.5h taxi/ascent/descent',
        '  const duration = (distanceKm / 820.0) + 0.5;',
        '  return Math.max(0.75, Math.round(duration * 10) / 10);',
        '}',
        ''
    ]
    with open(r'C:\Users\padal\.gemini\antigravity\scratch\airfareindex\frontend\src\data\airports.js', 'w', encoding='utf-8') as f:
        f.write('\n'.join(frontend_code))
    print("Wrote frontend/src/data/airports.js successfully.")

if __name__ == '__main__':
    generate()
