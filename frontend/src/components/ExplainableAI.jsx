import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine 
} from 'recharts';
import { 
  Brain, TrendingUp, TrendingDown, HelpCircle, Layers, CheckCircle2, 
  Sparkles, ArrowRight, Info, Sliders, ChevronDown, ChevronUp 
} from 'lucide-react';

export default function ExplainableAI({ explanation, predictedPrice, currency = 'INR' }) {
  const [showAllFeatures, setShowAllFeatures] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState(null);

  if (!explanation || !explanation.contributions || explanation.contributions.length === 0) {
    return null;
  }

  const {
    base_value = 0,
    predicted_value = predictedPrice,
    contributions = [],
    narrative = '',
    methodology = 'TreeSHAP (Exact Tree Polynomial Attribution)'
  } = explanation;

  const netImpact = predicted_value - base_value;
  const isCheaperThanBase = netImpact < 0;

  // Format currency
  const formatINR = (val) => {
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0,
      minimumFractionDigits: 0
    }).format(Math.round(val));
  };

  // Prepare data for horizontal bar chart
  // Top 7 features by default, or all if expanded
  const displayContributions = showAllFeatures ? contributions : contributions.slice(0, 7);

  const chartData = displayContributions.map((item) => ({
    name: item.label,
    userValue: item.user_value,
    impact: item.shap_value,
    absImpact: item.abs_impact,
    direction: item.direction,
    feature: item.feature
  }));

  // Custom chart tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const isPositive = data.impact >= 0;
      return (
        <div className="bg-aviation-950 border border-aviation-700/80 p-3 rounded-xl shadow-xl text-xs max-w-xs font-sans">
          <p className="font-semibold text-white mb-1">{data.name}</p>
          <p className="text-slate-400 mb-1">
            Input: <span className="text-electric-300 font-mono font-medium">{data.userValue || 'N/A'}</span>
          </p>
          <div className="flex items-center space-x-1.5 pt-1 border-t border-aviation-800">
            <span className={isPositive ? 'text-amber-400 font-semibold' : 'text-tealAccent-400 font-semibold'}>
              {isPositive ? `+₹${formatINR(data.impact)}` : `-₹${formatINR(Math.abs(data.impact))}`}
            </span>
            <span className="text-slate-400">
              {isPositive ? '(increases fare)' : '(reduces fare)'}
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="mt-8 pt-8 border-t border-aviation-800/80">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-electric-500/15 border border-electric-400/30 flex items-center justify-center">
            <Brain className="w-5 h-5 text-electric-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-white tracking-tight">
                Explainable AI: Price Decision Decomposition
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-electric-500/20 text-electric-300 border border-electric-500/30 font-semibold">
                TreeSHAP
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Exact mathematical feature attribution computed on gradient boosted trees
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono text-slate-400 bg-aviation-950 px-3 py-1.5 rounded-lg border border-aviation-800">
          <Layers className="w-3.5 h-3.5 text-electric-400" />
          <span>Local Attribution: Sum(SHAP) = Pred - Base</span>
        </div>
      </div>

      {/* Baseline vs Prediction Comparison Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        {/* Baseline */}
        <div className="p-4 rounded-xl bg-aviation-950/80 border border-aviation-800/80">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Market Baseline Fare (E[f(x)])</span>
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" title="Expected dataset average before taking specific flight attributes into account" />
          </div>
          <div className="text-xl font-bold font-mono text-slate-200">
            ₹{formatINR(base_value)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Average market reference price</p>
        </div>

        {/* Total Net Shift */}
        <div className={`p-4 rounded-xl border ${
          isCheaperThanBase 
            ? 'bg-tealAccent-500/10 border-tealAccent-500/30' 
            : 'bg-amber-500/10 border-amber-500/30'
        }`}>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className={isCheaperThanBase ? 'text-tealAccent-300 font-medium' : 'text-amber-300 font-medium'}>
              Total Net Shift (Δ)
            </span>
            {isCheaperThanBase ? (
              <TrendingDown className="w-4 h-4 text-tealAccent-400" />
            ) : (
              <TrendingUp className="w-4 h-4 text-amber-400" />
            )}
          </div>
          <div className={`text-xl font-bold font-mono ${
            isCheaperThanBase ? 'text-tealAccent-400' : 'text-amber-400'
          }`}>
            {isCheaperThanBase ? `-₹${formatINR(Math.abs(netImpact))}` : `+₹${formatINR(netImpact)}`}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {isCheaperThanBase ? 'Savings relative to average flight' : 'Premium above average flight'}
          </p>
        </div>

        {/* Final Predicted Fare */}
        <div className="p-4 rounded-xl bg-aviation-950/80 border border-electric-500/30 shadow-glow-blue/20">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Final Supervised Output</span>
            <Sparkles className="w-3.5 h-3.5 text-electric-400" />
          </div>
          <div className="text-xl font-bold font-mono text-electric-400">
            ₹{formatINR(predicted_value)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Exact sum of baseline + all SHAP drivers</p>
        </div>
      </div>

      {/* AI Narrative Box */}
      {narrative && (
        <div className="mb-6 p-4 rounded-xl bg-aviation-950/90 border border-electric-500/20 text-slate-300 text-xs sm:text-sm leading-relaxed flex items-start space-x-3">
          <Sparkles className="w-5 h-5 text-electric-400 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-white block mb-0.5">Automated Explainability Summary</span>
            <p className="text-slate-300 text-xs leading-normal">{narrative}</p>
          </div>
        </div>
      )}

      {/* Horizontal Bar Chart (Attribution Waterfall) */}
      <div className="p-5 rounded-xl bg-aviation-950/90 border border-aviation-800 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-semibold text-white flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-electric-400" />
              <span>Feature Impact Breakdown (SHAP Values)</span>
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Green/Teal bars reduce the ticket fare; Amber/Red bars increase the ticket fare.
            </p>
          </div>

          <div className="flex items-center space-x-4 text-xs">
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded bg-tealAccent-500" />
              <span className="text-slate-300">Discount Factor (-)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded bg-amber-500" />
              <span className="text-slate-300">Premium Factor (+)</span>
            </div>
          </div>
        </div>

        <div className="h-64 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={chartData}
              margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
            >
              <XAxis 
                type="number" 
                stroke="#64748b" 
                tickFormatter={(val) => `₹${formatINR(val)}`}
                fontSize={11}
              />
              <YAxis 
                type="category" 
                dataKey="name" 
                stroke="#94a3b8" 
                width={130}
                fontSize={11}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine x={0} stroke="#475569" strokeWidth={1.5} />
              <Bar dataKey="impact" radius={[4, 4, 4, 4]}>
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.impact >= 0 ? '#f59e0b' : '#14b8a6'} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Feature Attribution Table */}
      <div className="overflow-x-auto rounded-xl border border-aviation-800 bg-aviation-950/60">
        <table className="w-full text-left text-xs">
          <thead className="bg-aviation-900/80 text-slate-400 border-b border-aviation-800">
            <tr>
              <th className="py-2.5 px-3.5 font-medium">Feature</th>
              <th className="py-2.5 px-3.5 font-medium">Selected Value</th>
              <th className="py-2.5 px-3.5 font-medium text-right">SHAP Contribution</th>
              <th className="py-2.5 px-3.5 font-medium text-center">Direction</th>
              <th className="py-2.5 px-3.5 font-medium text-right">Relative Influence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-aviation-850">
            {displayContributions.map((item, idx) => {
              const maxAbs = contributions[0]?.abs_impact || 1;
              const pct = Math.min(100, Math.round((item.abs_impact / maxAbs) * 100));
              const isPositive = item.shap_value >= 0;

              return (
                <tr key={idx} className="hover:bg-aviation-900/50 transition-colors">
                  <td className="py-2.5 px-3.5 font-medium text-white">
                    {item.label}
                  </td>
                  <td className="py-2.5 px-3.5 font-mono text-electric-300">
                    {item.user_value || '—'}
                  </td>
                  <td className={`py-2.5 px-3.5 font-mono text-right font-semibold ${
                    isPositive ? 'text-amber-400' : 'text-tealAccent-400'
                  }`}>
                    {isPositive ? `+₹${formatINR(item.shap_value)}` : `-₹${formatINR(Math.abs(item.shap_value))}`}
                  </td>
                  <td className="py-2.5 px-3.5 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-medium ${
                      isPositive 
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                        : 'bg-tealAccent-500/20 text-tealAccent-300 border border-tealAccent-500/30'
                    }`}>
                      {isPositive ? 'Pushes Fare Up' : 'Reduces Fare'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <div className="w-16 h-1.5 rounded-full bg-aviation-800 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${isPositive ? 'bg-amber-400' : 'bg-tealAccent-400'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-mono text-slate-400 text-[10px] w-7 text-right">{pct}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Expand/Collapse Button if features > 7 */}
      {contributions.length > 7 && (
        <div className="mt-3 text-center">
          <button
            type="button"
            onClick={() => setShowAllFeatures(!showAllFeatures)}
            className="inline-flex items-center space-x-1.5 text-xs text-electric-400 hover:text-electric-300 font-medium py-1 px-3 rounded-lg hover:bg-aviation-900 transition-colors"
          >
            {showAllFeatures ? (
              <>
                <span>Show Fewer Features</span>
                <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                <span>Show All {contributions.length} Feature Attributions</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
