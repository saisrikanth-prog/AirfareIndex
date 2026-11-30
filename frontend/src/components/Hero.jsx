import React from 'react';
import { ArrowRight, Sparkles, Database, Layers, CheckCircle2, Shield, Compass, Navigation } from 'lucide-react';

export default function Hero({ onSelectTab }) {
  const handleNav = (tabId) => {
    if (onSelectTab) {
      onSelectTab(tabId);
    } else {
      const el = document.getElementById(tabId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };
  return (
    <section id="home" className="relative pt-12 pb-20 md:pt-20 md:pb-32 overflow-hidden bg-gradient-to-b from-aviation-950 via-aviation-900 to-aviation-950">
      {/* Subtle Aviation Background Grid & Radar Rings */}
      <div className="absolute inset-0 opacity-15 pointer-events-none">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full border border-electric-500/20" />
        <div className="absolute -top-20 -left-20 w-[440px] h-[440px] rounded-full border border-electric-400/25" />
        <div className="absolute top-1/2 -right-40 w-[700px] h-[700px] rounded-full border border-tealAccent-500/15" />
        <div 
          className="w-full h-full"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(56, 189, 248, 0.15) 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Heading & Value Prop */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8 text-center lg:text-left">
            
            {/* Tagline Badge */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-aviation-850/90 border border-electric-500/30 text-xs sm:text-sm text-electric-400 shadow-glow-blue">
              <Sparkles className="w-4 h-4 text-tealAccent-400" />
              <span className="font-medium tracking-wide">
                Smarter Flight Price Predictions. Better Travel Decisions.
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.12]">
              Know Your Flight Fare <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-electric-400 via-sky-300 to-tealAccent-300 bg-clip-text text-transparent">
                Before You Fly.
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              Estimate airfare using supervised machine learning and historical flight pricing patterns.
              Understand how airlines, route duration, stops, class, and booking lead time shape ticket costs across India.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleNav('predict')}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-7 py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-electric-600 to-electric-500 hover:from-electric-500 hover:to-electric-400 shadow-glow-blue transition-all duration-200 transform hover:-translate-y-0.5 text-base"
              >
                <span>Predict Your Fare</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleNav('compare')}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl font-semibold text-tealAccent-300 bg-tealAccent-500/10 hover:bg-tealAccent-500/20 border border-tealAccent-500/30 transition-all duration-200 text-base"
              >
                <Compass className="w-4 h-4 text-tealAccent-400" />
                <span>Compare Airlines</span>
              </button>

              <button
                type="button"
                onClick={() => handleNav('routes')}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl font-semibold text-slate-200 bg-aviation-850 hover:bg-aviation-800 border border-aviation-700 hover:border-slate-500 transition-all duration-200 text-base"
              >
                <Navigation className="w-4 h-4 text-electric-400" />
                <span>Explore Global Routes</span>
              </button>
            </div>

            {/* Academic & Non-Live Clarity Note */}
            <div className="flex items-center justify-center lg:justify-start space-x-2 text-xs text-slate-400 pt-2">
              <Shield className="w-3.5 h-3.5 text-tealAccent-400 flex-shrink-0" />
              <span>
                Academic ML model for Supervised Learning course. Predictions are based on historical pricing data (no live airline APIs).
              </span>
            </div>
          </div>

          {/* Right Column: Aviation Telemetry Dashboard Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Outer Glow Card */}
              <div className="glass-panel p-6 sm:p-8 rounded-2xl shadow-card-elevated relative overflow-hidden border border-electric-500/25">
                
                {/* Header of Visual */}
                <div className="flex items-center justify-between pb-4 border-b border-aviation-800/80">
                  <div className="flex items-center space-x-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-tealAccent-400 animate-ping" />
                    <span className="text-xs font-mono font-semibold text-slate-300 uppercase tracking-wider">
                      Flight Pricing Telemetry
                    </span>
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-aviation-800 text-electric-400">
                    HIST-GRADIENT-BOOST
                  </span>
                </div>

                {/* Animated Flight Route Graphic */}
                <div className="my-6 relative p-4 rounded-xl bg-aviation-950/70 border border-aviation-800">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span className="font-semibold text-white">DEL (Delhi)</span>
                    <span className="font-mono text-tealAccent-400">Non-Stop • 2h 15m</span>
                    <span className="font-semibold text-white">BOM (Mumbai)</span>
                  </div>

                  {/* Flight Vector Graphic */}
                  <div className="relative h-12 flex items-center justify-center">
                    <div className="absolute w-full h-[2px] bg-gradient-to-r from-electric-500/30 via-electric-400 to-tealAccent-400/30 dashed" />
                    <div className="absolute left-[54%] -translate-y-1/2 top-1/2 flex items-center justify-center w-8 h-8 rounded-full bg-electric-500 text-white shadow-glow-blue animate-pulse">
                      <Navigation className="w-4 h-4 rotate-90" />
                    </div>
                  </div>

                  {/* Sample Fare Predict Preview */}
                  <div className="flex items-center justify-between pt-2 border-t border-aviation-800/60 text-xs">
                    <span className="text-slate-400">Benchmark Fare</span>
                    <span className="text-base font-bold text-white font-mono">₹7,631.63</span>
                  </div>
                </div>

                {/* Key Metric Highlights in visual */}
                <div className="grid grid-cols-2 gap-3 text-left">
                  <div className="p-3 rounded-lg bg-aviation-900/80 border border-aviation-800">
                    <span className="text-[11px] text-slate-400 block">Model Algorithm</span>
                    <span className="text-xs font-semibold text-slate-200 font-mono">HistGradientBoosting</span>
                  </div>
                  <div className="p-3 rounded-lg bg-aviation-900/80 border border-aviation-800">
                    <span className="text-[11px] text-slate-400 block">Test R² Score</span>
                    <span className="text-xs font-semibold text-tealAccent-400 font-mono">97.16% Variance</span>
                  </div>
                </div>

                {/* Live Model Badge */}
                <div className="mt-4 pt-3 border-t border-aviation-800/80 flex items-center justify-between text-xs text-slate-400">
                  <span>Trained Features: 9 Input Dimensions</span>
                  <span className="text-emerald-400 flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" /> Ready
                  </span>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Below the Hero: Three Concise Highlights */}
        <div className="mt-16 sm:mt-24 pt-10 border-t border-aviation-800/80">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            
            {/* Highlight 1 */}
            <div className="p-6 rounded-2xl bg-aviation-900/70 border border-aviation-800/90 hover:border-electric-500/40 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-electric-500/10 border border-electric-500/20 flex items-center justify-center mb-4">
                <Database className="w-6 h-6 text-electric-400" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-mono">300K+</h3>
              <p className="text-sm font-semibold text-slate-200 mt-1">Historical Flight Records</p>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Extensive domestic Indian flight pricing dataset (approx. 300,153 records) capturing airline dynamics and price shifts.
              </p>
            </div>

            {/* Highlight 2 */}
            <div className="p-6 rounded-2xl bg-aviation-900/70 border border-aviation-800/90 hover:border-electric-500/40 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-tealAccent-500/10 border border-tealAccent-500/20 flex items-center justify-center mb-4">
                <Layers className="w-6 h-6 text-tealAccent-400" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-mono">9 Features</h3>
              <p className="text-sm font-semibold text-slate-200 mt-1">Prediction Attributes</p>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Evaluates airline, route, departure/arrival windows, stops, duration, travel class, and booking lead time.
              </p>
            </div>

            {/* Highlight 3 */}
            <div className="p-6 rounded-2xl bg-aviation-900/70 border border-aviation-800/90 hover:border-electric-500/40 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6 text-sky-400" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-mono">97.16%</h3>
              <p className="text-sm font-semibold text-slate-200 mt-1">R² Score in Model Evaluation</p>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                High coefficient of determination achieved by HistGradientBoostingRegressor on the hold-out evaluation set.
              </p>
            </div>

          </div>
          
          <div className="text-center mt-4">
            <span className="text-[11px] text-slate-500 tracking-wide uppercase">
              Notice: The statistics above reflect model training and evaluation benchmarks, not real-time flight inventory.
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}
