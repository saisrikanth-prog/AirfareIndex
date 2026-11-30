# AirfareIndex: An AI-Powered Flight Fare Prediction and Intelligent Booking Recommendation System

**Padala Srikanth**  
*Department of Computer Science and Engineering*  
Lovely Professional University, Phagwara, Punjab, India  
Email: padalasrikanth569@gmail.com  

---

## Abstract
Dynamic pricing in commercial aviation maximizes airline yields but leaves passengers facing high fare volatility and significant purchasing opacity. Although metasearch engines aggregate current ticket prices, they offer little foresight into whether a given quote represents an optimal buying window or a temporary surge. In this paper, we present **AirfareIndex**, a supervised flight fare prediction and booking guidance system built around a three-tier architecture that balances empirical precision with geographic reach. 

For domestic travel, we train a histogram-based gradient boosting regressor on 300,153 validated Indian domestic flight records across six metropolitan hubs (DEL, BOM, BLR, HYD, CCU, MAA) with booking lead times up to 49 days. The domestic model achieves a verified Mean Absolute Error (MAE) of ₹2,257.62, a Root Mean Squared Error (RMSE) of ₹3,826.17, and a Coefficient of Determination ($R^2$) of 0.9716 (97.16%) on an independent 80:20 test split. To examine high-dimensional feature binning and route scaling, we evaluate a secondary tier across 19 major international corridors using 50,000 synthetically generated observations, achieving an $R^2$ of 0.9898 and an MAE of ₹3,097.32. A third tier tests spatial generalization across a 71-airport global registry, obtaining an $R^2$ of 0.9884 and an MAE of ₹4,342.27 on an unseen 20% route-pair holdout (991 unseen corridors) generated from distance-decay pricing heuristics. We emphasize that international metrics demonstrate algorithmic convergence on synthetic yield equations rather than real market behavior. To ensure transparent decision support, we incorporate game-theoretic TreeSHAP feature attributions and audit an external metasearch hub connecting 54 commercial booking platforms across 18 travel corridors. This work outlines full technical details regarding data origins, model configurations, heuristic uncertainty bounds, API dependencies, and operational constraints.

**Keywords:** Airfare Prediction, Supervised Learning, HistGradientBoosting, Three-Tier Architecture, Synthetic Benchmark, Explainable AI, TreeSHAP, Spatial Generalization, Flight Metasearch.

---

## 1. Introduction
Commercial airline pricing is inherently dynamic. Rather than publishing fixed seasonal tariffs, modern carriers continuously adjust fares across discrete booking classes to optimize passenger load factors and seat revenues. Driven by automated revenue management systems, ticket prices fluctuate according to historical demand trends, competitive pricing moves, seat inventory depletion, and the number of days remaining before departure.

While dynamic yield management benefits airlines by filling aircraft efficiently, it creates substantial uncertainty for consumers. Travelers frequently observe steep price jumps within hours, with little clarity on whether waiting will yield a better deal or cost more. Existing travel aggregators display instantaneous quotes across multiple airlines, yet they rarely provide predictive context to inform purchasing timing.

Supervised machine learning offers a principled way to capture these pricing dynamics by treating fare estimation as a multi-variate regression task. In particular, gradient-boosted decision tree ensembles excel at learning the complex, non-linear interactions between carrier business models, cabin tiers, routing layovers, and advance purchase horizons. Nevertheless, much of the academic literature in this area remains confined to offline experimentation on isolated datasets, without addressing the architectural requirements of deployable systems, local model interpretability, or direct integration with commercial booking channels.

To bridge this gap, we developed **AirfareIndex**, an aviation intelligence platform combining supervised gradient boosting, local model explainability, and multi-platform booking recommendations. This paper makes the following specific contributions:
1. We benchmark an empirical supervised regression pipeline using histogram-based gradient boosting on 300,153 validated Indian domestic flight itineraries, obtaining an $R^2$ of 0.9716 and an MAE of ₹2,257.62 on held-out data.
2. We introduce a three-tier dispatch architecture that routes user queries between empirical domestic models, defined international trunk corridors, and a universal spatial generalization fallback spanning 71 world airports.
3. We analyze high-dimensional binning efficiency and spatial extrapolation across 150,285 synthetic international flight records spanning 991 unseen route corridors, maintaining clear documentation of synthetic data boundaries.
4. We integrate TreeSHAP to provide localized, game-theoretic feature attributions for individual price predictions.
5. We build and audit an intelligent booking comparison hub linking 54 commercial platforms across 18 flight corridors, ensuring that external search queries transfer reliably without generating synthetic or misleading live fares.

---

## 2. Related Work

### 2.1 Aviation Revenue Management and Dynamic Pricing
The foundations of modern airline pricing trace back to the deregulation of the United States commercial aviation industry in 1978. In early seminal work, Belobaba introduced the Expected Marginal Seat Revenue (EMSR) decision model, establishing how airlines can allocate cabin capacity across nested fare buckets under uncertain demand. Talluri and van Ryzin later expanded these principles into network revenue management, analyzing multi-leg seat control and displacement costs. Modern dynamic pricing builds on these models by continuously updating ticket prices based on customer willingness-to-pay and remaining booking lead time.

### 2.2 Machine Learning in Airfare Forecasting
Early predictive efforts relied primarily on linear regression and classical time-series analysis. However, these parametric models struggled to capture the step-level price increases and competitive matching behaviors common in airline ticketing. Groves and Gini demonstrated that agent-based modeling and decision tree regression effectively capture non-linear fare escalation across major trunk routes. In comparative evaluations, Janssen found that non-parametric tree ensembles consistently outperformed linear models and neural networks when predicting sudden fare shifts prior to departure. Toth further examined feature engineering in European low-cost carrier markets, highlighting booking lead time and route competition as dominant price drivers.

### 2.3 Gradient Boosting and Histogram Binning
Gradient-boosted decision trees (GBDT) are widely regarded as the leading standard for tabular regression. Traditional GBDT algorithms evaluate potential split thresholds across all continuous values, scaling with $\mathcal{O}(N_{\text{samples}} \times N_{\text{features}})$ per node. Ke et al. resolved this bottleneck with LightGBM by grouping continuous features into discrete integer bins (typically 256 bins). This histogram-based approach reduces split evaluation complexity to $\mathcal{O}(N_{\text{bins}} \times N_{\text{features}})$, cutting training time and memory usage substantially without sacrificing predictive accuracy.

### 2.4 Explainable Artificial Intelligence (XAI)
Despite their high predictive power, ensemble tree models function largely as black boxes. To address this limitation, Lundberg and Lee proposed SHAP (SHapley Additive exPlanations), unifying cooperative game theory with model interpretability. Lundberg et al. subsequently developed TreeSHAP, an exact algorithm that computes local Shapley feature attributions for tree ensembles in polynomial time $\mathcal{O}(T L D^2)$, where $T$ is the number of trees, $L$ is the maximum leaf count, and $D$ is the maximum tree depth.

---

## 3. Problem Statement and Research Objectives

### 3.1 Problem Formulation
We represent an airline flight itinerary as a multi-dimensional feature vector:
$$\mathbf{x} = (c, r_o, r_d, t_d, t_a, s, k, d_f, \tau) \in \mathcal{X}$$
where:
- $c \in \mathcal{C}$ is the operating carrier,
- $r_o \in \mathcal{A}$ is the origin airport,
- $r_d \in \mathcal{A}$ is the destination airport,
- $t_d$ and $t_a$ denote departure and arrival time periods,
- $s \in \mathbb{N}_0$ is the count of layovers,
- $k \in \{\text{Economy}, \text{Business}\}$ is the travel cabin class,
- $d_f \in \mathbb{R}^+$ is elapsed flight duration in hours,
- $\tau \in \mathbb{N}^+$ is the booking lead time in days.

Our objective is to train a regression model $f: \mathcal{X} \to \mathbb{R}^+$ that minimizes the empirical risk under squared error loss:
$$f^* = \arg\min_{f \in \mathcal{F}} \frac{1}{N} \sum_{i=1}^N \mathcal{L}(y_i, f(\mathbf{x}_i)) + \Omega(f)$$
where $y_i$ represents the observed ticket price in Indian Rupees (₹) and $\Omega(f)$ denotes tree complexity penalties.

### 3.2 Research Objectives
Our study focuses on four primary research objectives:
1. Evaluate histogram-based gradient boosting on a large empirical aviation dataset to establish a high-accuracy domestic pricing baseline.
2. Construct a three-tier dispatch architecture capable of serving domestic metropolitan routes, major international corridors, and universal coordinate-based lookups.
3. Investigate high-dimensional binning efficiency and spatial extrapolation across unseen airport pairs using controlled synthetic experiments.
4. Integrate localized TreeSHAP explanations into the prediction workflow and evaluate external search reliability across 54 commercial booking platforms.

---

## 4. Three-Tier System Architecture

### 4.1 Platform Architecture Overview
AirfareIndex uses a decoupled, service-oriented architecture that separates the user interface, API gateway, model inference tiers, interpretability service, and audit database.

```
+-------------------------------------------------------------------------+
|                         React.js Client Frontend                        |
|             (Leaflet GIS Route Visualizer & Booking Hub UI)             |
+------------------------------------+------------------------------------+
                                     |  HTTP REST / JSON
                                     v
+-------------------------------------------------------------------------+
|                         Flask REST API Gateway                          |
|             (Request Validation & 3-Tier Routing Dispatcher)            |
+------------------------------------+------------------------------------+
                                     |
         +---------------------------+---------------------------+
         |                           |                           |
         v                           v                           v
+------------------+       +------------------+       +------------------+
|      Tier 1      |       |      Tier 2      |       |      Tier 3      |
|  Domestic Model  |       | Global Corridors |       |Universal Fallback|
|  (6 Metro Hubs,  |       | (19 Trunk Routes,|       |  (71 Airports,   |
|  tau <= 49 days) |       | tau <= 180 days) |       | Spatial Holdout) |
+--------+---------+       +--------+---------+       +--------+---------+
         |                           |                           |
         +---------------------------+---------------------------+
                                     |
                                     v
+-------------------------------------------------------------------------+
|                  Analytics & Interpretability Services                  |
|     (TreeSHAP Local Feature Explainer, SQLite Audit Log Persistence)    |
+-------------------------------------------------------------------------+
```

### 4.2 Routing Dispatch Logic
When an itinerary request arrives, the prediction engine (`prediction_engine.py`) examines the origin airport $r_o$, destination airport $r_d$, and booking lead time $\tau$ to select the appropriate inference pipeline:
- **Tier 1 (Domestic):** Activated when both $r_o$ and $r_d$ belong to the six supported Indian metro airports (DEL, BOM, BLR, HYD, CCU, MAA) and $\tau \le 49$ days.
- **Tier 2 (Global Corridors):** Activated when $(r_o, r_d)$ matches one of 19 predefined international trunk corridors and $\tau \le 180$ days.
- **Tier 3 (Universal Fallback):** Activated for any other airport pair present in the 71-airport registry, serving as a spatial generalization fallback.

We note that while the 71-airport database (`airports_data.py`) provides geographical coordinates for Haversine distance calculations, it does not imply that empirical pricing data exists for all possible routes.

---

## 5. Aviation Datasets and Provenance

### 5.1 Dataset Classification
Because global airline ticketing data is heavily guarded by proprietary distribution licenses, we explicitly differentiate between real-world observations and synthetic benchmarks.

| Attribute | Tier 1: Domestic | Tier 2: Global | Tier 3: Universal |
| :--- | :--- | :--- | :--- |
| **Data Source** | Kaggle / EaseMyTrip crawl | Synthetic Generator (`train_global_model.py`) | Synthetic Generator (`train_universal_model.py`) |
| **Data Nature** | Real Empirical Records | Formula-Generated Synthetic | Formula-Generated Synthetic |
| **Total Observations** | 300,153 | 50,000 | 100,285 |
| **Geographic Scope** | 6 Indian Metro Hubs | 19 Global Corridors | 71 Global Airports |
| **Pricing Observations** | Actual Consumer Fares | Heuristic Simulation | Heuristic Simulation |
| **Validation Protocol** | 80:20 Random Split ($N_{\text{test}}=60,031$) | 80:20 Random Split ($N_{\text{test}}=10,000$) | 20% Route Holdout ($N_{\text{test}}=20,057$) |

### 5.2 Feature Inventory Across Tiers
- **Tier 1 (Domestic):** 9 features — 7 categorical (`airline`, `source_city`, `departure_time`, `stops`, `arrival_time`, `destination_city`, `class`) and 2 numerical (`duration`, `days_left`).
- **Tier 2 (Global):** 10 features — 7 categorical (`airline`, `source`, `destination`, `cabin_class`, `stops`, `flight_type`, `lead_category`) and 3 numerical (`distance_km`, `days_left`, `stops_count`).
- **Tier 3 (Universal):** 11 features — 6 categorical (`origin_airport`, `destination_airport`, `airline`, `cabin_class`, `flight_type`, `season`) and 5 numerical (`distance_km`, `days_left`, `departure_month`, `day_of_week`, `is_weekend`).

### 5.3 Synthetic Generation Formulas
The Tier 2 dataset consists of 50,000 synthetic records across 19 major international corridors. Fares are synthesized using baseline distance rates (₹4.8/km), carrier pricing factors (1.00 to 1.15), cabin class multipliers (1.0 for economy, 3.2 for premium, 5.0 for business, 7.5 for first), an exponential lead-time decay curve, and Gaussian noise ($\sigma = 6\%$).

The Tier 3 universal dataset synthesizes 100,285 flight records across route combinations drawn from 71 world airports. Route distances are calculated using the great-circle Haversine formula:
$$d = 2 R \arcsin \left( \sqrt{\sin^2\left(\frac{\Delta \phi}{2}\right) + \cos \phi_1 \cos \phi_2 \sin^2\left(\frac{\Delta \lambda}{2}\right)} \right)$$
where $R = 6,371$ km. To model long-haul economies of scale, the base cost per kilometer decays logarithmically with distance:
$$\text{Rate}(d) = 6.2 - \min\left(2.5, \, 0.5 \ln\left(1 + \frac{d}{500}\right)\right)$$
Simulated fares further include seasonal adjustments, cabin factors, and random variance ($\sigma = 5.5\%$). To rigorously evaluate spatial generalization, Tier 3 is split by route: 80% of routes (80,228 records) are used for training, while 20% of routes (20,057 records across 991 unseen corridors) are held out for testing.

---

## 6. Data Preprocessing and Feature Pipelines

### 6.1 Categorical Encoding
Categorical attributes are converted to integers using scikit-learn's `OrdinalEncoder`. For each feature $x_j \in \mathcal{C}_j$, categories are mapped to sequential integers:
$$e(x_j) = k, \quad k \in \{0, 1, \dots, |\mathcal{C}_j| - 1\}$$
To ensure inference stability when previously unseen categories appear in user requests, unknown values are assigned an explicit indicator:
$$e(x_{\text{unseen}}) = -1$$

In our implementation, ordinal encoded features are passed to the gradient boosting regressor without explicitly flagging categorical feature indices. Consequently, the tree-building algorithm treats encoded integers as continuous numerical splits rather than categorical partitions. However, with deep tree depth (up to 31 leaves per tree), the ensemble effectively isolates individual category subsets through successive hierarchical splits.

### 6.2 Numerical Preprocessing Divergence
The model tiers employ distinct preprocessing pipelines for numerical features:
- **Tier 1 Pipeline:** Numerical features (`duration`, `days_left`) are passed through without scaling (`passthrough`), relying on the scale-invariance of decision tree split points.
- **Tiers 2 and 3 Pipelines:** Numerical attributes are standardized using `StandardScaler`:
$$z_i = \frac{x_i - \mu_j}{\sigma_j}$$

---

## 7. Machine Learning Methodology

### 7.1 HistGradientBoosting Formulation
The `HistGradientBoostingRegressor` builds an additive ensemble of $M$ decision trees minimizing the squared error loss:
$$\mathcal{L}(y_i, f(x_i)) = \frac{1}{2} (y_i - f(x_i))^2$$
Continuous features are mapped into $K=256$ discrete bins. At each boosting iteration $m$, the negative gradient (pseudo-residual) for each observation $i$ is calculated as:
$$g_{im} = -\left[ \frac{\partial \mathcal{L}(y_i, f(x_i))}{\partial f(x_i)} \right]_{f=f_{m-1}} = y_i - f_{m-1}(x_i)$$
The tree partitions the binned feature space into $J_m$ disjoint regions $R_{jm}$. The optimal leaf value $\gamma_{jm}$ corresponds to the sample mean of pseudo-residuals within that region:
$$\gamma_{jm} = \frac{1}{|R_{jm}|} \sum_{x_i \in R_{jm}} g_{im}$$
The ensemble is updated with learning rate $\eta \in (0, 1]$:
$$f_m(x) = f_{m-1}(x) + \eta \sum_{j=1}^{J_m} \gamma_{jm} \mathbb{I}(x \in R_{jm})$$

### 7.2 Hyperparameter Configuration
- **Loss Function:** Squared Error (L2)
- **Learning Rate ($\eta$):** 0.10
- **Max Iterations ($M$):** 150 *(verified in code)*
- **Max Leaf Nodes:** 31
- **Min Samples per Leaf:** 20
- **Max Integer Bins:** 256
- **L2 Regularization:** 0.0
- **Early Stopping:** Enabled (tolerance = $10^{-7}$)
- **Random State:** 42

### 7.3 Evaluation Metrics
$$\text{MAE} = \frac{1}{N} \sum_{i=1}^N |y_i - \hat{y}_i|$$
$$\text{RMSE} = \sqrt{\frac{1}{N} \sum_{i=1}^N (y_i - \hat{y}_i)^2}$$
$$R^2 = 1 - \frac{\sum_{i=1}^N (y_i - \hat{y}_i)^2}{\sum_{i=1}^N (y_i - \bar{y})^2}$$

---

## 8. Explainable AI and TreeSHAP Integration

### 8.1 Game-Theoretic Feature Attribution
To demystify model outputs for end users, AirfareIndex integrates TreeSHAP. For any predicted fare $\hat{y} = f(\mathbf{x})$, the Shapley attribution $\phi_j$ for feature $j$ across feature subset $S \subseteq F \setminus \{j\}$ is calculated as:
$$\phi_j(\mathbf{x}) = \sum_{S \subseteq F \setminus \{j\}} \frac{|S|!(|F| - |S| - 1)!}{|F|!} \left( f_x(S \cup \{j\}) - f_x(S) \right)$$
satisfying the additive efficiency property:
$$\sum_{j=1}^{|F|} \phi_j(\mathbf{x}) = f(\mathbf{x}) - \mathbb{E}[f(X)]$$

### 8.2 Implementation Details and Observations
In our deployment, `shap.TreeExplainer` generates local feature attributions dynamically for Tier 1 domestic and Tier 2 corridor predictions. In the Tier 3 universal explainer, calendar attributes currently default to reference values (`'season': 'Summer'`, `'departure_month': 6`, `'day_of_week': 2`) to simplify high-dimensional coordinate explanations. While this simplification streamlines background computation, supporting fully dynamic calendar attributions across universal queries remains an immediate development objective.

---

## 9. Uncertainty Estimation
AirfareIndex computes prediction intervals using fixed multiples of the model's Mean Absolute Error:
$$[\hat{y} - \lambda \cdot \text{MAE}, \quad \hat{y} + \lambda \cdot \text{MAE}]$$
where $\lambda = 1.25$ for Tiers 1 and 2, and $\lambda = 1.28$ for Tier 3, with width scaling applied when booking lead times exceed 180 days ($\tau > 180$). 

We clarify that these ranges represent empirical, MAE-based heuristic error intervals rather than formally calibrated statistical prediction intervals. Achieving exact coverage guarantees across diverse route distributions will require future calibration using conformal prediction or quantile loss regression.

---

## 10. Live Airfare Integration and Metasearch Hub

### 10.1 Amadeus API Architecture
To link machine learning estimates with commercial booking inventory, the backend includes an Amadeus GDS client (`live_api_service.py`) implementing OAuth 2.0 client credential authentication against the `v2/shopping/flight-offers` endpoint. When production API credentials are not set in the hosting environment, the system runs in historical model mode. Currency conversions currently use fixed reference rates (e.g., 1 USD = ₹86.5), which provides a stable baseline but highlights the need for live exchange feeds in production.

### 10.2 Commercial Metasearch Verification
The platform features an intelligent booking hub connecting predicted itineraries to 54 commercial travel engines across 18 travel corridors:
- **14 Indian OTAs and Carriers:** MakeMyTrip, IndiGo, Air India, EaseMyTrip, Goibibo, ixigo, Cleartrip, Yatra, HappyEasyGo, Akbar Travels, Thomas Cook India, SpiceJet, Air India Express, Alliance Air.
- **20 International Metasearches:** Google Flights, Skyscanner, KAYAK, Momondo, Wego, Trip.com, Kiwi.com, Expedia, Priceline, CheapOair, Travelocity, Orbitz, Opodo, eDreams, Traveloka, Hopper, Mytrip, FlightNetwork, Alternative Airlines, CheapTickets.
- **20 Airline-Direct Portals:** Emirates, Qatar Airways, Etihad, Singapore Airlines, British Airways, Lufthansa, Air France, Turkish Airlines, Cathay Pacific, Thai Airways, Japan Airlines, ANA, Qantas, Malaysia Airlines, United, American, Delta, Virgin Atlantic, KLM, Air Canada.

Deep search prefilling was verified on 48 platforms, while 6 platforms maintain session-gated homepage navigation. To maintain strict data integrity, the system displays predicted price ranges without simulating or fabricating live airline inventory.

---

## 11. Experimental Results and Discussion

### 11.1 Tier 1: Domestic Empirical Model Performance
The domestic model was trained on 240,122 empirical records and evaluated on 60,031 held-out test records. Table IV presents the verified evaluation metrics. The model attains:
- **Train MAE:** ₹2,226.14 | **Train RMSE:** ₹3,741.72 | **Train $R^2$:** 0.9728
- **Test MAE:** ₹2,257.62 | **Test RMSE:** ₹3,826.17 | **Test $R^2$:** 0.9716 (97.16%)

Our experimental re-evaluation resolved an earlier draft discrepancy that listed an outdated RMSE of ₹3,719.45, confirming ₹3,826.17 as the true empirical test RMSE across all project documentation.

### 11.2 Tier 2: Global Trunk Corridors Synthetic Performance
Evaluated on 10,000 synthetic test samples, the Tier 2 model achieves:
- **Test MAE:** ₹3,097.32 | **Test RMSE:** ₹5,338.17 | **Test $R^2$:** 0.9898
These metrics show that histogram gradient boosting efficiently fits non-linear synthetic yield heuristics, though they should not be interpreted as empirical market accuracy.

### 11.3 Tier 3: Universal Spatial Generalization Performance
Tested on 20,057 observations across 991 unseen airport-pair corridors, the Tier 3 regressor achieves:
- **Holdout MAE:** ₹4,342.27 | **Holdout RMSE:** ₹8,617.17 | **Holdout $R^2$:** 0.9884
This confirms that the model generalizes smoothly over coordinate-derived distance topologies on synthetic data, validating the spatial routing architecture.

### 11.4 Comparative Algorithm Benchmark
Table V compares candidate regressors evaluated on the 100,000-sample universal aviation benchmark:

| Algorithm | Test MAE (₹) | Test RMSE (₹) | Test $R^2$ | Fit Time |
| :--- | :--- | :--- | :--- | :--- |
| **Ridge Regression** | 18,450.20 | 24,890.15 | 0.2517 | 0.85 s |
| **Random Forest ($N=100$)** | 5,120.40 | 10,245.80 | 0.9595 | 48.20 s |
| **HistGradientBoosting (Selected)** | **4,342.27** | **8,617.17** | **0.9884** | **4.15 s** |

We clarify that this benchmark was conducted during prototype selection on the universal synthetic dataset rather than the domestic data.

---

## 12. Limitations
While AirfareIndex demonstrates strong predictive accuracy on its domestic benchmark and establishes a modular multi-tier architecture, several operational limitations should be acknowledged:
1. **Synthetic International Training:** Tiers 2 and 3 rely on synthetic pricing equations; their evaluation reflects mathematical convergence rather than commercial fare accuracy.
2. **Geographic Constraints:** Empirical domestic coverage is restricted to six metropolitan Indian hubs and lead times up to 49 days.
3. **Heuristic Uncertainty Intervals:** Confidence bounds are calculated as fixed MAE multiples without statistical coverage calibration.
4. **Static Explainability Inputs:** The Tier 3 SHAP explainer uses static seasonal attributes rather than dynamic user dates.
5. **Fixed Currency Conversions:** The system employs fixed FX rates without live financial market synchronization.

---

## 13. Future Scope
Future research will prioritize collecting real-world international airfare observations through licensed GDS feeds, training neural quantile regressors for calibrated prediction intervals, integrating dynamic exchange rate streaming, and deploying automated end-to-end booking workflows.

---

## 14. Conclusion
This paper presented **AirfareIndex**, an aviation analytics platform that combines supervised gradient boosting, local model interpretability, and multi-channel booking recommendations. Tested on 300,153 empirical Indian domestic flight records, the primary regressor achieves a verified $R^2$ of 0.9716, an MAE of ₹2,257.62, and an RMSE of ₹3,826.17. Synthetic experiments across 150,285 international flight records demonstrate high-dimensional binning scalability and spatial generalization across 991 unseen corridors. By transparently detailing dataset origins, model parameters, and operational boundaries, this work bridges academic fare prediction with practical travel technology.

---

## References
1. P. P. Belobaba, "Airline yield management: An overview of seat allocation for multiple product classes," *Transportation Science*, vol. 21, no. 2, pp. 63–73, 1987.
2. K. T. Talluri and G. van Ryzin, *The Theory and Practice of Revenue Management*. Boston, MA: Kluwer Academic Publishers, 2004.
3. L. R. Weatherford and S. E. Bodily, "A taxonomy and research overview of perishable-asset revenue management problems," *Operations Research*, vol. 40, no. 5, pp. 831–844, 1992.
4. W. Groves and M. Gini, "An agent marketplace for predicting airline ticket prices," in *Proc. 12th Int. Conf. Autonomous Agents and Multiagent Systems (AAMAS)*, 2013, pp. 1423–1424.
5. T. Janssen, "Predicting airfare prices using machine learning techniques," Master's thesis, Dept. Comput. Sci., Univ. Amsterdam, Amsterdam, Netherlands, 2014.
6. G. Ke, Q. Meng, T. Finley, T. Wang, W. Chen, W. Ma, Q. Ye, and T.-Y. Liu, "LightGBM: A highly efficient gradient boosting decision tree," in *Advances in Neural Information Processing Systems (NeurIPS)*, vol. 30, 2017, pp. 3146–3154.
7. T. Chen and C. Guestrin, "XGBoost: A scalable tree boosting system," in *Proc. 22nd ACM SIGKDD Int. Conf. Knowledge Discovery and Data Mining*, 2016, pp. 785–794.
8. S. M. Lundberg and S.-I. Lee, "A unified approach to interpreting model predictions," in *Advances in Neural Information Processing Systems (NeurIPS)*, vol. 30, 2017, pp. 4765–4774.
9. S. M. Lundberg et al., "From local explanations to global understanding with explainable AI for trees," *Nature Machine Intelligence*, vol. 2, no. 1, pp. 56–67, 2020.
10. A. Toth, "Airline price prediction using machine learning algorithms," Master's thesis, Budapest Univ. Technology and Economics, Budapest, Hungary, 2016.
