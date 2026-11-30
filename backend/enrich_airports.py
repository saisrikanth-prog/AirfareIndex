import sys
import os
import re

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from airports_data import AIRPORT_COORDS

file_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'frontend', 'src', 'data', 'airports.js')

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

def replacer(match):
    full_block = match.group(0)
    code_match = re.search(r"code:\s*'([A-Z0-9]{3})'", full_block)
    if code_match:
        code = code_match.group(1)
        if code in AIRPORT_COORDS and 'lat:' not in full_block:
            lat, lng = AIRPORT_COORDS[code]
            trimmed = full_block.rstrip(' \n\t}')
            return f"{trimmed},\n    lat: {lat},\n    lng: {lng}\n  }}"
    return full_block

new_content = re.sub(r'\{\s*code:[^}]+?\}', replacer, content, flags=re.DOTALL)

if 'calculateDistance' not in new_content:
    distance_func = """

/**
 * Calculates Great-Circle distance in km, nautical miles, and statute miles between two airports
 */
export function calculateDistance(origin, destination) {
  if (!origin || !destination || origin.lat == null || destination.lat == null) {
    return { km: 0, nm: 0, miles: 0 };
  }
  const R = 6371; // km
  const dLat = ((destination.lat - origin.lat) * Math.PI) / 180;
  const dLon = ((destination.lng - origin.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((origin.lat * Math.PI) / 180) *
      Math.cos((destination.lat * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const km = Math.round(R * c);
  const nm = Math.round(km * 0.539957);
  const miles = Math.round(km * 0.621371);
  return { km, nm, miles };
}
"""
    new_content += distance_func

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(new_content)

print("Successfully enriched airports.js with coordinates and calculateDistance.")
