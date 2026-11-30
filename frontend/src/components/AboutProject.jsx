import React from 'react';
import { BookOpen, AlertCircle, CheckCircle, Code2, Layers, GraduationCap } from 'lucide-react';

export default function AboutProject() {
  const techStack = [
    { category: 'Frontend', items: ['React 18', 'Vite 5', 'Tailwind CSS', 'Lucide React', 'Recharts'] },
    { category: 'Backend', items: ['Python 3.12', 'Flask 3', 'Flask-CORS', 'RESTful API'] },
    { category: 'Machine Learning', items: ['Scikit-learn 1.6.1', 'HistGradientBoostingRegressor', 'ColumnTransformer', 'OrdinalEncoder', 'Joblib'] },
    { category: 'Data & Runtime', items: ['Pandas 3.1', 'NumPy 2.5', '300,153 Records Dataset'] }
  ];

  return (
    <section id="about" className="py-20 md:py-28 bg-aviation-900/60 relative border-t border-aviation-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-aviation-850 border border-electric-500/30 text-xs font-semibold text-electric-400 mb-3">
            <GraduationCap className="w-4 h-4 text-electric-400" />
            <span>Academic Project Specification</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            About AirfareIndex
          </h2>
          <p className="text-base sm:text-lg text-slate-300 mt-3 leading-relaxed">
            Supervised learning project developed for B.Tech Computer Science & Engineering (AI & ML).
          </p>
        </div>

        {/* 2x2 Grid of Key Project Facets */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          
          {/* Box 1: Problem Statement */}
          <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-aviation-800 shadow-card-elevated">
            <div className="w-10 h-10 rounded-xl bg-electric-500/10 border border-electric-500/20 flex items-center justify-center mb-4">
              <BookOpen className="w-5 h-5 text-electric-400" />
            </div>
            <h3 className="text-lg font-bold text-white">The Problem Addressed</h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-2.5 leading-relaxed">
              Airline ticket pricing is notoriously volatile, driven by multi-variable revenue management systems that adjust prices based on booking lead time, seat availability, peak flight windows, stopovers, and competitor behavior. Travelers frequently encounter steep price fluctuations and lack objective baseline estimates to assess if a quoted airfare represents fair market value.
            </p>
          </div>

          {/* Box 2: Supervised Learning Approach */}
          <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-aviation-800 shadow-card-elevated">
            <div className="w-10 h-10 rounded-xl bg-tealAccent-500/10 border border-tealAccent-500/20 flex items-center justify-center mb-4">
              <Layers className="w-5 h-5 text-tealAccent-400" />
            </div>
            <h3 className="text-lg font-bold text-white">The Supervised Learning Approach</h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-2.5 leading-relaxed">
              AirfareIndex approaches price estimation as a continuous regression problem on historical flight pricing observations. By employing a trained <code className="text-tealAccent-300">HistGradientBoostingRegressor</code> within an end-to-end Scikit-learn Pipeline, the model learns complex non-linear interactions across 9 key features, achieving a 97.16% R² coefficient on hold-out evaluation data.
            </p>
          </div>

          {/* Box 3: Dataset Overview */}
          <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-aviation-800 shadow-card-elevated">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center mb-4">
              <CheckCircle className="w-5 h-5 text-sky-400" />
            </div>
            <h3 className="text-lg font-bold text-white">Dataset Overview</h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-2.5 leading-relaxed">
              Trained on approximately 300,153 flight booking records across India's premier metropolitan routes (Delhi, Mumbai, Bangalore, Kolkata, Hyderabad, Chennai). Features encompass 6 major domestic carriers (Air India, AirAsia, GO FIRST, Indigo, SpiceJet, Vistara), departure/arrival windows, stop frequency, flight duration, and booking lead times ranging from 1 to 49 days.
            </p>
          </div>

          {/* Box 4: Project Limitations */}
          <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-aviation-800 shadow-card-elevated">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4">
              <AlertCircle className="w-5 h-5 text-amber-400" />
            </div>
            <h3 className="text-lg font-bold text-white">Engineering Limitations</h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-2.5 leading-relaxed">
              This application is an academic predictive tool based strictly on historical pricing distributions. It does not integrate live Global Distribution Systems (GDS) or airline reservation APIs, and does not provide real-time seat inventory. Predictions reflect historical statistical baselines and may diverge from live flash sales or emergency peak travel demand.
            </p>
          </div>

        </div>

        {/* Technology Stack Grid */}
        <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-aviation-800">
          <div className="flex items-center space-x-2 mb-6">
            <Code2 className="w-5 h-5 text-electric-400" />
            <h3 className="text-lg font-bold text-white">Full-Stack Technology Architecture</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {techStack.map((stack) => (
              <div key={stack.category} className="p-4 rounded-xl bg-aviation-950/70 border border-aviation-800">
                <span className="text-xs font-mono font-semibold uppercase text-electric-400 block mb-3">
                  {stack.category}
                </span>
                <ul className="space-y-1.5">
                  {stack.items.map((item) => (
                    <li key={item} className="text-xs text-slate-300 flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-tealAccent-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
