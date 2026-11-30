import json

with open(r'C:\Users\padal\.gemini\antigravity\brain\b6bb160d-7657-4cfa-9b83-75ba0ab0d5a6\scratch\booking_test_report.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for p in data['platforms']:
    name = p['name']
    web = p['website']
    link = p['search_link']
    route_pf = p['prefill_route']
    date_pf = p['prefill_date']
    status = p['status']
    print(f"| {name} | [{web}]({web}) | [Search Engine Portal]({link}) | {route_pf} | {date_pf} | {status} |")
