import React, { useEffect, useState } from 'react';
import { 
  CheckCircle, Clock, RotateCcw, AlertTriangle, Layers, Cpu, Globe, Calendar, 
  ArrowRight, ShieldAlert, Sparkles, Navigation, BarChart2, Bell, Bookmark, BookmarkCheck,
  TrendingUp, Compass, Award, ArrowUpRight, ExternalLink, ShieldCheck, CheckCircle2
} from 'lucide-react';
import ExplainableAI from './ExplainableAI';
import { BOOKING_PLATFORMS, getPlatformsByCategory } from '../data/bookingPlatforms';

// Helper for default future date
const getDefaultFutureDateString = (daysOffset = 14) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export default function PredictionResult({ 
  result, 
  onPredictAnother, 
  onSelectSupportedPreset,
  onCompareRoute,
  onSetAlert
}) {
  if (!result) return null;

  const {
    success = true,
    model_supported = true,
    model_tier = "Tier 3: Universal Spatial Generalization Engine",
    model_used = "Universal Spatial Generalization Engine v3.0",
    model_type = "UNIVERSAL",
    predicted_price,
    currency = 'INR',
    flight_summary,
    spatial_profile,
    uncertainty_interval,
    forecasting_horizon,
    reliability_classification,
    disclaimer
  } = result;

  // Animated counter effect for price
  const [displayPrice, setDisplayPrice] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [savingRoute, setSavingRoute] = useState(false);
  const [bookingCategory, setBookingCategory] = useState('all');

  useEffect(() => {
    setIsSaved(false);
  }, [result]);

  const handleSaveRoute = async () => {
    if (isSaved || savingRoute || !flight_summary) return;
    setSavingRoute(true);
    try {
      const payload = {
        origin_code: flight_summary.origin_code || 'DEL',
        origin_city: flight_summary.origin_city || flight_summary.source_city || 'Delhi',
        dest_code: flight_summary.destination_code || 'BOM',
        dest_city: flight_summary.dest_city || flight_summary.destination_city || 'Mumbai',
        preferred_airline: flight_summary.airline,
        travel_class: flight_summary.class,
        notes: `Saved from prediction: ₹${Math.round(predicted_price)}`
      };
      const res = await fetch('/api/saved-routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setIsSaved(true);
      }
    } catch (e) {
      console.error("Save route error:", e);
    } finally {
      setSavingRoute(false);
    }
  };

  useEffect(() => {
    if (!predicted_price || isNaN(predicted_price)) {
      setDisplayPrice(0);
      return;
    }

    let start = 0;
    const end = Math.round(predicted_price);
    if (end === 0) {
      setDisplayPrice(0);
      return;
    }
    const duration = 1000;
    const increment = Math.max(1, Math.floor(end / 35));
    const stepTime = Math.max(15, Math.floor(duration / (end / increment)));

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setDisplayPrice(end);
        clearInterval(timer);
      } else {
        setDisplayPrice(start);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [predicted_price, model_supported]);

  const formatINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '0.00';
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 2,
      minimumFractionDigits: 2
    }).format(val);
  };

  // --- CASE 1: PREDICTION SUCCESS ---
  if (success && (model_supported || predicted_price > 0)) {
    const isTier1 = model_type === 'DOMESTIC';
    const isTier2 = model_type === 'GLOBAL';
    const isTier3 = model_type === 'UNIVERSAL';

    const originCode = flight_summary?.origin_code || 'DEL';
    const destCode = flight_summary?.destination_code || 'BOM';
    const originCity = flight_summary?.origin_city || flight_summary?.source_city || originCode;
    const destCity = flight_summary?.dest_city || flight_summary?.destination_city || destCode;

    const distanceKm = flight_summary?.distance_km || spatial_profile?.distance_km;
    const distanceNm = flight_summary?.distance_nm || spatial_profile?.distance_nm;
    const durationHrs = flight_summary?.duration || spatial_profile?.estimated_duration;
    const routeType = flight_summary?.route_type || spatial_profile?.route_type || 'Commercial Flight';

    return (
      <div id="results" className="mt-12 transition-all duration-500 animate-fadeIn">
        <div className="relative overflow-hidden rounded-2xl p-6 sm:p-10 bg-gradient-to-br from-aviation-900 via-aviation-850 to-aviation-900 border-2 border-electric-500/40 shadow-glow-blue">
          
          {/* Decorative ambient glows */}
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 rounded-full bg-electric-500/10 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-72 h-72 rounded-full bg-tealAccent-500/10 blur-3xl pointer-events-none" />

          {/* Top Header Badge */}
          <div className="flex flex-wrap items-center justify-between pb-6 border-b border-aviation-800 gap-3">
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                isTier1 ? 'bg-tealAccent-500/20 border-tealAccent-400/40 text-tealAccent-400' :
                isTier2 ? 'bg-electric-500/20 border-electric-400/40 text-electric-400' :
                'bg-purple-500/20 border-purple-400/40 text-purple-400'
              }`}>
                {isTier1 ? <CheckCircle className="w-5 h-5" /> :
                 isTier2 ? <Globe className="w-5 h-5" /> :
                 <Compass className="w-5 h-5" />}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-xs font-mono uppercase tracking-wider font-bold ${
                    isTier1 ? 'text-tealAccent-400' :
                    isTier2 ? 'text-electric-400' :
                    'text-purple-400'
                  }`}>
                    {model_tier}
                  </span>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-aviation-950 border border-aviation-800 text-slate-300 font-mono">
                    {isTier1 ? '🇮🇳 Indian Metro Hubs' :
                     isTier2 ? '🌐 Primary International Trunk' :
                     '🌍 Worldwide Spatial Generalization'}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-aviation-800/80 border border-aviation-700 text-slate-400 font-mono">
                    {routeType}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 block mt-0.5">
                  Supervised HistGradientBoostingRegressor • {model_used}
                </span>
              </div>
            </div>

            {/* Forecasting Horizon Tag */}
            {forecasting_horizon && (
              <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-aviation-950/80 border border-aviation-800 text-xs font-mono text-slate-300">
                <Clock className="w-3.5 h-3.5 text-electric-400" />
                <span>{forecasting_horizon.label} ({flight_summary?.days_left}d)</span>
              </div>
            )}
          </div>

          {/* Main Price Highlight Banner */}
          <div className="py-8 sm:py-10 text-center relative">
            <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-400 block mb-2">
              Estimated Airfare
            </span>
            <div className="flex items-baseline justify-center space-x-2">
              <span className="text-3xl sm:text-4xl font-bold text-electric-400">₹</span>
              <span className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-white tracking-tight font-mono">
                {formatINR(displayPrice || predicted_price)}
              </span>
              <span className="text-sm font-mono text-slate-400 self-end mb-2">{currency}</span>
            </div>

            {/* Prediction Uncertainty Interval Card */}
            {uncertainty_interval && (
              <div className="mt-4 inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-aviation-950/80 border border-electric-500/30 text-xs sm:text-sm font-mono text-slate-300">
                <span className="text-slate-400">Validated Interval:</span>
                <span className="text-electric-300 font-bold">
                  ₹{formatINR(uncertainty_interval.lower_bound)} – ₹{formatINR(uncertainty_interval.upper_bound)}
                </span>
                <span className="text-[10px] text-slate-400 hidden sm:inline">
                  (±₹{formatINR(uncertainty_interval.empirical_mae)} empirical bound)
                </span>
              </div>
            )}

            <p className="text-xs text-slate-400 mt-3 max-w-xl mx-auto">
              Point estimate computed from empirical spatial-flight dynamics, lead time yield management curves, and cabin multipliers.
            </p>
          </div>

          {/* Route & Operational Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-6 border-t border-aviation-800">
            
            {/* Card 1: Route */}
            <div className="p-3.5 rounded-xl bg-aviation-950/80 border border-aviation-800">
              <span className="text-[11px] text-slate-400 block">Flight Corridor</span>
              <span className="text-sm font-semibold text-white mt-1 block truncate">
                {originCode} → {destCode}
              </span>
              <span className="text-[10px] text-slate-400 block truncate">
                {originCity} to {destCity}
              </span>
            </div>

            {/* Card 2: Airline */}
            <div className="p-3.5 rounded-xl bg-aviation-950/80 border border-aviation-800">
              <span className="text-[11px] text-slate-400 block">Carrier</span>
              <span className="text-sm font-semibold text-white mt-1 block truncate">
                {flight_summary?.airline}
              </span>
            </div>

            {/* Card 3: Travel Class */}
            <div className="p-3.5 rounded-xl bg-aviation-950/80 border border-aviation-800">
              <span className="text-[11px] text-slate-400 block">Travel Class</span>
              <span className={`text-sm font-semibold mt-1 block ${
                flight_summary?.class === 'Business' ? 'text-amber-400' :
                flight_summary?.class === 'First' ? 'text-purple-400' :
                flight_summary?.class === 'Premium Economy' ? 'text-sky-400' : 'text-slate-200'
              }`}>
                {flight_summary?.class}
              </span>
            </div>

            {/* Card 4: Stops */}
            <div className="p-3.5 rounded-xl bg-aviation-950/80 border border-aviation-800">
              <span className="text-[11px] text-slate-400 block">Stops</span>
              <span className="text-sm font-semibold text-white mt-1 block capitalize font-mono">
                {flight_summary?.stops?.replace('_', ' ')}
              </span>
            </div>

            {/* Card 5: Duration */}
            <div className="p-3.5 rounded-xl bg-aviation-950/80 border border-aviation-800">
              <span className="text-[11px] text-slate-400 block">Flight Duration</span>
              <span className="text-sm font-semibold text-white mt-1 block font-mono">
                {durationHrs} hrs
              </span>
              {distanceKm && (
                <span className="text-[10px] text-slate-400 block font-mono">
                  {Math.round(distanceKm).toLocaleString()} km
                </span>
              )}
            </div>

            {/* Card 6: Lead Time */}
            <div className="p-3.5 rounded-xl bg-aviation-950/80 border border-aviation-800">
              <span className="text-[11px] text-slate-400 block">Booking Lead Time</span>
              <span className="text-sm font-semibold text-tealAccent-400 mt-1 block font-mono">
                {flight_summary?.days_left} days
              </span>
              <span className="text-[10px] text-slate-400 block truncate">
                {flight_summary?.departure_date}
              </span>
            </div>

          </div>

          {/* Reliability & Evidence Card */}
          {reliability_classification && (
            <div className="mt-4 p-4 rounded-xl bg-aviation-950/60 border border-aviation-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-300 gap-3">
              <div className="flex items-start space-x-2.5">
                <Award className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white block">{reliability_classification.tier}</span>
                  <span className="text-[11px] text-slate-400">{reliability_classification.evidence}</span>
                </div>
              </div>
              {forecasting_horizon && (
                <div className="text-[11px] text-slate-400 self-end sm:self-center font-mono">
                  Horizon: <strong className="text-slate-200">{forecasting_horizon.category}</strong>
                </div>
              )}
            </div>
          )}

          {/* Explainable AI: TreeSHAP Feature Attributions */}
          {result?.shap_explanation && (
            <ExplainableAI
              explanation={result.shap_explanation}
              predictedPrice={predicted_price}
              currency={currency}
            />
          )}

          {/* Book on Official Platforms Section */}
          <div className="mt-8 pt-6 border-t border-aviation-800/80">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <Compass className="w-4 h-4 text-electric-400" />
                  <h3 className="text-base font-bold text-white tracking-tight">
                    Book on Official Platforms (54 Verified Portals)
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Pre-filled search links for <strong className="text-slate-200">{originCode} → {destCode}</strong> on <strong className="text-slate-200">{flight_summary?.departure_date || 'selected date'}</strong> ({flight_summary?.class || 'Economy'}).
                </p>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-1 bg-aviation-950/80 p-1 rounded-xl border border-aviation-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => setBookingCategory('all')}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    bookingCategory === 'all'
                      ? 'bg-electric-600 text-white font-medium shadow-glow-blue'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All (54)
                </button>
                <button
                  type="button"
                  onClick={() => setBookingCategory('indian')}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    bookingCategory === 'indian'
                      ? 'bg-electric-600 text-white font-medium shadow-glow-blue'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Indian (14)
                </button>
                <button
                  type="button"
                  onClick={() => setBookingCategory('international')}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    bookingCategory === 'international'
                      ? 'bg-electric-600 text-white font-medium shadow-glow-blue'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Global (20)
                </button>
                <button
                  type="button"
                  onClick={() => setBookingCategory('airlineDirect')}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    bookingCategory === 'airlineDirect'
                      ? 'bg-electric-600 text-white font-medium shadow-glow-blue'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Airlines (20)
                </button>
              </div>
            </div>

            {/* Quick Platform Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {getPlatformsByCategory(bookingCategory).slice(0, 6).map((platform) => {
                const targetUrl = platform.buildUrl(
                  originCode, 
                  destCode, 
                  flight_summary?.departure_date || getDefaultFutureDateString(14), 
                  flight_summary?.class || 'Economy'
                );
                const hasDeepPrefill = platform.supportsPrefillRoute && platform.supportsPrefillDate;

                return (
                  <div
                    key={platform.id}
                    className="p-3.5 rounded-xl bg-aviation-950/70 border border-aviation-800/90 hover:border-electric-500/40 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center space-x-2">
                          <span className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${platform.color || 'from-electric-500 to-tealAccent-500'}`} />
                          <span className="text-xs font-bold text-white group-hover:text-electric-300 transition-colors">
                            {platform.name}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">
                          {platform.country}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 line-clamp-1 mb-2.5">
                        {platform.category}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-aviation-850 flex items-center justify-between gap-2">
                      <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                        hasDeepPrefill 
                          ? 'bg-tealAccent-500/10 text-tealAccent-300 border border-tealAccent-500/20' 
                          : 'bg-aviation-900 text-slate-400 border border-aviation-800'
                      }`}>
                        {hasDeepPrefill ? 'Prefilled' : 'Official Portal'}
                      </span>

                      <a
                        href={targetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-white bg-aviation-800 hover:bg-electric-600 transition-colors"
                      >
                        <span>Search</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center space-x-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-tealAccent-400" />
                <span>Zero fabricated prices • Direct verified official search links</span>
              </span>
              <span className="font-mono text-slate-400">
                Showing top portals ({getPlatformsByCategory(bookingCategory).length} total available)
              </span>
            </div>
          </div>

          {/* Connected Action Toolbar */}
          <div className="mt-8 pt-6 border-t border-aviation-800/80 flex flex-wrap items-center justify-center gap-3">
            {onCompareRoute && (
              <button
                type="button"
                onClick={() => onCompareRoute(flight_summary)}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl font-medium text-xs sm:text-sm text-electric-300 bg-electric-500/10 hover:bg-electric-500/20 border border-electric-500/30 transition-all duration-200"
              >
                <BarChart2 className="w-4 h-4 text-electric-400" />
                <span>Compare Airlines on this Route</span>
              </button>
            )}

            {onSetAlert && (
              <button
                type="button"
                onClick={() => onSetAlert(flight_summary, predicted_price)}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl font-medium text-xs sm:text-sm text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition-all duration-200"
              >
                <Bell className="w-4 h-4 text-amber-400" />
                <span>Create Fare Alert</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSaveRoute}
              disabled={isSaved || savingRoute}
              className={`inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl font-medium text-xs sm:text-sm border transition-all duration-200 ${
                isSaved 
                  ? 'bg-tealAccent-500/20 text-tealAccent-300 border-tealAccent-500/40 cursor-default'
                  : 'bg-aviation-800 hover:bg-aviation-750 text-slate-200 border-aviation-700 hover:border-slate-500'
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="w-4 h-4 text-tealAccent-400" />
                  <span>Route Saved to Trips</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4 text-slate-400" />
                  <span>{savingRoute ? 'Saving...' : 'Save to My Trips'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onPredictAnother}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl font-medium text-xs sm:text-sm text-slate-300 bg-aviation-850 hover:bg-aviation-800 border border-aviation-750 transition-all duration-200"
            >
              <RotateCcw className="w-4 h-4 text-slate-400" />
              <span>Predict Another</span>
            </button>
          </div>

          {/* Official Disclaimer */}
          <div className="mt-6 p-4 rounded-xl bg-aviation-950/90 border border-aviation-800 flex items-start space-x-3 text-xs text-slate-400">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-slate-300">Model Scope Notice:</strong> {disclaimer || "Scientific fare prediction generated from historical flight pricing data. Actual airline ticket prices may vary based on dynamic inventory and fuel surcharges."}
            </p>
          </div>

        </div>
      </div>
    );
  }

  // --- CASE 2: ERROR OR OUT-OF-SCOPE ADVISORY ---
  return (
    <div id="results" className="mt-12 transition-all duration-500 animate-fadeIn">
      <div className="relative overflow-hidden rounded-2xl p-6 sm:p-10 bg-gradient-to-br from-aviation-950 via-aviation-900 to-aviation-950 border-2 border-amber-500/40 shadow-card-elevated">
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center flex-shrink-0">
            <ShieldAlert className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Prediction Request Limitation</h3>
            <p className="text-sm text-slate-300 mt-1 leading-relaxed">
              {result.error || "Unable to generate prediction for the selected parameters. Please check your origin and destination airports."}
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={onPredictAnother}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl font-medium text-sm text-white bg-electric-600 hover:bg-electric-500 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Modify Flight Parameters</span>
          </button>
        </div>
      </div>
    </div>
  );
}
