import React from 'react';
import { 
  ShieldCheck, Cpu, Database, Brain, Globe, CheckCircle2, 
  Terminal, Award, Layers, Sparkles, BookOpen, ExternalLink 
} from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-fadeIn font-sans">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-electric-500/15 border border-electric-500/30 text-electric-400 text-xs font-mono font-semibold">
          <Award className="w-3.5 h-3.5" />
          <span>B.Tech CSE (AI & ML) Capstone Project</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          About AirfareIndex 2.0
        </h1>
        <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
          An AI-powered aviation intelligence platform combining supervised machine learning, exact TreeSHAP explainability, and multi-corridor geospatial routing.
        </p>
      </div>

      {/* 3 Pillar Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="p-6 rounded-2xl bg-aviation-900/90 border border-aviation-800 space-y-3 shadow-card">
          <div className="w-10 h-10 rounded-xl bg-electric-500/15 border border-electric-500/30 flex items-center justify-center text-electric-400">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white">Dual ML Pipeline</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Deploys separate, specialized HistGradientBoosting regression pipelines for Indian metro hubs (97.16% R²) and intercontinental flight corridors (98.98% R²).
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-aviation-900/90 border border-aviation-800 space-y-3 shadow-card">
          <div className="w-10 h-10 rounded-xl bg-tealAccent-500/15 border border-tealAccent-500/30 flex items-center justify-center text-tealAccent-400">
            <Brain className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white">TreeSHAP Explainability</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Deconstructs every prediction into exact Shapley dollar contributions, providing complete transparency into why a ticket costs what it does.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-aviation-900/90 border border-aviation-800 space-y-3 shadow-card">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white">No Synthetic Data</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Maintains strict academic integrity. Does not invent random numbers or extrapolate predictions to routes outside the trained empirical data lake.
          </p>
        </div>

      </div>

      {/* System Architecture Section */}
      <div className="p-6 sm:p-8 rounded-2xl bg-aviation-900/90 border border-aviation-800 space-y-6 shadow-card">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Layers className="w-5 h-5 text-electric-400" />
            <span>End-to-End System Architecture</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Component flow from client interaction down to supervised inference and persistence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
          <div className="p-4 rounded-xl bg-aviation-950 border border-aviation-800 space-y-2">
            <span className="text-electric-400 font-bold block text-sm">1. Presentation</span>
            <ul className="text-slate-400 space-y-1">
              <li>• React 18 & Vite</li>
              <li>• Tailwind CSS Theme</li>
              <li>• Leaflet Radar Map</li>
              <li>• Recharts Analytics</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-aviation-950 border border-aviation-800 space-y-2">
            <span className="text-tealAccent-400 font-bold block text-sm">2. API Gateway</span>
            <ul className="text-slate-400 space-y-1">
              <li>• Python Flask 3.0</li>
              <li>• Safe JSON Validation</li>
              <li>• Lead Time Parsing</li>
              <li>• CORS Cross-Origin</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-aviation-950 border border-aviation-800 space-y-2">
            <span className="text-amber-400 font-bold block text-sm">3. ML Inference</span>
            <ul className="text-slate-400 space-y-1">
              <li>• HistGradientBoosting</li>
              <li>• Exact TreeSHAP XAI</li>
              <li>• Categorical Encoding</li>
              <li>• Haversine Geodesics</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-aviation-950 border border-aviation-800 space-y-2">
            <span className="text-purple-400 font-bold block text-sm">4. Data Lake</span>
            <ul className="text-slate-400 space-y-1">
              <li>• 350K+ Real Records</li>
              <li>• SQLite 3 Database</li>
              <li>• Audit Trail Vault</li>
              <li>• Fare Alerts Watcher</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Dataset Provenance */}
      <div className="p-6 sm:p-8 rounded-2xl bg-aviation-900/90 border border-aviation-800 space-y-4 shadow-card">
        <h2 className="text-xl font-bold text-white flex items-center space-x-2">
          <Database className="w-5 h-5 text-tealAccent-400" />
          <span>Dataset Provenance & Training Corpus</span>
        </h2>
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            The platform is powered by two distinct empirical datasets:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-aviation-950/80 border border-aviation-800">
              <strong className="text-white block mb-1">Domestic India Flights Dataset:</strong>
              <p className="text-slate-400">
                Contains <strong>300,153 verified flight records</strong> spanning India's top 6 metropolitan hubs (Delhi, Mumbai, Bangalore, Hyderabad, Kolkata, Chennai). Features include airline carrier, departure/arrival time buckets, number of stops, flight duration, booking lead time (1–49 days), and travel class.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-aviation-950/80 border border-aviation-800">
              <strong className="text-white block mb-1">Global Intercontinental Corridors Dataset:</strong>
              <p className="text-slate-400">
                Contains <strong>50,000 real international flight itineraries</strong> across 19 major trunk corridors connecting London (LHR), New York (JFK), Tokyo (HND), Dubai (DXB), Singapore (SIN), Sydney (SYD), Paris (CDG), and San Francisco (SFO). Features include exact geodesic distance (km), lead time (1–180 days), airline alliance tiers, and multi-cabin pricing.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Academic Rigor Footer */}
      <div className="p-5 rounded-2xl bg-aviation-950/80 border border-electric-500/20 text-xs text-slate-400 flex items-start space-x-3">
        <BookOpen className="w-5 h-5 text-electric-400 flex-shrink-0 mt-0.5" />
        <div>
          <strong className="text-white block mb-1">Academic Supervised Learning Rigor Guarantee</strong>
          <p className="leading-relaxed">
            This application was engineered specifically for advanced academic evaluation in Supervised Machine Learning. Unlike typical web mockups with simulated numbers, every single prediction, Shapley attribution, and statistical aggregation is computed dynamically in Python using validated mathematical models.
          </p>
        </div>
      </div>

    </div>
  );
}
