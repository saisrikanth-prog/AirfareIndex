import React from 'react';
import { Plane, GraduationCap, ShieldCheck, Heart, Sparkles } from 'lucide-react';

export default function Footer({ onSelectTab }) {
  const handleNav = (tabId) => {
    if (onSelectTab) {
      onSelectTab(tabId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-aviation-950 border-t border-aviation-800/80 pt-16 pb-12 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-aviation-800/80">
          
          {/* Brand & Mission */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric-500 to-tealAccent-500 p-0.5 shadow-glow-blue">
                <div className="w-full h-full bg-aviation-900 rounded-[10px] flex items-center justify-center">
                  <Plane className="w-5 h-5 text-electric-400 -rotate-45" />
                </div>
              </div>
              <div>
                <span className="text-xl font-bold tracking-tight text-white font-sans block">
                  Airfare<span className="text-electric-400">Index</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                  2.0 AI Aviation Intelligence
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              AI-Powered Aviation Intelligence Platform combining dual supervised machine learning pipelines, exact TreeSHAP local explainability, and multi-corridor geospatial route optimization.
            </p>

            <div className="inline-flex items-center space-x-2 text-xs text-slate-300 bg-aviation-900 px-3 py-1.5 rounded-lg border border-aviation-800">
              <GraduationCap className="w-4 h-4 text-tealAccent-400" />
              <span>B.Tech CSE (AI & ML) Capstone Project</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Aviation Intelligence Suite
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button type="button" onClick={() => handleNav('predict')} className="hover:text-white transition-colors">
                  Predict Fare (Dual Engine)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('compare')} className="hover:text-white transition-colors">
                  Compare Airlines Side-by-Side
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('routes')} className="hover:text-white transition-colors">
                  Explore Global Routes Radar
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('bookinghub')} className="hover:text-white transition-colors">
                  Flight Booking Comparison Hub (54 Portals)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('alerts')} className="hover:text-white transition-colors">
                  Smart Fare Alerts
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('mytrips')} className="hover:text-white transition-colors">
                  My Trips & Prediction Audit
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('assistant')} className="hover:text-white transition-colors">
                  Grounded AI Assistant
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('intelligence')} className="hover:text-white transition-colors">
                  Model Intelligence (XAI & Benchmarks)
                </button>
              </li>
            </ul>
          </div>

          {/* Technology Credits */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Technology Stack
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Python 3.12 Flask RESTful Engine • Scikit-Learn HistGradientBoostingRegressor • TreeSHAP Local Feature Attribution • React 18 & Vite • Tailwind CSS • Leaflet Radar Maps • Recharts Data Visualizations • SQLite Database.
            </p>
            <div className="pt-2 text-[11px] font-mono text-tealAccent-400 space-y-1">
              <div>• Domestic India Model: 97.16% R² (300K rows)</div>
              <div>• Global Corridors Model: 98.98% R² (50K rows)</div>
              <div>• Grounded in 350,153 empirical records</div>
            </div>
          </div>

        </div>

        {/* Academic Disclaimer & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p className="text-center md:text-left">
            Academic Supervised Machine Learning Capstone. All predictions computed dynamically via real trained models.
          </p>

          <p className="font-mono text-[11px]">
            &copy; {new Date().getFullYear()} AirfareIndex 2.0. All rights reserved.
          </p>
        </div>

      </div>
    </footer>
  );
}
