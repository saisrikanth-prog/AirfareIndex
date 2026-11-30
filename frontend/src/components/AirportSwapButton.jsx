import React, { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';

export default function AirportSwapButton({ onSwap, disabled = false, className = '' }) {
  const [rotated, setRotated] = useState(false);

  const handleClick = (e) => {
    e.preventDefault();
    if (disabled || !onSwap) return;
    setRotated(true);
    onSwap();
    setTimeout(() => setRotated(false), 300);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      title="Swap origin and destination airports"
      aria-label="Swap origin and destination airports"
      className={`p-3 rounded-xl bg-aviation-850 hover:bg-aviation-800 border border-aviation-700/80 hover:border-electric-400 text-slate-300 hover:text-white transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-electric-400/20 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
    >
      <ArrowLeftRight 
        className={`w-5 h-5 transition-transform duration-300 ${
          rotated ? 'rotate-180 text-electric-400' : 'text-slate-400'
        }`} 
      />
    </button>
  );
}
