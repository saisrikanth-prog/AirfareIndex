"""
AirfareIndex 3.0 — Live Airfare API Bridge (Optional External Module)
Integrates authorized airline pricing or flight search APIs (e.g., Amadeus Travel Innovation API / AviationStack).
Maintains strict separation between historical ML predictions and real-time live airline quotes.
Uses Python standard library (urllib.request) to ensure zero dependency overhead.
Zero web scraping. Zero fabricated or simulated prices.
"""

import os
import json
import logging
import datetime
import urllib.request
import urllib.parse
import urllib.error

logger = logging.getLogger(__name__)

AMADEUS_CLIENT_ID = os.environ.get("AMADEUS_CLIENT_ID", "")
AMADEUS_CLIENT_SECRET = os.environ.get("AMADEUS_CLIENT_SECRET", "")
AMADEUS_AUTH_URL = "https://test.api.amadeus.com/v1/security/oauth2/token"
AMADEUS_OFFERS_URL = "https://test.api.amadeus.com/v2/shopping/flight-offers"

# Fixed INR exchange rates for reference live currency normalization
FX_TO_INR = {
    "USD": 86.5,
    "EUR": 92.0,
    "GBP": 108.0,
    "AED": 23.5,
    "SGD": 64.0,
    "INR": 1.0
}

class LiveAirfareService:
    def __init__(self):
        self.access_token = None
        self.token_expiry = None

    def is_configured(self):
        """Returns True if authorized live airline API credentials are provided."""
        return bool(AMADEUS_CLIENT_ID and AMADEUS_CLIENT_SECRET)

    def get_status(self):
        """Reports the operational status of the live airfare integration module."""
        configured = self.is_configured()
        return {
            "module": "Live Airfare API Bridge",
            "provider": "Amadeus for Developers (Authorized GDS API)" if configured else "None (Unconfigured)",
            "status": "Active" if configured else "Inactive",
            "mode": "Live Airline Query" if configured else "Historical ML Prediction Only",
            "message": (
                "Live flight search is active. Real-time airline inventory can be retrieved."
                if configured else
                "No live airline API credentials detected (AMADEUS_CLIENT_ID unset). System operates exclusively using historical supervised ML prediction models with zero synthetic pricing."
            ),
            "disclaimer": "AirfareIndex adheres to ethical aviation data standards: no unauthorized web scraping, no simulated live fares."
        }

    def _authenticate(self):
        """Retrieves an OAuth 2.0 access token from the authorized airline API provider."""
        if not self.is_configured():
            return None

        now = datetime.datetime.now()
        if self.access_token and self.token_expiry and now < self.token_expiry:
            return self.access_token

        try:
            payload = urllib.parse.urlencode({
                "grant_type": "client_credentials",
                "client_id": AMADEUS_CLIENT_ID,
                "client_secret": AMADEUS_CLIENT_SECRET
            }).encode('utf-8')

            req = urllib.request.Request(
                AMADEUS_AUTH_URL,
                data=payload,
                headers={"Content-Type": "application/x-www-form-urlencoded"}
            )
            with urllib.request.urlopen(req, timeout=10) as response:
                if response.status == 200:
                    data = json.loads(response.read().decode('utf-8'))
                    self.access_token = data.get("access_token")
                    expires_in = data.get("expires_in", 1799)
                    self.token_expiry = now + datetime.timedelta(seconds=expires_in - 60)
                    return self.access_token
        except Exception as e:
            logger.error(f"Error authenticating with Live Airfare API: {e}")
            return None

    def search_live_offers(self, origin_code, dest_code, departure_date, travel_class="ECONOMY", adults=1):
        """
        Queries authorized airline GDS endpoint for real-time live flight offers.
        Does NOT fabricate or simulate prices if API is unavailable or returns no results.
        """
        if not self.is_configured():
            return {
                "available": False,
                "status": "Inactive",
                "error": "Live airline pricing API is not configured. Set AMADEUS_CLIENT_ID and AMADEUS_CLIENT_SECRET environment variables.",
                "offers": []
            }

        token = self._authenticate()
        if not token:
            return {
                "available": False,
                "status": "Authentication Failed",
                "error": "Failed to authenticate with live airline API.",
                "offers": []
            }

        cabin_map = {
            "Economy": "ECONOMY",
            "Premium Economy": "PREMIUM_ECONOMY",
            "Business": "BUSINESS",
            "First": "FIRST"
        }
        api_cabin = cabin_map.get(travel_class, "ECONOMY")

        params = urllib.parse.urlencode({
            "originLocationCode": origin_code.upper(),
            "destinationLocationCode": dest_code.upper(),
            "departureDate": departure_date,
            "adults": adults,
            "travelClass": api_cabin,
            "currencyCode": "INR",
            "max": 5
        })

        url = f"{AMADEUS_OFFERS_URL}?{params}"
        req = urllib.request.Request(url, headers={"Authorization": f"Bearer {token}"})

        try:
            with urllib.request.urlopen(req, timeout=12) as response:
                if response.status == 200:
                    data = json.loads(response.read().decode('utf-8'))
                    offers = []
                    for item in data.get("data", []):
                        price_dict = item.get("price", {})
                        total_price = float(price_dict.get("total", 0.0))
                        currency = price_dict.get("currency", "INR")
                        
                        fx_rate = FX_TO_INR.get(currency, 1.0)
                        total_inr = round(total_price * fx_rate, 2)

                        validating_carriers = item.get("validatingAirlineCodes", [])
                        carrier = validating_carriers[0] if validating_carriers else "Airline"

                        itineraries = item.get("itineraries", [{}])[0]
                        duration_str = itineraries.get("duration", "")
                        segments = itineraries.get("segments", [])
                        stops = len(segments) - 1

                        offers.append({
                            "carrier_code": carrier,
                            "live_price_inr": total_inr,
                            "raw_currency": currency,
                            "raw_price": total_price,
                            "duration_iso": duration_str,
                            "stops": "zero" if stops == 0 else ("one" if stops == 1 else "two_or_more"),
                            "retrieved_at": datetime.datetime.now().isoformat()
                        })

                    return {
                        "available": True,
                        "status": "Success",
                        "offers": offers
                    }
        except urllib.error.HTTPError as e:
            return {
                "available": False,
                "status": "Error",
                "error": f"API Provider Error: HTTP {e.code}",
                "offers": []
            }
        except Exception as e:
            return {
                "available": False,
                "status": "Error",
                "error": str(e),
                "offers": []
            }

    def compare_live_vs_historical(self, origin_code, dest_code, departure_date, historical_price, travel_class="Economy"):
        """
        Compares historical ML prediction against actual retrieved live airfare.
        """
        live_result = self.search_live_offers(origin_code, dest_code, departure_date, travel_class=travel_class)
        if not live_result.get("available") or not live_result.get("offers"):
            return {
                "live_available": False,
                "status_info": self.get_status(),
                "historical_ml_price": historical_price,
                "comparison": None,
                "message": "Live API is currently inactive or returned no flights. Showing historical machine learning prediction."
            }

        best_live = min(live_result["offers"], key=lambda o: o["live_price_inr"])
        live_price = best_live["live_price_inr"]
        price_diff = round(live_price - historical_price, 2)
        diff_pct = round((price_diff / historical_price) * 100, 1)

        return {
            "live_available": True,
            "status_info": self.get_status(),
            "historical_ml_price": historical_price,
            "live_retrieved_price": live_price,
            "carrier": best_live["carrier_code"],
            "price_difference": price_diff,
            "percentage_difference": diff_pct,
            "comparison_summary": (
                f"Live airfare is ₹{abs(price_diff):,.2f} ({abs(diff_pct)}%) "
                f"{'higher' if price_diff > 0 else 'lower'} than historical ML baseline."
            ),
            "retrieved_offers": live_result["offers"]
        }

live_airfare_service = LiveAirfareService()
