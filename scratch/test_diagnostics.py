import urllib.request
import urllib.error
import ssl
import sys

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept-Encoding': 'identity'
}

test_urls = [
    ("Goibibo", "https://www.goibibo.com/"),
    ("MakeMyTrip Link", "https://www.makemytrip.com/flight/search?itinerary=DEL-BOM-15/12/2026&tripType=O&paxType=A-1_C-0_I-0&intl=false&cabinClass=E"),
    ("Yatra", "https://www.yatra.com/"),
    ("IndiGo", "https://www.goindigo.in/"),
    ("Air India", "https://www.airindia.com/"),
    ("Qatar Airways", "https://www.qatarairways.com/en-in/homepage.html"),
    ("Emirates", "https://www.emirates.com/in/english/book/"),
    ("Etihad Airways", "https://www.etihad.com/en-in/book"),
    ("Turkish Airlines", "https://www.turkishairlines.com/"),
    ("ANA", "https://www.ana.co.jp/en/in/"),
    ("Air France", "https://www.airfrance.in/"),
    ("United Airlines", "https://www.united.com/"),
    ("KLM", "https://www.klm.co.in/"),
    ("Air Canada Flights", "https://www.aircanada.com/en-ca/flights"),
    ("Alternative Airlines", "https://www.alternativeairlines.com/")
]

for name, u in test_urls:
    try:
        req = urllib.request.Request(u, headers=HEADERS, method='GET')
        with urllib.request.urlopen(req, context=ctx, timeout=10) as resp:
            print(f"[OK] {name} -> {resp.status}")
    except urllib.error.HTTPError as e:
        print(f"[HTTP] {name} -> {e.code} ({e.reason})")
    except Exception as e:
        print(f"[ERR] {name} -> {type(e).__name__}: {e}")
