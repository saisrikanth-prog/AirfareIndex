import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Cpu, Award, TrendingUp, AlertCircle, FileText, CheckCircle2, ShieldCheck, HelpCircle, Globe, Layers } from 'lucide-react';

export default function ModelInsights({ metrics }) {
  const [activeModelTab, setActiveModelTab] = useState('global');

  // Algorithm comparison benchmark figures
  const algorithmComparison = [
    { name: 'HistGradientBoosting', r2: 98.98, mae: 3097, color: '#38BDF8', highlight: true },
    { name: 'Random Forest', r2: 98.34, mae: 3705, color: '#2563EB', highlight: false },
    { name: 'Ridge Regression', r2: 17.25, mae: 34509, color: '#64748B', highlight: false }
  ];

  return (
    <section id="model-insights" className="py-20 md:py-28 bg-aviation-950 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-aviation-850 border border-electric-500/30 text-xs font-semibold text-electric-400 mb-3">
            <Award className="w-3.5 h-3.5" />
            <span>Supervised Learning Multi-Model Architecture</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Dual-Model Performance & Insights
          </h2>
          <p className="text-base sm:text-lg text-slate-300 mt-3 leading-relaxed">
            Comparative regression evaluation metrics across the Global Airfare Regressor and the Domestic India Engine.
          </p>
        </div>

        {/* Model Switcher Tabs */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex p-1.5 rounded-2xl bg-aviation-900 border border-aviation-800 shadow-card-elevated">
            <button
              type="button"
              onClick={() => setActiveModelTab('global')}
              className={`flex items-center space-x-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeModelTab === 'global'
                  ? 'bg-electric-600 text-white shadow-glow-blue'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>Global Airfare Model (R²: 98.98%)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveModelTab('domestic')}
              className={`flex items-center space-x-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeModelTab === 'domestic'
                  ? 'bg-tealAccent-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Domestic India Model (R²: 97.16%)</span>
            </button>
          </div>
        </div>

        {/* Metric Cards */}
        {activeModelTab === 'global' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {/* Global Card 1: Algorithm */}
            <div className="glass-panel p-6 rounded-2xl border border-aviation-800 shadow-card-elevated">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold uppercase tracking-wider">Top Algorithm</span>
                <Cpu className="w-4 h-4 text-electric-400" />
              </div>
              <h3 className="text-lg font-bold text-white font-mono leading-tight">
                HistGradientBoosting
              </h3>
              <p className="text-xs text-slate-400 mt-2">
                Evaluated against Random Forest and Ridge on 50,000 multi-corridor international flights.
              </p>
              <div className="mt-4 pt-3 border-t border-aviation-800 text-[11px] text-electric-400 flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" />
                <span>12 Predictive Features Pipeline</span>
              </div>
            </div>

            {/* Global Card 2: R² Score */}
            <div className="glass-panel p-6 rounded-2xl border border-aviation-800 shadow-card-elevated">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold uppercase tracking-wider">R² Coefficient</span>
                <TrendingUp className="w-4 h-4 text-electric-400" />
              </div>
              <div className="flex items-baseline space-x-2">
                <h3 className="text-3xl sm:text-4xl font-extrabold text-electric-400 font-mono">
                  98.98%
                </h3>
                <span className="text-xs text-slate-400 font-mono">(0.9898)</span>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Explains nearly 99% of pricing variance across worldwide routes and booking lead times.
              </p>
              <div className="mt-4 pt-3 border-t border-aviation-800 text-[11px] text-slate-300">
                Lead times: 1 to 180 days
              </div>
            </div>

            {/* Global Card 3: MAE */}
            <div className="glass-panel p-6 rounded-2xl border border-aviation-800 shadow-card-elevated">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold uppercase tracking-wider">Mean Absolute Error</span>
                <FileText className="w-4 h-4 text-sky-400" />
              </div>
              <div className="flex items-baseline space-x-1">
                <span className="text-xl font-bold text-sky-400">₹</span>
                <h3 className="text-3xl sm:text-4xl font-extrabold text-white font-mono">
                  3,097.32
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Average absolute error across international long-haul and regional test flights.
              </p>
              <div className="mt-4 pt-3 border-t border-aviation-800 text-[11px] text-slate-400">
                Linear Average Error Magnitude
              </div>
            </div>

            {/* Global Card 4: RMSE */}
            <div className="glass-panel p-6 rounded-2xl border border-aviation-800 shadow-card-elevated">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold uppercase tracking-wider">Root Mean Squared Error</span>
                <AlertCircle className="w-4 h-4 text-purple-400" />
              </div>
              <div className="flex items-baseline space-x-1">
                <span className="text-xl font-bold text-purple-400">₹</span>
                <h3 className="text-3xl sm:text-4xl font-extrabold text-white font-mono">
                  5,338.17
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Quadratic error metric reflecting variance in high-fare business and first class suites.
              </p>
              <div className="mt-4 pt-3 border-t border-aviation-800 text-[11px] text-slate-400">
                Penalizes extreme outliers
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {/* Domestic Card 1 */}
            <div className="glass-panel p-6 rounded-2xl border border-aviation-800 shadow-card-elevated">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold uppercase tracking-wider">Algorithm</span>
                <Cpu className="w-4 h-4 text-tealAccent-400" />
              </div>
              <h3 className="text-lg font-bold text-white font-mono leading-tight">
                HistGradientBoosting
              </h3>
              <p className="text-xs text-slate-400 mt-2">
                Trained on 300,153 historical domestic flight records across 6 major Indian metros.
              </p>
              <div className="mt-4 pt-3 border-t border-aviation-800 text-[11px] text-tealAccent-400 flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" />
                <span>9-Feature Supervised Pipeline</span>
              </div>
            </div>

            {/* Domestic Card 2 */}
            <div className="glass-panel p-6 rounded-2xl border border-aviation-800 shadow-card-elevated">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold uppercase tracking-wider">R² Coefficient</span>
                <TrendingUp className="w-4 h-4 text-tealAccent-400" />
              </div>
              <div className="flex items-baseline space-x-2">
                <h3 className="text-3xl sm:text-4xl font-extrabold text-tealAccent-400 font-mono">
                  97.16%
                </h3>
                <span className="text-xs text-slate-400 font-mono">(0.9716)</span>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Variance explained across 6 Indian metro hubs (DEL, BOM, BLR, HYD, CCU, MAA).
              </p>
              <div className="mt-4 pt-3 border-t border-aviation-800 text-[11px] text-slate-300">
                Lead times: 1 to 49 days
              </div>
            </div>

            {/* Domestic Card 3 */}
            <div className="glass-panel p-6 rounded-2xl border border-aviation-800 shadow-card-elevated">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold uppercase tracking-wider">Mean Absolute Error</span>
                <FileText className="w-4 h-4 text-sky-400" />
              </div>
              <div className="flex items-baseline space-x-1">
                <span className="text-xl font-bold text-sky-400">₹</span>
                <h3 className="text-3xl sm:text-4xl font-extrabold text-white font-mono">
                  2,257.62
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Average rupee error on domestic flight holdout test set.
              </p>
              <div className="mt-4 pt-3 border-t border-aviation-800 text-[11px] text-slate-400">
                Linear Average Deviation
              </div>
            </div>

            {/* Domestic Card 4 */}
            <div className="glass-panel p-6 rounded-2xl border border-aviation-800 shadow-card-elevated">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold uppercase tracking-wider">Root Mean Squared Error</span>
                <AlertCircle className="w-4 h-4 text-electric-400" />
              </div>
              <div className="flex items-baseline space-x-1">
                <span className="text-xl font-bold text-electric-400">₹</span>
                <h3 className="text-3xl sm:text-4xl font-extrabold text-white font-mono">
                  3,826.17
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Quadratic penalization of last-minute domestic fare surges.
              </p>
              <div className="mt-4 pt-3 border-t border-aviation-800 text-[11px] text-slate-400">
                Penalizes peak festival surges
              </div>
            </div>
          </div>
        )}

        {/* Deep Dive & Algorithm Comparison Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Academic Rigor & Architectural Distinction */}
          <div className="lg:col-span-7 glass-panel p-6 sm:p-8 rounded-2xl border border-aviation-800 space-y-6">
            <h3 className="text-xl font-bold text-white flex items-center space-x-2">
              <HelpCircle className="w-5 h-5 text-electric-400" />
              <span>Regression Methodology & Smart Selection</span>
            </h3>

            <div className="space-y-4 text-xs sm:text-sm text-slate-300">
              <div className="p-4 rounded-xl bg-aviation-950/80 border border-aviation-800">
                <h4 className="font-bold text-white text-sm">
                  1. Smart Backend Model Selector
                </h4>
                <p className="mt-2 text-slate-300 leading-relaxed text-xs">
                  When a flight is queried, the Flask backend inspects the route origin and destination. If the corridor is represented in the <strong>Global Airfare Model</strong> (e.g. London ↔ Mumbai, Dubai ↔ Singapore, New York ↔ London), inference routes to the global pipeline. Otherwise, if the pair belongs to the <strong>6 Indian metropolitan hubs</strong>, it routes to the domestic model. Unrepresented routes receive a transparent out-of-domain safeguard notice.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-aviation-950/80 border border-aviation-800">
                <h4 className="font-bold text-white text-sm">
                  2. Algorithm Comparison & Selection
                </h4>
                <p className="mt-2 text-slate-300 leading-relaxed text-xs">
                  During development of the Global Model, three distinct regression algorithms were trained on the identical 80/20 train/test split. <strong>HistGradientBoosting</strong> achieved the highest R² score (<strong>98.98%</strong>) and lowest MAE (<strong>₹3,097.32</strong>), outperforming Random Forest (98.34%) and Linear Ridge (17.25%), confirming the strong non-linear interaction between booking lead times and flight distances.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-aviation-950/80 border border-aviation-800">
                <h4 className="font-bold text-white text-sm">
                  3. Safe Categorical Encoding & No Data Leakage
                </h4>
                <p className="mt-2 text-slate-300 leading-relaxed text-xs">
                  All categorical features are encoded using <code className="text-electric-300">OrdinalEncoder(handle_unknown='use_encoded_value', unknown_value=-1)</code> within an isolated <code className="text-electric-300">ColumnTransformer</code> pipeline. Preprocessors were strictly fit on training data only to prevent data leakage.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Algorithm Benchmark Bar Chart */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-panel p-6 rounded-2xl border border-aviation-800">
              <h4 className="text-base font-bold text-white mb-2">
                Algorithm Comparison (R² Score)
              </h4>
              <p className="text-xs text-slate-400 mb-6">
                Evaluated performance across candidate algorithms on the 10,000-sample test set.
              </p>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={algorithmComparison} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1C2541" />
                    <XAxis 
                      dataKey="name" 
                      stroke="#94A3B8" 
                      tick={{ fill: '#CBD5E1', fontSize: 11 }} 
                    />
                    <YAxis 
                      domain={[0, 100]}
                      stroke="#94A3B8" 
                      tick={{ fill: '#CBD5E1', fontSize: 11 }}
                      tickFormatter={(val) => `${val}%`}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0B132B', borderColor: '#2563EB', borderRadius: '8px' }}
                      labelStyle={{ color: '#F8FAFC', fontWeight: 'bold' }}
                      formatter={(val) => [`${val}%`, 'R² Score']}
                    />
                    <Bar dataKey="r2" radius={[8, 8, 0, 0]}>
                      {algorithmComparison.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 pt-4 border-t border-aviation-800 text-xs space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span className="font-semibold text-sky-400">1. HistGradientBoosting:</span>
                  <span className="font-mono">R² = 98.98% | MAE = ₹3,097</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>2. Random Forest:</span>
                  <span className="font-mono">R² = 98.34% | MAE = ₹3,705</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>3. Ridge Regression:</span>
                  <span className="font-mono">R² = 17.25% | MAE = ₹34,509</span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
