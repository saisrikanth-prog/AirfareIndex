import os

tex_path = r'C:\Users\padal\.gemini\antigravity\scratch\airfareindex\scratch\AirfareIndex_IEEE_Source.tex'

with open(tex_path, 'r', encoding='utf-8') as f:
    text = f.read()

old_tikz = text[text.find(r'\begin{tikzpicture}'):text.find(r'\end{tikzpicture}')+16]

new_tikz = r'''\begin{tikzpicture}[
    node distance=0.8cm and 1.1cm,
    block/.style={rectangle, draw=blue!75, fill=blue!5, thick, rounded corners, minimum height=0.85cm, text centered, font=\small},
    clientblock/.style={rectangle, draw=teal!80, fill=teal!5, thick, rounded corners, minimum height=0.85cm, text centered, font=\small},
    mlblock/.style={rectangle, draw=purple!80, fill=purple!5, thick, rounded corners, minimum height=0.85cm, text centered, font=\small},
    dbblock/.style={cylinder, draw=orange!80, fill=orange!5, thick, shape border rotate=90, minimum height=1.0cm, minimum width=1.4cm, text centered, align=center, font=\small},
    hubblock/.style={rectangle, draw=emerald!80!black, fill=emerald!5, thick, rounded corners, minimum height=0.85cm, text centered, font=\small},
    arrow/.style={-{Stealth[length=2.2mm]}, thick, draw=slate!80}
]
    % Tier 1: Client Layer
    \node (ui) [clientblock, text width=3.3cm] {\textbf{React.js Client Interface}\\Airport Search, Date Picker, Cabin Class, Responsive UI};
    \node (viz) [clientblock, below=0.8cm of ui, text width=3.3cm] {\textbf{Visualization Modules}\\Interactive Explanations, Airline Comparator, Corridor Maps};

    % Tier 2: Gateway & Service Layer
    \node (flask) [block, right=1.2cm of ui, text width=3.3cm] {\textbf{Flask REST API Gateway}\\Endpoint Routing, Sanitization, CORS Preflight, Health Checks};
    \node (service) [block, below=0.8cm of flask, text width=3.3cm] {\textbf{Prediction Engine}\\Model Dispatcher, Feature Transformation, Uncertainty Bounds};

    % Tier 3: ML & Explainability Layer
    \node (model) [mlblock, right=1.2cm of flask, text width=3.5cm] {\textbf{HistGradientBoosting}\\$M=100$ Iterations, 256 Bins, Learning Rate $\eta=0.1$};
    \node (shap) [mlblock, below=0.8cm of model, text width=3.5cm] {\textbf{TreeSHAP XAI Engine}\\Exact Local Attribution, Base Value Offset, Factor Ranker};

    % Tier 4: Persistence & External Ecosystem
    \node (db) [dbblock, below=0.7cm of service] {\textbf{SQLite Audit DB}\\History, Fare Alerts};
    \node (hub) [clientblock, right=1.0cm of shap, text width=2.4cm] {\textbf{Booking Hub}\\54 Tested OTAs \& Direct Portals};

    % Inter-tier Connections
    \draw [arrow] ($(ui.east)+(0,0.18)$) -- node[above, font=\scriptsize] {HTTP POST (JSON)} ($(flask.west)+(0,0.18)$);
    \draw [arrow] ($(flask.west)+(0,-0.18)$) -- node[below, font=\scriptsize] {JSON Response} ($(ui.east)+(0,-0.18)$);
    \draw [arrow] (ui) -- node[left, font=\scriptsize] {Render} (viz);
    \draw [arrow] (flask) -- node[right, font=\scriptsize] {Dispatch} (service);
    \draw [arrow] (service.north east) -- node[above, sloped, font=\scriptsize] {Inference} (model.south west);
    \draw [arrow] (service) -- node[above, font=\scriptsize] {Attribution} (shap);
    \draw [arrow] (service) -- node[right, font=\scriptsize] {Audit Log} (db);
    \draw [arrow] (shap) -- node[above, font=\scriptsize] {Verified Link} (hub);

\end{tikzpicture}'''

text = text.replace(old_tikz, new_tikz)

with open(tex_path, 'w', encoding='utf-8') as f:
    f.write(text)

print("Updated TikZ architecture with separated clean arrows.")
