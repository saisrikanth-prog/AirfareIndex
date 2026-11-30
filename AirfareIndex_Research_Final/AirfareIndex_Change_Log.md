# AirfareIndex Research Paper — Comprehensive Change Log

**Document Version:** 3.0 (Post-Audit Evidence-Based Edition)  
**Date:** November 30, 2026  
**Author:** Padala Srikanth  
**Target Venue:** IEEE Conference Format  

---

## Executive Summary of Audit & Revisions
This document details every major modification, technical correction, claim resolution, and scientific disclosure implemented during the comprehensive technical audit of the *AirfareIndex* project and its accompanying IEEE research paper. All modifications are grounded directly in source code inspection, verified script executions, and reproducible empirical evidence.

---

## 1. Dataset Provenance and Nature Disclosures

| Original Claim / Statement | Code Evidence & Audit Finding | Corrected Academic Position |
| :--- | :--- | :--- |
| **Claimed Universal Global Training:** Previous drafts implied that the machine learning models predicted flight fares universally across global routes using historical training data. | Inspection of `train_global_model.py` and `train_universal_model.py` reveals that only the domestic model is trained on real empirical data (`Clean_Dataset.csv`). The global and universal models are trained on synthetically generated flight records using deterministic mathematical pricing formulas with Gaussian noise. | **Explicit Synthetic Disclosure Added:** Tiers 2 and 3 are explicitly labeled as formulaic synthetic datasets designed to evaluate high-dimensional gradient boosting scalability and spatial extrapolation across candidate airport networks. The paper explicitly denies real-world international price accuracy. |
| **Combined Accuracy Metric:** Earlier drafts suggested an overall system accuracy across all routes. | Cross-tier aggregation conflates real consumer market pricing variance with algorithmic convergence on deterministic formulas. | **Strict Metric Separation:** Domestic results ($N=300,153$, MAE ₹2,257.62, $R^2=0.9716$), Global synthetic results ($N=50,000$, MAE ₹3,097.32, $R^2=0.9898$), and Universal synthetic holdout results ($N=100,285$, Holdout MAE ₹4,342.27, $R^2=0.9884$) are presented in distinct subsections and tables. |
| **Airport Registry Coverage vs. Fare Coverage:** Implied that 71 world airports in the database possessed trained predictive fare models. | `backend/airports_data.py` contains 71 airport IATA codes, names, and geographic coordinates for distance calculation; it does not contain empirical fare data. | **Clear Distinction Documented:** The paper explicitly clarifies that an airport in `airports_data.py` provides spatial metadata for the Tier 3 fallback formula, not validated empirical market coverage. |

---

## 2. Model Architecture and Hyperparameter Corrections

| Parameter / Implementation | Previous Paper Claim | Actual Source Code Evidence | Resolution / Correction |
| :--- | :--- | :--- | :--- |
| **Boosting Iterations ($M$)** | Claimed `n_iter = 100` | `app.py` line 97 and `scratch/eval_domestic.py`: `HistGradientBoostingRegressor(max_iter=150)` | Corrected to $M=150$ across all documentation, tables, and equations. |
| **Domestic Test RMSE** | Hardcoded as ₹3,719.45 in `app.py` line 109 | Re-evaluation on 80:20 split ($N_{\text{test}}=60,031$): Test RMSE = ₹3,826.17 (Train RMSE = ₹3,741.72) | Replaced erroneous ₹3,719.45 with verified ₹3,826.17 in both paper and metrics tables. |
| **Categorical Feature Splitting** | Implied native categorical tree partitioning | Pipeline uses `OrdinalEncoder(handle_unknown='use_encoded_value', unknown_value=-1)` without `categorical_features` set in the regressor | Disclosed that categorical features are treated as ordered numeric floats, with deep tree depth compensating for discrete partitioning. |
| **Numerical Feature Preprocessing** | Described as uniform StandardScaler across models | Tier 1 uses `passthrough` (unscaled raw values); Tiers 2 and 3 use `StandardScaler()` | Documented pipeline divergence accurately in Section VI. |
| **Benchmark Suite Attribution** | Attributed Ridge ($R^2=0.2517$) and RF ($R^2=0.9595$) comparison to domestic dataset | Benchmark values were generated during Tier 3 synthetic dataset prototyping | Explicitly clarified that benchmark comparisons reflect the 100,000-sample universal synthetic dataset. |

---

## 3. System Architecture and Three-Tier Routing

| Architecture Component | Previous Description | Audited Source Code Finding | Corrected Description |
| :--- | :--- | :--- | :--- |
| **Routing Dispatch Logic** | Vague global prediction capability | `prediction_engine.py` implements a deterministic 3-tier cascade based on route and lead time | Fully documented: Tier 1 (6 Indian metros, lead time $\le 49$ days), Tier 2 (19 international trunk corridors, lead time $\le 180$ days), Tier 3 (universal spatial fallback for any candidate pair in 71-airport registry). |
| **Uncertainty Interval Estimation** | Described as "80% confidence interval" | `prediction_engine.py` computes $\hat{y} \pm 1.25 \times \text{MAE}$ (Tiers 1 & 2) and $\hat{y} \pm 1.28 \times \text{MAE}$ (Tier 3) | Formally reclassified as an empirical MAE-based heuristic error range rather than a statistically calibrated confidence or conformal prediction interval. |
| **Live API Integration** | Claimed live commercial ticket fare retrieval | `live_api_service.py` implements Amadeus OAuth 2.0 client credentials; requires unset environment variables; system runs in historical ML mode | Documented as an implemented API integration with environment variable dependencies and historical fallback mode. |
| **Currency Conversion** | Implied real-time foreign exchange integration | `app.py` uses fixed exchange rates (1 USD = ₹86.5, etc.) | Disclosed as an engineering limitation requiring future live FX market feeds. |
| **Explainable AI (TreeSHAP)** | Claimed exact real-time individual flight attributions | `app.py` lines 281 & 291–293 hardcode static seasonal inputs (`season='Summer'`, `month=6`, `day=2`) for Universal SHAP | Disclosed audited engineering limitation; verified Tier 1 and Tier 2 dynamic feature passing. |
| **Virtual Assistant** | Described as an AI conversational agent | `assistant_service.py` utilizes regex pattern matching and keyword FAQs | Reclassified as a rule-based aviation FAQ query service, avoiding misleading LLM claims. |

---

## 4. Academic Writing and IEEE Formatting Enhancements
1. **Tone and Voice:** Transformed all promotional and enthusiastic language into rigorous, objective, third-person academic exposition.
2. **Structural Completeness:** Expanded the paper to encompass all 22 required sections, providing exhaustive methodological depth.
3. **Mathematical Formulations:** Added 13 numbered, mathematically sound equations covering supervised loss minimization, pseudo-residual derivation, leaf weight updates, Haversine distance, logarithmic distance decay, game-theoretic Shapley attributions, and heuristic uncertainty intervals.
4. **Visual Design & Typography:** Formatted in strict compliance with the IEEE conference template using XeTeX/Tectonic, Times New Roman typeface, A4 dimensions, balanced two-column layout, and a vector TikZ system architecture diagram.
5. **Scholarly Citation Audit:** Replaced generic or placeholder citations with 10 peer-reviewed, seminal references in aviation revenue management (Belobaba, Talluri & van Ryzin, Weatherford & Bodily), machine learning (Ke et al., Chen & Guestrin), and explainable AI (Lundberg & Lee, Lundberg et al.).

---

## 5. Verification Checklist

- [x] Domestic experimental results re-evaluated and confirmed: MAE ₹2,257.62, RMSE ₹3,826.17, $R^2$ 0.9716.
- [x] Tier 2 and Tier 3 synthetic datasets fully disclosed and analyzed.
- [x] Three-tier routing logic accurately detailed from `prediction_engine.py`.
- [x] Heuristic uncertainty formulation clearly distinguished from statistical confidence intervals.
- [x] TreeSHAP implementation audited, including static seasonal defaults in universal explainer.
- [x] Amadeus GDS OAuth flow documented with credential dependencies and fixed FX rates.
- [x] 54 booking platforms verified across 18 flight corridors.
- [x] All 6 final deliverables generated and verified in `AirfareIndex_Research_Final/`.
