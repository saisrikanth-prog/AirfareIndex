import React, { useEffect, useState } from 'react';
import { Clock, Info, CheckCircle2, Globe, Shield, Sparkles } from 'lucide-react';
import { estimateFlightDuration } from '../utils/flightDuration';

export default function FlightDurationEstimator({
  origin,
  destination,
  onChangeDuration,
  label = 'Estimated Average Flight Time',
  id = 'flight_duration'
}) {
  const [showTooltip, setShowTooltip] = useState(false);
  const estimation = estimateFlightDuration(origin, destination);

  // Notify parent of decimal hours whenever estimation updates
  useEffect(() => {
    if (onChangeDuration && estimation && estimation.hoursDecimal > 0) {
      onChangeDuration(estimation.hoursDecimal);
    }
  }, [origin?.code, destination?.code, estimation.hoursDecimal]);

  const hasRoute = origin && destination && origin.code !== destination.code;

  return (
    <div className="space-y-2 relative">
      {/* Label and Info Badge */}
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="block text-sm font-semibold text-slate-200">
          {label}
        </label>
        
        {hasRoute && (
          <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded-full border flex items-center space-x-1 ${
            estimation.isEmpirical 
              ? 'bg-tealAccent-500/10 text-tealAccent-400 border-tealAccent-500/30' 
              : 'bg-aviation-800 text-slate-400 border-aviation-700'
          }`}>
            {estimation.isEmpirical ? (
              <>
                <CheckCircle2 className="w-2.5 h-2.5 text-tealAccent-400" />
                <span>Empirical Average</span>
              </>
            ) : (
              <>
                <Globe className="w-2.5 h-2.5 text-slate-400" />
                <span>Haversine Estimated</span>
              </>
            )}
          </span>
        )}
      </div>

      {/* Read-Only Display Container */}
      <div
        className="relative flex items-center min-h-[58px] px-4 py-2.5 rounded-xl bg-aviation-900/90 border border-aviation-700/80 cursor-default shadow-sm select-none"
      >
        <Clock className="w-5 h-5 text-tealAccent-400 flex-shrink-0 mr-3" />

        <div className="flex-grow min-w-0">
          {hasRoute ? (
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-base font-bold text-white tracking-wide font-mono">
                  {estimation.formatted}
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-aviation-800 text-tealAccent-300 border border-aviation-700">
                  {estimation.hoursDecimal} hrs ML
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate flex items-center space-x-2">
                <span>{estimation.distanceKm?.toLocaleString()} km great-circle distance</span>
                <span>•</span>
                <span className="text-slate-500">Auto-calculated</span>
              </div>
            </div>
          ) : (
            <div className="text-sm text-slate-500">
              Select origin and destination to estimate flight time
            </div>
          )}
        </div>

        {/* Small Info Button */}
        <button
          type="button"
          onClick={() => setShowTooltip(!showTooltip)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-aviation-800 transition-colors ml-2"
          title="Flight duration calculation methodology"
          aria-label="Flight duration calculation methodology"
        >
          <Info className="w-4 h-4 text-electric-400" />
        </button>
      </div>

      {/* Methodology Popover / Tooltip */}
      {showTooltip && (
        <div className="absolute left-0 right-0 top-full mt-2 z-50 p-4 rounded-xl bg-aviation-900 border border-aviation-700 shadow-card-elevated backdrop-blur-xl text-xs text-slate-300 space-y-2 animate-fadeIn">
          <div className="flex items-center justify-between pb-1 border-b border-aviation-800">
            <span className="font-semibold text-white flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-electric-400" />
              <span>Aviation Flight Time Estimation</span>
            </span>
            <button
              type="button"
              onClick={() => setShowTooltip(false)}
              className="text-slate-400 hover:text-white text-[11px] font-mono"
            >
              ✕ Close
            </button>
          </div>

          <p className="leading-relaxed text-slate-400">
            <strong>Methodology:</strong> {estimation.methodology}.
          </p>
          <p className="leading-relaxed text-slate-400">
            <strong>Notice:</strong> This is a documented, estimated average flight duration based on historical corridor dynamics and great-circle aircraft routing. It is not an actual airline timetable. The numerical value (<code className="text-tealAccent-400 font-mono">{estimation.hoursDecimal} hrs</code>) is passed directly to the supervised machine learning regression pipeline as feature <code className="text-electric-300 font-mono">duration</code>.
          </p>
        </div>
      )}
    </div>
  );
}
