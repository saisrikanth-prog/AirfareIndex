import React, { useState } from 'react';
import { 
  Plane, Menu, X, BarChart2, TrendingUp, Navigation, 
  Bell, Bookmark, Bot, Cpu, Info, Search, Sparkles, Compass 
} from 'lucide-react';

export default function Navbar({ activeTab, onSelectTab, healthStatus }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'home', name: 'Home', icon: Plane },
    { id: 'predict', name: 'Predict Fare', icon: Search },
    { id: 'compare', name: 'Compare Airlines', icon: BarChart2 },
    { id: 'routes', name: 'Explore Routes', icon: Navigation },
    { id: 'bookinghub', name: 'Booking Hub', icon: Compass, badge: '54 Sites' },
    { id: 'alerts', name: 'Fare Alerts', icon: Bell },
    { id: 'mytrips', name: 'My Trips', icon: Bookmark },
    { id: 'assistant', name: 'AI Assistant', icon: Bot, badge: 'AI' },
    { id: 'intelligence', name: 'Model Intelligence', icon: Cpu },
    { id: 'about', name: 'About', icon: Info },
  ];

  const handleTabClick = (id) => {
    onSelectTab(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isModelOnline = healthStatus?.model_loaded || healthStatus?.domestic_model_loaded;

  return (
    <header className="sticky top-0 z-50 bg-aviation-950/90 backdrop-blur-md border-b border-aviation-800/80">
      {/* Top Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo & Identity */}
          <button 
            type="button"
            onClick={() => handleTabClick('home')} 
            className="flex items-center space-x-3 group text-left focus:outline-none"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-electric-500 to-tealAccent-500 p-0.5 shadow-glow-blue transition-transform duration-300 group-hover:scale-105">
              <div className="w-full h-full bg-aviation-900 rounded-[10px] flex items-center justify-center">
                <Plane className="w-5 h-5 sm:w-6 sm:h-6 text-electric-400 -rotate-45 transition-transform duration-300 group-hover:rotate-0" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-lg sm:text-xl font-bold tracking-tight text-white font-sans">
                  Airfare<span className="text-electric-400">Index</span>
                </span>
                <span className="text-[10px] uppercase font-semibold tracking-wider bg-electric-500/20 text-electric-400 px-2 py-0.5 rounded-full border border-electric-500/30">
                  2.0 AI
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block tracking-wide">
                Global Aviation Intelligence Platform
              </p>
            </div>
          </button>

          {/* Right Status Badges & Quick Action */}
          <div className="hidden lg:flex items-center space-x-3">
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-aviation-900/90 border border-aviation-800 text-xs text-slate-300">
              <span className={`w-2 h-2 rounded-full ${isModelOnline ? 'bg-tealAccent-400 animate-pulse' : 'bg-amber-400'}`} />
              <span className="font-mono text-[11px] text-slate-300">
                {isModelOnline ? 'Dual ML: 98.98% / 97.16% R² Online' : 'Connecting ML Server...'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleTabClick('predict')}
              className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-electric-600 to-electric-500 hover:from-electric-500 hover:to-electric-400 rounded-xl shadow-glow-blue transition-all duration-200 hover:-translate-y-0.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Predict Fare</span>
            </button>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-aviation-850 text-slate-300 hover:text-white hover:bg-aviation-800 focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Horizontal 10-Module Tab Bar */}
      <div className="hidden lg:block border-t border-aviation-850/60 bg-aviation-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center space-x-1 py-1.5 overflow-x-auto scrollbar-none">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabClick(item.id)}
                  className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-electric-500 text-white font-semibold shadow-glow-blue'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-aviation-850/80'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.name}</span>
                  {item.badge && (
                    <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase ${
                      isActive ? 'bg-white/20 text-white' : 'bg-electric-500/20 text-electric-400'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-aviation-900 border-b border-aviation-800 px-4 pt-3 pb-5 space-y-1 shadow-2xl">
          <div className="pb-2 mb-2 border-b border-aviation-800/80 flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-slate-300">Aviation Navigation</span>
            <span className="font-mono text-tealAccent-400">Dual ML Online</span>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-electric-500 text-white font-semibold shadow-glow-blue'
                    : 'text-slate-300 hover:text-white hover:bg-aviation-850'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-electric-500/20 text-electric-300 font-mono">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
