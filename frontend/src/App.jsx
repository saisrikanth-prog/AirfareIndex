import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PredictionForm from './components/PredictionForm';
import PredictionResult from './components/PredictionResult';
import HowItWorks from './components/HowItWorks';
import ModelInsights from './components/ModelInsights';
import AboutProject from './components/AboutProject';
import Footer from './components/Footer';

// Page Views
import CompareAirlines from './pages/CompareAirlines';
import ExploreRoutes from './pages/ExploreRoutes';
import BookingHub from './pages/BookingHub';
import FareAlerts from './pages/FareAlerts';
import MyTrips from './pages/MyTrips';
import AIAssistant from './pages/AIAssistant';
import ModelIntelligence from './pages/ModelIntelligence';
import About from './pages/About';

import { 
  TrendingUp, BarChart2, Navigation, Bell, Bookmark, 
  Bot, Cpu, Info, Sparkles, ArrowRight, Layers, ShieldCheck, Database 
} from 'lucide-react';

// Safe JSON response parser
const parseResponseSafely = async (response) => {
  if (!response) {
    return {
      success: false,
      error: 'No response was received from the server.'
    };
  }

  let text = '';
  try {
    text = await response.text();
  } catch (readErr) {
    return {
      success: false,
      error: 'Failed to read response body from the server.'
    };
  }

  if (!text || text.trim() === '') {
    return {
      success: false,
      error: `Server returned an empty response (HTTP ${response.status} ${response.statusText || 'No Content'}).`
    };
  }

  try {
    return JSON.parse(text);
  } catch (jsonErr) {
    console.warn('Server returned non-JSON response:', text);
    if (text.includes('<html') || text.includes('<!DOCTYPE') || text.includes('<!doctype')) {
      return {
        success: false,
        error: `Server returned an HTML error page (HTTP ${response.status}). Please check Flask server logs.`
      };
    }
    return {
      success: false,
      error: `Invalid JSON response received from server (HTTP ${response.status}).`
    };
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [healthStatus, setHealthStatus] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [predictionResult, setPredictionResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Cross-tab shared state
  const [predictInitialValues, setPredictInitialValues] = useState(null);
  const [compareRoute, setCompareRoute] = useState(null);
  const [alertPreset, setAlertPreset] = useState(null);

  // Fetch health and metadata at startup
  useEffect(() => {
    const fetchSystemInfo = async () => {
      const endpoints = ['/api/health', 'http://127.0.0.1:5000/api/health'];

      for (const url of endpoints) {
        try {
          const res = await fetch(url, {
            headers: { 'Accept': 'application/json' }
          });
          const data = await parseResponseSafely(res);
          if (res.ok && data.status) {
            setHealthStatus(data);
            if (data.models?.domestic) {
              setMetrics(data.models.domestic);
            }
            return;
          }
        } catch (err) {
          // Fallback to next url
        }
      }
    };

    fetchSystemInfo();
  }, []);

  // Handle Predict Action
  const handlePredict = async (formData) => {
    setIsLoading(true);
    setErrorMessage('');
    setPredictionResult(null);

    try {
      let response;
      let usedEndpoint = '/api/predict';

      try {
        response = await fetch(usedEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(formData)
        });
      } catch (proxyErr) {
        usedEndpoint = 'http://127.0.0.1:5000/api/predict';
        response = await fetch(usedEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(formData)
        });
      }

      const data = await parseResponseSafely(response);

      if (!response.ok || !data.success) {
        if (data && (data.model_supported === false || data.unsupported_route)) {
          // Unsupported route response from backend! Set predictionResult so user sees the rich advisory
          setPredictionResult({
            ...data,
            model_supported: false,
            flight_summary: {
              source_city: formData.origin_airport?.city || formData.source_city,
              destination_city: formData.destination_airport?.city || formData.destination_city,
              origin_code: formData.origin_airport?.code || formData.origin_code,
              destination_code: formData.destination_airport?.code || formData.destination_code,
              origin_airport: formData.origin_airport,
              destination_airport: formData.destination_airport,
              departure_date: formData.departure_date,
              days_left: formData.days_left,
              airline: formData.airline,
              class: formData.class
            }
          });
          // Smooth scroll to advisory results
          setTimeout(() => {
            const resultElement = document.getElementById('results');
            if (resultElement) {
              resultElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 100);
          return;
        }
        throw new Error(data.error || `Prediction request failed with status code ${response.status}.`);
      }

      setPredictionResult(data);

      // Smooth scroll to results
      setTimeout(() => {
        const resultElement = document.getElementById('results');
        if (resultElement) {
          resultElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);

    } catch (err) {
      console.error('Prediction API Error:', err);
      if (err.name === 'TypeError' && err.message.toLowerCase().includes('fetch')) {
        setErrorMessage('Cannot connect to the Flask prediction backend. Ensure the server is active on port 5000.');
      } else {
        setErrorMessage(err.message || 'An unexpected error occurred while communicating with the prediction engine.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePredictAnother = () => {
    const predictForm = document.getElementById('predict');
    if (predictForm) {
      predictForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Cross-Navigation Handlers
  const handleCompareRoute = (flightSummary) => {
    setCompareRoute(flightSummary);
    setActiveTab('compare');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSetAlert = (flightSummary, predictedPrice) => {
    setAlertPreset({ flight_summary: flightSummary, predicted_price: predictedPrice });
    setActiveTab('alerts');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPresetForPredict = (preset) => {
    setPredictInitialValues(preset);
    setActiveTab('predict');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRouteForPredict = (corridor) => {
    setPredictInitialValues(corridor);
    setActiveTab('predict');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRouteForCompare = (corridor) => {
    setCompareRoute(corridor);
    setActiveTab('compare');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSavedRouteForPredict = (route) => {
    setPredictInitialValues({
      origin: { code: route.origin_code, city: route.origin_city, country: 'India', name: `${route.origin_city} Airport` },
      destination: { code: route.dest_code, city: route.dest_city, country: 'India', name: `${route.dest_city} Airport` },
      airline: route.preferred_airline || 'Vistara',
      class: route.travel_class || 'Economy'
    });
    setActiveTab('predict');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-aviation-950 text-slate-100 flex flex-col font-sans">
      <Navbar 
        activeTab={activeTab} 
        onSelectTab={setActiveTab} 
        healthStatus={healthStatus} 
      />

      <main className="flex-grow">
        {/* TAB 1: HOME */}
        {activeTab === 'home' && (
          <div>
            <Hero onSelectTab={setActiveTab} />

            {/* Quick Predict on Home */}
            <div className="relative">
              <PredictionForm
                onPredict={handlePredict}
                isLoading={isLoading}
                error={errorMessage}
                initialValues={predictInitialValues}
              />

              {predictionResult && (
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                  <PredictionResult
                    result={predictionResult}
                    onPredictAnother={handlePredictAnother}
                    onSelectSupportedPreset={handleSelectPresetForPredict}
                    onCompareRoute={handleCompareRoute}
                    onSetAlert={handleSetAlert}
                  />
                </div>
              )}
            </div>

            {/* Platform Capabilities Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-aviation-800/80">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <span className="text-xs font-mono uppercase tracking-wider text-electric-400 font-bold block mb-1">
                  Aviation Technology Suite
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Comprehensive Flight Intelligence Modules
                </h2>
                <p className="text-sm text-slate-400 mt-2">
                  Explore specialized aviation analysis tools powered by supervised learning and 350K+ historical flight records.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* Card 1: Compare Airlines */}
                <button
                  type="button"
                  onClick={() => { setActiveTab('compare'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="p-6 rounded-2xl bg-aviation-900/90 border border-aviation-800 hover:border-electric-500/40 transition-all text-left group shadow-card"
                >
                  <div className="w-10 h-10 rounded-xl bg-tealAccent-500/15 border border-tealAccent-500/30 flex items-center justify-center text-tealAccent-400 mb-4 group-hover:scale-110 transition-transform">
                    <BarChart2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-tealAccent-300 flex items-center justify-between">
                    <span>Compare Airlines Side-by-Side</span>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-tealAccent-400 group-hover:translate-x-1 transition-all" />
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Simultaneously evaluate all certified carriers operating on a corridor. Identify lowest fare carrier, premium spread, and ranked prices.
                  </p>
                </button>

                {/* Card 2: Explore Routes Map */}
                <button
                  type="button"
                  onClick={() => { setActiveTab('routes'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="p-6 rounded-2xl bg-aviation-900/90 border border-aviation-800 hover:border-electric-500/40 transition-all text-left group shadow-card"
                >
                  <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 mb-4 group-hover:scale-110 transition-transform">
                    <Navigation className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-sky-300 flex items-center justify-between">
                    <span>Explore Global Corridors Map</span>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-sky-400 group-hover:translate-x-1 transition-all" />
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Interactive OpenStreetMap radar map displaying great-circle geodesic flight curves, airport nodes, and haversine nautical distances.
                  </p>
                </button>

                {/* Card 3: Fare Alerts */}
                <button
                  type="button"
                  onClick={() => { setActiveTab('alerts'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="p-6 rounded-2xl bg-aviation-900/90 border border-aviation-800 hover:border-electric-500/40 transition-all text-left group shadow-card"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 group-hover:scale-110 transition-transform">
                    <Bell className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-amber-300 flex items-center justify-between">
                    <span>Smart Fare Alerts</span>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Register target price thresholds on any flight corridor. Persisted directly in SQLite for your travel planning and evaluation.
                  </p>
                </button>

                {/* Card 4: AI Assistant */}
                <button
                  type="button"
                  onClick={() => { setActiveTab('assistant'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="p-6 rounded-2xl bg-aviation-900/90 border border-aviation-800 hover:border-electric-500/40 transition-all text-left group shadow-card"
                >
                  <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-4 group-hover:scale-110 transition-transform">
                    <Bot className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-purple-300 flex items-center justify-between">
                    <span>Aviation AI Assistant</span>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Interactive conversational chatbot grounded in dataset patterns, yield management algorithms, and TreeSHAP explainability.
                  </p>
                </button>

                {/* Card 5: Model Intelligence */}
                <button
                  type="button"
                  onClick={() => { setActiveTab('intelligence'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="p-6 rounded-2xl bg-aviation-900/90 border border-aviation-800 hover:border-electric-500/40 transition-all text-left group shadow-card"
                >
                  <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-4 group-hover:scale-110 transition-transform">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-rose-300 flex items-center justify-between">
                    <span>Model Intelligence (XAI & Benchmarks)</span>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-rose-400 group-hover:translate-x-1 transition-all" />
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Academic machine learning evaluation dashboard featuring actual vs predicted scatter, residual variance, R² metrics, and Shapley game theory.
                  </p>
                </button>

                {/* Card 6: My Trips */}
                <button
                  type="button"
                  onClick={() => { setActiveTab('mytrips'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="p-6 rounded-2xl bg-aviation-900/90 border border-aviation-800 hover:border-electric-500/40 transition-all text-left group shadow-card"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition-transform">
                    <Bookmark className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-emerald-300 flex items-center justify-between">
                    <span>My Trips & Audit Trail</span>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Review your complete prediction history audit vault, access pinned corridors, and manage favorite departure hubs.
                  </p>
                </button>

              </div>
            </div>

            <HowItWorks />
            <ModelInsights metrics={metrics} />
            <AboutProject />
          </div>
        )}

        {/* TAB 2: PREDICT FARE */}
        {activeTab === 'predict' && (
          <div className="py-8">
            <PredictionForm
              onPredict={handlePredict}
              isLoading={isLoading}
              error={errorMessage}
              initialValues={predictInitialValues}
            />

            {predictionResult && (
              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                <PredictionResult
                  result={predictionResult}
                  onPredictAnother={handlePredictAnother}
                  onSelectSupportedPreset={handleSelectPresetForPredict}
                  onCompareRoute={handleCompareRoute}
                  onSetAlert={handleSetAlert}
                />
              </div>
            )}
          </div>
        )}

        {/* TAB 3: COMPARE AIRLINES */}
        {activeTab === 'compare' && (
          <CompareAirlines 
            initialRoute={compareRoute} 
            onSelectPresetForPredict={handleSelectPresetForPredict} 
          />
        )}

        {/* TAB 5: EXPLORE ROUTES */}
        {activeTab === 'routes' && (
          <ExploreRoutes 
            onSelectRouteForPredict={handleSelectRouteForPredict} 
            onSelectRouteForCompare={handleSelectRouteForCompare} 
          />
        )}

        {/* TAB 5.5: BOOKING HUB */}
        {activeTab === 'bookinghub' && <BookingHub />}

        {/* TAB 6: FARE ALERTS */}
        {activeTab === 'alerts' && <FareAlerts initialAlertData={alertPreset} />}

        {/* TAB 7: MY TRIPS */}
        {activeTab === 'mytrips' && (
          <MyTrips onSelectSavedRouteForPredict={handleSelectSavedRouteForPredict} />
        )}

        {/* TAB 8: AI ASSISTANT */}
        {activeTab === 'assistant' && <AIAssistant />}

        {/* TAB 9: MODEL INTELLIGENCE */}
        {activeTab === 'intelligence' && <ModelIntelligence metrics={metrics} />}

        {/* TAB 10: ABOUT */}
        {activeTab === 'about' && <About />}
      </main>

      <Footer onSelectTab={setActiveTab} />
    </div>
  );
}
