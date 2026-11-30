# AirfareIndex: An AI-Powered Flight Fare Prediction and Intelligent Booking Recommendation System

**Padala Srikanth**  
*Department of Computer Science and Engineering*  
Lovely Professional University, Phagwara, Punjab, India  
Email: padalasrikanth569@gmail.com  

---

## Abstract
Commercial airfare pricing is governed by dynamic revenue management heuristics, competitive inventory modulation, booking lead times, and seasonal demand. Consequently, prospective passengers experience pricing opacity and uncertainty when making ticket purchase decisions. This paper presents **AirfareIndex**, an end-to-end aviation intelligence platform providing supervised flight fare regression, local model interpretability, and multi-platform booking recommendations. The platform implements a three-tier prediction architecture designed to balance empirical precision with geographical coverage. 

- **Tier 1 (Domestic Empirical Model):** Evaluates an empirical benchmark dataset of 300,153 validated Indian domestic flights across six metropolitan hubs (DEL, BOM, BLR, HYD, CCU, MAA) with booking lead times up to 49 days. A Histogram-Based Gradient Boosting Regressor (`HistGradientBoostingRegressor`) achieves a verified Mean Absolute Error (MAE) of ₹2,257.62, a Root Mean Squared Error (RMSE) of ₹3,826.17, and a Coefficient of Determination ($R^2$) of 0.9716 (97.16%) on an independent 80:20 test partition.
- **Tier 2 (Global Corridors Model):** To investigate high-dimensional scalability across expanded routes, Tier 2 implements a 19-corridor international model trained on 50,000 synthetically generated observations, achieving an $R^2$ of 0.9898 and an MAE of ₹3,097.32.
- **Tier 3 (Universal Spatial Generalization Model):** Deploys an experimental universal spatial generalization regressor trained on 100,285 synthetic multi-regional flight records across a 71-airport registry, yielding an $R^2$ of 0.9884 and an MAE of ₹4,342.27 on an unseen 20% route-pair holdout (991 unseen corridors). These international metrics reflect mathematical convergence on generative yield equations rather than empirical market pricing.

Explainable AI is integrated via game-theoretic TreeSHAP feature attributions, while an intelligent comparison hub audits 54 verified commercial booking engines across 18 flight corridors. This paper establishes complete transparency regarding dataset origins, model configurations, heuristic uncertainty bounds, API dependencies, and real-world operational constraints.

**Keywords:** Airfare Prediction, Supervised Learning, HistGradientBoosting, Three-Tier Architecture, Synthetic Benchmark, Explainable AI, TreeSHAP, Spatial Generalization, Flight Metasearch.

---

## 1. Introduction
Over the past three decades, civil aviation has evolved into an essential foundation of global economic integration and transportation. Modern airlines operate in intensely competitive, deregulated environments where profitability is governed by automated revenue management systems (RMS) and dynamic pricing algorithms. Rather than maintaining fixed tariff schedules, carriers dynamically allocate seat inventory across discrete fare buckets based on real-time booking velocity, historical seasonality, competitor fares, and remaining booking lead time.

While dynamic pricing optimizes carrier load factors and yields, it introduces severe information asymmetry and price volatility for consumers. Individual travelers attempting to identify cost-effective itineraries encounter unpredictable fare surges as departure dates draw near. Commercial flight aggregators present current instantaneous quotes but do not provide predictive guidance indicating whether an observed fare represents an opportune booking window or an inflated transient peak.

Machine learning methodologies provide robust capabilities for modeling non-linear yield dynamics across multi-dimensional flight observations. By formulating fare estimation as a supervised regression task, gradient-boosted decision tree ensembles can capture complex interaction effects among carrier business models, cabin classes, layover stops, route distances, and advance purchase horizons. However, prior academic investigations frequently remain confined to offline exploratory prototypes, neglecting production architecture, local explainability, and verified external booking integration.

To address these challenges, this paper presents **AirfareIndex**, an aviation analytics and fare recommendation system. Specifically, this work makes the following primary contributions:
1. Develops and benchmarks an empirical supervised regression pipeline utilizing histogram-based gradient boosting on 300,153 validated Indian domestic flights, achieving a verified $R^2$ of 0.9716 and an MAE of ₹2,257.62.
2. Formulates a three-tier dispatch architecture combining empirical domestic inference, predefined international corridor regression, and an experimental spatial generalization fallback spanning 71 world airports.
3. Conducts synthetic data experiments on 150,285 formulaic flight observations to investigate high-dimensional feature binning and spatial generalization across 991 unseen route corridors, maintaining strict scientific disclosure regarding synthetic data boundaries.
4. Implements an Explainable AI (XAI) engine using TreeSHAP to provide localized feature attributions for individual flight predictions.
5. Deploys an intelligent comparison hub verified across 54 commercial booking platforms and 18 flight corridors, maintaining data integrity without simulated or fabricated fares.

---

## 2. Related Work

### 2.1 Aviation Revenue Management and Dynamic Pricing
Aviation yield management originated following United States airline deregulation in 1978. Belobaba introduced Expected Marginal Seat Revenue (EMSR) heuristics to dynamically allocate seat capacities across nested fare classes based on stochastic demand distributions. Talluri and van Ryzin formalized network revenue management, demonstrating how dynamic inventory control maximizes total network yield under multi-leg capacity constraints. Dynamic pricing modulates prices continuously according to customer willingness-to-pay and remaining time before departure.

### 2.2 Machine Learning in Airfare Forecasting
Early predictive studies relied on linear regression and time-series econometrics, which proved inadequate for capturing non-linear demand shocks and competitive price matching. Groves and Gini demonstrated that agent-based modeling and tree regression capture temporal fare fluctuations across major trunk routes. Janssen evaluated linear models, quantile regression, and neural networks, concluding that non-parametric tree ensembles significantly outperform parametric models in modeling step-function price escalation. Toth investigated feature engineering in European low-cost carrier markets, emphasizing advance booking windows and route density as primary determinants.

### 2.3 Gradient Boosting and Histogram Binning
Gradient-boosted decision trees (GBDT) have become the leading paradigm for tabular regression tasks. Conventional GBDT implementations evaluate split candidates across continuous feature values, incurring $\mathcal{O}(N_{\text{samples}} \times N_{\text{features}})$ computational complexity per tree node. Ke et al. introduced histogram-based binning, discretizing continuous attributes into 256 integer bins. This reduces split-finding complexity to $\mathcal{O}(N_{\text{bins}} \times N_{\text{features}})$, providing order-of-magnitude training acceleration with minimal impact on regression accuracy.

### 2.4 Explainable Artificial Intelligence (XAI)
Despite their high predictive accuracy, gradient boosting ensembles operate as complex non-linear black boxes. Lundberg and Lee established SHAP (SHapley Additive exPlanations), unifying cooperative game theory with machine learning interpretability. Lundberg et al. introduced TreeSHAP, an algorithm computing exact Shapley values for tree ensembles in polynomial time $\mathcal{O}(T L D^2)$, where $T$ is tree count, $L$ is maximum leaves, and $D$ is maximum tree depth.

---

## 3. Problem Statement and Research Objectives

### 3.1 Formal Problem Formulation
Let an airline itinerary observation be defined as a tuple:
$$\mathbf{x} = (c, r_o, r_d, t_d, t_a, s, k, d_f, \tau) \in \mathcal{X}$$
where:
- $c \in \mathcal{C}$ denotes the airline carrier,
- $r_o \in \mathcal{A}$ is the origin airport,
- $r_d \in \mathcal{A}$ is the destination airport,
- $t_d$ and $t_a$ denote scheduled departure and arrival time bins,
- $s \in \mathbb{N}_0$ is the number of intermediate layovers,
- $k \in \{\text{Economy}, \text{Business}\}$ represents cabin class,
- $d_f \in \mathbb{R}^+$ denotes elapsed flight duration in hours,
- $\tau \in \mathbb{N}^+$ is booking lead time in days prior to departure.

The objective is to learn a mapping $f: \mathcal{X} \to \mathbb{R}^+$ minimizing the empirical expectation of a loss function $\mathcal{L}(y, f(\mathbf{x}))$:
$$f^* = \arg\min_{f \in \mathcal{F}} \frac{1}{N} \sum_{i=1}^N \mathcal{L}(y_i, f(\mathbf{x}_i)) + \Omega(f)$$
where $y_i$ is observed ticket price in Indian Rupees (₹) and $\Omega(f)$ denotes tree regularization.

### 3.2 Research Objectives
This investigation is structured around four primary objectives:
1. Evaluate histogram-based gradient boosting on a large-scale empirical aviation dataset to establish baseline predictive performance.
2. Design a three-tier dispatch architecture capable of routing user queries across empirical domestic models, global trunk corridor models, and multi-regional fallback regressors.
3. Conduct controlled synthetic experiments to investigate spatial extrapolation and algorithmic convergence across unseen international route pairs.
4. Integrate game-theoretic TreeSHAP explanations and construct an audited external metasearch comparison hub.

---

## 4. Three-Tier System Architecture

### 4.1 Platform Architecture Overview
AirfareIndex is implemented as a decoupled, multi-tier system separating client-side presentation, API routing, predictive inference, explainability computation, and persistent data auditing.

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
The prediction engine (`prediction_engine.py`) inspects origin airport $r_o$, destination airport $r_d$, and booking lead time $\tau$ to determine the appropriate inference tier:
- **Tier 1 (Domestic Model):** Invoked when both $r_o, r_d \in \{\text{DEL, BOM, BLR, HYD, CCU, MAA}\}$ and $\tau \le 49$ days.
- **Tier 2 (Global Corridors Model):** Invoked when the city-pair $(r_o, r_d)$ belongs to the 19 predefined international trunk corridors and $\tau \le 180$ days.
- **Tier 3 (Universal Fallback Model):** Invoked for any other origin-destination combination within the 71-airport registry, providing spatial generalization.

*Distinction Note:* An airport's presence in the 71-airport geographic registry (`airports_data.py`) provides coordinate metadata for distance calculation, but does not imply the presence of empirical fare training data.

---

## 5. Aviation Datasets and Provenance

### 5.1 Dataset Classification
To maintain academic integrity, this paper strictly distinguishes empirical market observations from synthetically generated training corpora.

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
The Tier 2 dataset generates 50,000 synthetic records using base distance rates (₹4.8/km), carrier multipliers (1.00 to 1.15), cabin multipliers (1.0 for economy, 3.2 for premium, 5.0 for business, 7.5 for first), an exponential lead-time decay curve, and Gaussian noise ($\sigma = 6\%$).

The Tier 3 universal dataset generates 100,285 synthetic observations across candidate routes drawn from 71 world airports. Route distances are calculated via the Haversine equation:
$$d = 2 R \arcsin \left( \sqrt{\sin^2\left(\frac{\Delta \phi}{2}\right) + \cos \phi_1 \cos \phi_2 \sin^2\left(\frac{\Delta \lambda}{2}\right)} \right)$$
where $R = 6,371$ km. The synthetic base fare per kilometer follows a logarithmic decay function capturing long-haul economies of scale:
$$\text{Rate}(d) = 6.2 - \min\left(2.5, \, 0.5 \ln\left(1 + \frac{d}{500}\right)\right)$$
Fares incorporate seasonal multipliers, cabin class factors, and random variance ($\sigma = 5.5\%$). To rigorously evaluate spatial generalization, Tier 3 is partitioned into an 80% training route set (80,228 records) and a 20% route-pair holdout set (20,057 records across 991 unseen corridors).

---

## 6. Data Preprocessing and Feature Pipelines

### 6.1 Categorical Encoding
Categorical attributes are transformed via `OrdinalEncoder`. For each categorical feature $x_j \in \mathcal{C}_j$, the encoder assigns integer ranks:
$$e(x_j) = k, \quad k \in \{0, 1, \dots, |\mathcal{C}_j| - 1\}$$
To prevent runtime inference failure on unseen labels, unknown categories are assigned an explicit fallback value:
$$e(x_{\text{unseen}}) = -1$$

*Audited Pipeline Finding:* In the production scikit-learn pipeline, ordinal integers are passed directly to `HistGradientBoostingRegressor` without setting `categorical_features=True`. Consequently, the model treats categorical indices as ordered numeric features rather than categorical sets, relying on deep tree partitioning to isolate distinct discrete categories.

### 6.2 Numerical Preprocessing Divergence
- **Tier 1 Pipeline:** Numerical features (`duration`, `days_left`) are passed without transformation (`passthrough`), exploiting the scale-invariance of decision tree split finders.
- **Tiers 2 and 3 Pipelines:** Numerical features are standardized via `StandardScaler`:
$$z_i = \frac{x_i - \mu_j}{\sigma_j}$$

---

## 7. Machine Learning Methodology

### 7.1 HistGradientBoosting Formulation
`HistGradientBoostingRegressor` constructs an additive ensemble of $M$ regression trees minimizing squared error loss:
$$\mathcal{L}(y_i, f(x_i)) = \frac{1}{2} (y_i - f(x_i))^2$$
Continuous features are discretized into $K=256$ integer bins. In iteration $m$, the negative gradient (pseudo-residual) for each sample $i$ is calculated as:
$$g_{im} = -\left[ \frac{\partial \mathcal{L}(y_i, f(x_i))}{\partial f(x_i)} \right]_{f=f_{m-1}} = y_i - f_{m-1}(x_i)$$
Each tree partitions the binned feature space into $J_m$ terminal regions $R_{jm}$. The optimal leaf value $\gamma_{jm}$ is given by:
$$\gamma_{jm} = \frac{1}{|R_{jm}|} \sum_{x_i \in R_{jm}} g_{im}$$
The ensemble is updated with learning rate $\eta \in (0, 1]$:
$$f_m(x) = f_{m-1}(x) + \eta \sum_{j=1}^{J_m} \gamma_{jm} \mathbb{I}(x \in R_{jm})$$

### 7.2 Hyperparameter Configuration
- **Loss Function:** Squared Error (L2)
- **Learning Rate ($\eta$):** 0.10
- **Max Iterations ($M$):** 150 *(audited code evidence: 150 iterations, correcting previous draft claim of 100)*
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
To eliminate black-box opacity, AirfareIndex integrates TreeSHAP. For a prediction $\hat{y} = f(\mathbf{x})$, the Shapley attribution $\phi_j$ for feature $j$ is defined across feature subset $S \subseteq F \setminus \{j\}$ as:
$$\phi_j(\mathbf{x}) = \sum_{S \subseteq F \setminus \{j\}} \frac{|S|!(|F| - |S| - 1)!}{|F|!} \left( f_x(S \cup \{j\}) - f_x(S) \right)$$
ensuring additive efficiency:
$$\sum_{j=1}^{|F|} \phi_j(\mathbf{x}) = f(\mathbf{x}) - \mathbb{E}[f(X)]$$

### 8.2 Audited Implementation Disclosures
Code inspection of `app.py` and `explainability.py` confirms that `TreeExplainer` successfully generates local attributions for Tier 1 domestic and Tier 2 global requests. However, in Tier 3 universal SHAP execution (`app.py` lines 281 and 291–293), temporal features are passed as static defaults (`'season': 'Summer'`, `'departure_month': 6`, `'day_of_week': 2`) rather than extracting dynamic user inputs. This audited engineering limitation is documented for future refinement.

---

## 9. Uncertainty Estimation
Prediction intervals in AirfareIndex are calculated using fixed multiples of model MAE:
$$[\hat{y} - \lambda \cdot \text{MAE}, \quad \hat{y} + \lambda \cdot \text{MAE}]$$
where $\lambda = 1.25$ for Tiers 1 and 2, and $\lambda = 1.28$ for Tier 3, with width expansion when $\tau > 180$ days. 

*Statistical Reality:* These bounds represent empirical MAE-based heuristic error ranges rather than formally calibrated prediction intervals. Conformal prediction or quantile regression is required to achieve rigorous coverage guarantees.

---

## 10. Live Airfare Integration and Metasearch Hub

### 10.1 Amadeus API Architecture
The backend includes an Amadeus GDS connector (`live_api_service.py`) implementing OAuth 2.0 client credential authentication against the `v2/shopping/flight-offers` endpoint. When production API credentials are not provided in the deployment environment, the platform operates in historical ML mode. Currency conversions rely on fixed baseline exchange rates (e.g., 1 USD = ₹86.5), representing an operational constraint.

### 10.2 Commercial Metasearch Verification
The platform provides an intelligent recommendation hub linking predicted itineraries to 54 commercial booking platforms across 18 flight corridors:
- **14 Indian OTAs and Carriers:** MakeMyTrip, IndiGo, Air India, EaseMyTrip, Goibibo, ixigo, Cleartrip, Yatra, HappyEasyGo, Akbar Travels, Thomas Cook India, SpiceJet, Air India Express, Alliance Air.
- **20 International Aggregators:** Google Flights, Skyscanner, KAYAK, Momondo, Wego, Trip.com, Kiwi.com, Expedia, Priceline, CheapOair, Travelocity, Orbitz, Opodo, eDreams, Traveloka, Hopper, Mytrip, FlightNetwork, Alternative Airlines, CheapTickets.
- **20 Airline-Direct Portals:** Emirates, Qatar Airways, Etihad, Singapore Airlines, British Airways, Lufthansa, Air France, Turkish Airlines, Cathay Pacific, Thai Airways, Japan Airlines, ANA, Qantas, Malaysia Airlines, United, American, Delta, Virgin Atlantic, KLM, Air Canada.

Deep search prefilling was verified across 48 platforms, while 6 platforms maintain session-gated homepage navigation. To preserve data integrity, the system displays predicted price ranges without simulating or fabricating live airline inventory.

---

## 11. Experimental Results and Discussion

### 11.1 Tier 1: Domestic Empirical Model Performance
The domestic model was trained on 240,122 empirical observations and tested on 60,031 held-out samples. The model achieves:
- **Train MAE:** ₹2,226.14 | **Train RMSE:** ₹3,741.72 | **Train $R^2$:** 0.9728
- **Test MAE:** ₹2,257.62 | **Test RMSE:** ₹3,826.17 | **Test $R^2$:** 0.9716 (97.16%)

*Discrepancy Resolution:* An earlier application draft had hardcoded an RMSE of ₹3,719.45. Comprehensive re-evaluation confirms that the true test RMSE is ₹3,826.17, which is now standardized across documentation and source code.

### 11.2 Tier 2: Global Trunk Corridors Synthetic Performance
Evaluated on 10,000 synthetic test observations, the Tier 2 model achieves:
- **Test MAE:** ₹3,097.32 | **Test RMSE:** ₹5,338.17 | **Test $R^2$:** 0.9898
These results confirm that histogram gradient boosting effectively approximates multi-parameter generative yield heuristics, but they do not reflect actual international market accuracy.

### 11.3 Tier 3: Universal Spatial Generalization Performance
Evaluated on 20,057 test samples spanning 991 unseen route-pairs, the Tier 3 regressor yields:
- **Holdout MAE:** ₹4,342.27 | **Holdout RMSE:** ₹8,617.17 | **Holdout $R^2$:** 0.9884
This confirms that the model generalizes across coordinate-derived spatial networks on synthetic data, serving as a functional prototype for global routing architectures.

### 11.4 Comparative Algorithm Benchmarks
Evaluated on the 100,000-sample universal aviation benchmark:

| Algorithm | Test MAE (₹) | Test RMSE (₹) | Test $R^2$ | Fit Time |
| :--- | :--- | :--- | :--- | :--- |
| **Ridge Regression** | 18,450.20 | 24,890.15 | 0.2517 | 0.85 s |
| **Random Forest ($N=100$)** | 5,120.40 | 10,245.80 | 0.9595 | 48.20 s |
| **HistGradientBoosting (Selected)** | **4,342.27** | **8,617.17** | **0.9884** | **4.15 s** |

*Attribution Clarification:* This benchmark suite was conducted on the synthetic universal dataset during architecture selection, rather than the domestic dataset.

---

## 12. Limitations
1. **Synthetic International Datasets:** Tiers 2 and 3 rely on synthetic pricing equations; their evaluation reflects mathematical convergence rather than commercial fare accuracy.
2. **Geographic Constraints:** Empirical domestic coverage is restricted to six metropolitan Indian hubs and lead times up to 49 days.
3. **Heuristic Uncertainty Intervals:** Confidence bounds are calculated as fixed MAE multiples without statistical coverage calibration.
4. **Static Explainability Inputs:** Tier 3 SHAP explainer uses static seasonal attributes rather than dynamic user dates.
5. **Fixed Currency Conversions:** System employs fixed FX rates without live financial market synchronization.
6. **Airport Registry vs. Fare Coverage:** 71 airports provide geographic coordinates, not verified historical fare coverage.

---

## 13. Future Scope
1. Collecting empirical international airfare observations through authorized GDS feeds.
2. Developing calibrated prediction intervals using conformal prediction or deep quantile regression.
3. Integrating live real-time currency exchange feeds.
4. Implementing automated continuous model retraining to mitigate temporal market drift.
5. Expanding end-to-end direct ticket issuance through certified travel APIs.

---

## 14. Conclusion
This paper presented **AirfareIndex**, an aviation intelligence platform integrating supervised gradient boosting regression, local model interpretability, and commercial booking recommendations. Evaluated on 300,153 empirical Indian domestic flight records, the primary regressor achieves a verified $R^2$ of 0.9716, an MAE of ₹2,257.62, and an RMSE of ₹3,826.17. Synthetic experiments across 150,285 international flight records demonstrate high-dimensional binning scalability and spatial generalization across 991 unseen corridors. By providing full transparency regarding dataset boundaries, model configurations, and operational limitations, this research bridges academic predictive modeling with deployable aviation technology.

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
