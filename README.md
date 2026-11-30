# AirfareIndex — AI-Powered Airfare Price Predictor

> **Tagline:** Smarter Flight Price Predictions. Better Travel Decisions.  
> **Course:** B.Tech CSE (AI & ML) — Supervised Learning  
> **Core Model:** HistGradientBoostingRegressor Pipeline (`airfareindex_model.pkl`)

---

## 1. Project Overview

**AirfareIndex** is an aviation technology web application designed to predict flight ticket prices using supervised machine learning. Airline pricing fluctuates unpredictably based on booking lead times, carrier pricing strategies, route duration, intermediate layovers, and travel class tiers. AirfareIndex provides travelers and evaluators with an objective, data-backed estimated airfare in Indian Rupees (₹) derived from historical pricing distributions.

> **Important Academic & Scientific Integrity Notice:**  
> This application is an academic predictive prototype developed using historical flight pricing patterns. It does not connect to live airline Global Distribution Systems (GDS) or retrieve real-time ticket availability. Predictions are strictly generated within the empirical domain of the trained supervised learning model. Unsupported international corridors or distant future travel dates are gracefully handled with transparent domain limitation advisories without fabricating fake prices.

---

## 2. Upgraded Global Features

### Worldwide Airport Search (Origin & Destination)
- **Extensive Global Airport Database:** Search across premier international hubs (London LHR, New York JFK, Dubai DXB, Singapore SIN, Tokyo HND, Paris CDG, Sydney SYD, Toronto YYZ, etc.) and domestic Indian airports.
- **Multi-Attribute Autocomplete:** Real-time search by City name, Airport name, Country, or 3-letter IATA code.
- **Rich Visual Suggestions:** Displays country flag emojis, IATA code badges, and airport metadata.
- **Keyboard Navigation:** Full support for `ArrowDown`, `ArrowUp`, `Enter`, and `Escape`.
- **Automatic Exclusion & Validation:** Selecting an Origin airport automatically removes it from Destination recommendations; identical airport selection is prevented.
- **Interactive Circular Swap Button:** Exchanges Origin and Destination with a smooth 180° rotation transition.

### Advanced Departure Date Picker
- **Interactive Calendar:** Allows selecting day, month, and year.
- **Future Year Support:** Supports any future year (2026, 2027, 2028, 2029, 2030, 2035+), dynamically computed without hardcoded limits.
- **Past Date Prevention:** Dates prior to today are disabled and non-selectable.
- **Automatic Booking Lead Time:** Automatically computes `days_left = (departure_date - current_date).days` from the user's current date.
- **Visual Lead Time Indicator:** Displays calculated lead time and tags whether it falls within the empirical 1–49 day model training window.

### Machine Learning Domain Compatibility & Integrity
- **Authentic Scikit-Learn Inference:** When the selected journey connects the 6 model-trained Indian metropolitan hubs (DEL, BOM, BLR, CCU, HYD, MAA) within 1–49 days lead time, inference is run through the real `airfareindex_model.pkl` pipeline.
- **Zero Synthetic/Fake Predictions:** If an international corridor (e.g. LHR → DXB or JFK → SIN) or a lead time > 49 days is queried, the system displays a clear, professional model domain advisory explaining the scientific boundary, rather than returning random or fake numbers.
- **Extensible Architecture:** Ready for seamless drop-in integration of future globally trained ML pipelines.

---

## 3. Technology Stack

### Frontend
- **Framework:** React 18
- **Build Tool:** Vite 5
- **Styling:** Tailwind CSS (Custom Aviation Dark Navy Theme)
- **Icons:** Lucide React
- **Data Visualization:** Recharts

### Backend
- **Framework:** Python 3.12 & Flask 3
- **Middleware:** Flask-CORS
- **API Protocol:** RESTful JSON API

### Machine Learning & Data
- **Library:** Scikit-learn 1.6.1
- **Algorithm:** `HistGradientBoostingRegressor(max_iter=150, random_state=42)`
- **Preprocessing:** `ColumnTransformer` with `OrdinalEncoder(handle_unknown='use_encoded_value', unknown_value=-1)`
- **Model Serialization:** Joblib
- **Data Manipulation:** Pandas 3.1 & NumPy 2.5

---

## 4. Machine Learning & Experiment Metrics

The model was trained on the **Flight Price Prediction dataset** containing **approximately 300,153 records** across Indian domestic air corridors.

### Target Variable
- `price` (Continuous numeric value in INR)

### Feature Schema (9 Features)
| Feature Name | Feature Type | Values / Range |
| :--- | :--- | :--- |
| `airline` | Categorical | Air India, AirAsia, GO FIRST, Indigo, SpiceJet, Vistara |
| `source_city` | Categorical | Bangalore, Chennai, Delhi, Hyderabad, Kolkata, Mumbai |
| `departure_time` | Categorical | Early Morning, Morning, Afternoon, Evening, Night, Late Night |
| `stops` | Categorical | zero, one, two_or_more |
| `arrival_time` | Categorical | Early Morning, Morning, Afternoon, Evening, Night, Late Night |
| `destination_city` | Categorical | Bangalore, Chennai, Delhi, Hyderabad, Kolkata, Mumbai |
| `class` | Categorical | Economy, Business |
| `duration` | Numerical | Flight duration in hours (0.5 to 50.0 hrs) |
| `days_left` | Numerical | Lead time before journey (1 to 49 days) |

### Model Evaluation Benchmarks

| Metric | Value | Description |
| :--- | :--- | :--- |
| **Algorithm** | `HistGradientBoostingRegressor` | Histogram-binned gradient-boosted decision trees |
| **R² Score** | **0.9716 (97.16%)** | Coefficient of determination (proportional variance explained) |
| **MAE** | **₹2,257.62** | Mean Absolute Error (average rupee deviation magnitude) |
| **RMSE** | **₹3,826.17** | Root Mean Squared Error (penalizes extreme outlier spikes) |

---

## 5. Project Structure

```
airfareindex/
├── backend/
│   ├── app.py                     # Flask REST API server with validation, date logic & routing
│   ├── airfareindex_model.pkl     # Serialized trained HistGradientBoostingRegressor pipeline
│   ├── requirements.txt           # Python dependency specifications
│   └── venv/                      # Dedicated Python virtual environment
│
├── frontend/
│   ├── index.html                 # HTML shell with Inter typography
│   ├── package.json               # Node dependencies & Vite scripts
│   ├── vite.config.js             # Vite configuration with proxy to backend
│   ├── tailwind.config.js         # Custom aviation color palette & shadow tokens
│   ├── postcss.config.js          # Tailwind PostCSS configuration
│   ├── dist/                      # Production compiled frontend bundle
│   └── src/
│       ├── main.jsx               # React entry point
│       ├── App.jsx                # Core application controller & API handler
│       ├── index.css              # Global styling & glassmorphic classes
│       ├── data/
│       │   └── airports.js        # Worldwide airport database & search utilities
│       └── components/
│           ├── Navbar.jsx         # Sticky navigation & system health badge
│           ├── Hero.jsx           # Landing hero, route telemetry & highlights
│           ├── AirportSearch.jsx  # Autocomplete worldwide airport search with flags
│           ├── DatePicker.jsx     # Interactive calendar with dynamic future years
│           ├── PredictionForm.jsx # Global route builder & swap button
│           ├── PredictionResult.jsx # Price display, animated counter & domain advisory
│           ├── HowItWorks.jsx     # 4-stage pipeline architectural workflow
│           ├── ModelInsights.jsx  # Evaluation metrics, explanations & Recharts visual
│           ├── AboutProject.jsx   # Course context, methodology & limitations
│           └── Footer.jsx         # Branding, technology credits & disclaimer
│
├── .gitignore                     # Git ignore rules for Python & Node artifacts
└── README.md                      # Comprehensive project documentation
```

---

## 6. How to Run the Application

### Option A: One-Command Startup (Recommended)

Run the unified startup script from the root directory to launch both servers simultaneously:

**PowerShell:**
```powershell
cd C:\Users\padal\.gemini\antigravity\scratch\airfareindex
.\run_dev.ps1
```

**Or Windows CMD / Double-Click:**
```cmd
start_dev.bat
```

---

### Option B: Individual Terminal Startup

**Terminal 1 — Backend (Port 5000):**
```powershell
cd C:\Users\padal\.gemini\antigravity\scratch\airfareindex\backend
.\venv\Scripts\python.exe app.py
```

**Terminal 2 — Frontend (Port 5173):**
```powershell
cd C:\Users\padal\.gemini\antigravity\scratch\airfareindex\frontend
npm run dev
```

Open your browser at: **`http://localhost:5173`**

---

### Option C: Unified Production Serving Mode

The Flask backend directly serves the pre-compiled React bundle from `frontend/dist/`:

```powershell
cd C:\Users\padal\.gemini\antigravity\scratch\airfareindex\backend
.\venv\Scripts\python.exe app.py
```

Open your browser at: **`http://127.0.0.1:5000`**

---

## 7. REST API Reference

### Flight Fare Prediction Endpoint
- **Endpoint:** `POST /api/predict`
- **Headers:** `Content-Type: application/json`

#### Example 1: Supported Domestic Corridor (Model Active)
**Request:**
```json
{
  "origin_airport": {"code": "DEL", "city": "Delhi", "country": "India"},
  "destination_airport": {"code": "BOM", "city": "Mumbai", "country": "India"},
  "departure_date": "2026-11-28",
  "airline": "Vistara",
  "class": "Economy",
  "departure_time": "Morning",
  "arrival_time": "Afternoon",
  "stops": "zero",
  "duration": 2.25
}
```
**Response (HTTP 200):**
```json
{
  "success": true,
  "model_supported": true,
  "predicted_price": 7631.63,
  "currency": "INR",
  "days_left": 10,
  "flight_summary": {
    "airline": "Vistara",
    "route": "Delhi (DEL) → Mumbai (BOM)",
    "departure_date": "2026-11-28",
    "days_left": 10,
    "class": "Economy"
  }
}
```

#### Example 2: International Corridor (Scope Advisory)
**Request:**
```json
{
  "origin_airport": {"code": "LHR", "city": "London", "country": "United Kingdom"},
  "destination_airport": {"code": "DXB", "city": "Dubai", "country": "United Arab Emirates"},
  "departure_date": "2026-12-15",
  "airline": "Air India",
  "class": "Economy",
  "departure_time": "Morning",
  "arrival_time": "Afternoon",
  "stops": "zero",
  "duration": 7.0
}
```
**Response (HTTP 200):**
```json
{
  "success": true,
  "model_supported": false,
  "reason": "INTERNATIONAL_ROUTE",
  "title": "Route Outside Trained Dataset Domain",
  "message": "The selected route falls outside the 6 major Indian metropolitan corridors present in the training dataset.",
  "details": {
    "origin_code": "LHR",
    "destination_code": "DXB",
    "days_left": 27
  }
}
```
