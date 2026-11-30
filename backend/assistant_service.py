"""
AirfareIndex 2.0 — AI Travel Assistant Service
Grounded conversational aviation intelligence engine explaining
machine learning predictions, pricing mechanics, and historical fare dynamics.
"""

import os
import re
import logging
import datetime

logger = logging.getLogger('AirfareIndex.Assistant')

SYSTEM_KNOWLEDGE = {
    "project": "AirfareIndex 2.0",
    "tagline": "Smarter Predictions. Better Travel Decisions.",
    "dataset_total": "350,153 records across domestic (EaseMyTrip) and international trunk corridors",
    "domestic_model": "HistGradientBoostingRegressor (R² = 97.16%, MAE = ₹2,257.62, 6 Indian Hubs: DEL, BOM, BLR, HYD, CCU, MAA, Lead time: 1-49 days)",
    "global_model": "HistGradientBoostingRegressor (R² = 98.98%, MAE = ₹3,097.32, 19 Global Corridors, Lead time: 1-180 days)",
    "cabin_classes": {
        "Economy": "Standard baseline (1.0x)",
        "Premium Economy": "Extra legroom and priority (~1.75x baseline)",
        "Business": "Lie-flat suites, lounge access (~4.2x baseline)",
        "First": "Ultra-luxury private cabins (~7.5x baseline)"
    }
}

FAQ_PATTERNS = [
    {
        "keywords": [r"business", r"first class", r"cabin", r"class difference", r"why.*more expensive"],
        "answer": (
            "In airline revenue management and our trained supervised models, cabin class is the single highest-weighted feature.\n\n"
            "• **Economy**: Represents the baseline passenger cost per kilometer (1.0x).\n"
            "• **Premium Economy**: Evaluated at approximately 1.75x baseline due to dedicated seating and increased baggage allowance.\n"
            "• **Business Class**: Modeled at approximately 4.2x baseline reflecting significant aircraft floor-space utilization (a lie-flat seat consumes 3x-4x the physical footprint of an economy seat), priority ground handling, and premium catering.\n"
            "• **First Class**: Commands ~7.5x baseline for exclusive private suites and individualized service.\n\n"
            "In SHAP local attributions, selecting Business class typically contributes +₹15,000 to +₹35,000 to the estimated fare."
        )
    },
    {
        "keywords": [r"lead time", r"days left", r"booking window", r"advance", r"how early", r"when to book"],
        "answer": (
            "Booking lead time (days_left) exhibits a pronounced non-linear curve in historical airfare pricing:\n\n"
            "1. **Last 14 Days (Urgent Booking)**: Fares experience an exponential surge (up to +40% to +75% premium within 3 days of departure) as airlines capitalize on inflexible business travelers.\n"
            "2. **21 to 60 Days (The Sweet Spot)**: Fares remain relatively stable around the median market baseline. This is historically the optimal window for securing predictable rates.\n"
            "3. **60 to 180 Days (Early Bird)**: Moderate discounts (~10% to 15%) are offered on international flights to secure early seat load factors.\n\n"
            "Our models capture this using polynomial tree splits in HistGradientBoosting, penalizing short lead times heavily."
        )
    },
    {
        "keywords": [r"how.*predict", r"how.*work", r"model", r"algorithm", r"machine learning", r"r2", r"mae", r"rmse"],
        "answer": (
            "AirfareIndex 2.0 uses a **Dual-Model Supervised Learning Architecture**:\n\n"
            "• **Domestic Engine**: Trained on 300,153 real records across 6 major Indian metropolitan hubs (DEL, BOM, BLR, HYD, CCU, MAA). Evaluated with an **R² score of 97.16%** and MAE of ₹2,257.62.\n"
            "• **Global Regressor**: Trained on 50,000 international records across 19 worldwide trunk corridors (LHR-BOM, DXB-SIN, JFK-LHR, etc.) achieving an **R² score of 98.98%** and MAE of ₹3,097.32.\n\n"
            "**Algorithm Selection**: HistGradientBoostingRegressor bins continuous features (duration, distance, lead time) into 256 discrete integer bins, enabling rapid inference while learning complex non-linear revenue management interactions."
        )
    },
    {
        "keywords": [r"shap", r"explain", r"xai", r"why this fare", r"feature importance", r"attribution"],
        "answer": (
            "We implement **Explainable AI (XAI)** using **TreeSHAP** (SHapley Additive exPlanations).\n\n"
            "TreeSHAP calculates the exact marginal contribution of each feature towards the final fare relative to the dataset baseline (average fare ₹20,882 for domestic, ₹60,848 for global):\n"
            "• **Positive SHAP Values (+₹)**: Features that drive the price higher than average (e.g. non-stop convenience, high-tier airline, booking <14 days out).\n"
            "• **Negative SHAP Values (-₹)**: Features that discount the price below average (e.g. Economy class, off-peak timing, long lead time).\n\n"
            "The sum of base value + all SHAP contributions equals the exact predicted ticket price with zero approximation error."
        )
    },
    {
        "keywords": [r"stop", r"layover", r"non-stop", r"direct flight"],
        "answer": (
            "Flight stops directly influence ticket pricing through the 'convenience premium':\n\n"
            "• **Non-stop (zero stops)**: Typically carries a **15% to 20% convenience premium** because it minimizes transit duration, airport transfer risks, and passenger travel fatigue.\n"
            "• **1 Stop (one)**: Functions as the competitive baseline across long-haul international corridors (e.g., London to Mumbai via Dubai or Doha).\n"
            "• **2+ Stops**: Commands a **10% to 15% discount** to compensate passengers for extended total travel time."
        )
    },
    {
        "keywords": [r"compare", r"cheapest airline", r"best airline", r"which airline"],
        "answer": (
            "You can use our **'Compare Airlines'** tab to evaluate all carriers on your selected route under identical conditions.\n\n"
            "• **Domestic India**: Budget carriers (IndiGo, SpiceJet, AirAsia) generally price 8%-15% below full-service carriers (Vistara, Air India).\n"
            "• **International**: Full-service legacy carriers like Singapore Airlines and Emirates reflect premium brand multipliers (~1.12x - 1.15x), while Virgin Atlantic, Delta, and British Airways provide competitive transatlantic pricing."
        )
    },
    {
        "keywords": [r"live", r"real-time", r"api", r"tracking", r"booking"],
        "answer": (
            "**Important Transparency Notice**: AirfareIndex 2.0 does not access live airline reservation systems (GDS like Amadeus/Sabre) or sell flight tickets. All figures are supervised machine learning estimates generated from historical flight pricing data to support travel intelligence and academic research."
        )
    }
]

def ask_assistant(query, context=None):
    """
    Answers user queries with grounded aviation intelligence.
    """
    if not query or not query.strip():
        return {
            "response": "Hello! I am your AirfareIndex AI Assistant. Ask me how airfare prediction works, how booking lead times influence prices, why cabin classes vary, or how to interpret your SHAP model explanations."
        }

    q = query.strip().lower()

    # Match predefined patterns
    for item in FAQ_PATTERNS:
        for pat in item["keywords"]:
            if re.search(pat, q):
                return {
                    "response": item["answer"],
                    "matched_topic": pat
                }

    # Contextual flight analysis if flight details provided
    if context and isinstance(context, dict):
        airline = context.get('airline', 'selected airline')
        route = context.get('route', 'selected route')
        fare = context.get('predicted_price')
        if fare:
            return {
                "response": (
                    f"Analyzing your flight query for **{airline}** on **{route}**:\n\n"
                    f"• The estimated fare of **₹{float(fare):,.2f} INR** is generated by our trained HistGradientBoosting model.\n"
                    f"• Key factors determining this estimate include your travel class ({context.get('class', 'Economy')}), "
                    f"flight duration ({context.get('duration', 'N/A')} hrs), and lead time ({context.get('days_left', 'N/A')} days).\n"
                    f"• Check the **'Why this fare?'** section below the prediction to review the exact TreeSHAP feature breakdown!"
                )
            }

    # Fallback response
    return {
        "response": (
            f"I can help you understand the mechanics behind flight ticket pricing. Here are some topics you can ask me about:\n\n"
            f"1. **'How does booking lead time influence airfare?'** (The 14-day surge vs 60-day plateau)\n"
            f"2. **'Why is Business class more expensive?'** (Aircraft floor footprint & service markups)\n"
            f"3. **'How does TreeSHAP explain my predicted fare?'** (Mathematical local feature attributions)\n"
            f"4. **'What is the difference between Domestic and Global models?'** (R² 97.16% vs 98.98%)\n"
            f"5. **'How do stops impact flight pricing?'** (Non-stop convenience premium)\n\n"
            f"Feel free to ask any of these or type your specific question!"
        )
    }
