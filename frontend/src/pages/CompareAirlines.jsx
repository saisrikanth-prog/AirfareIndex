import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell 
} from 'recharts';
import { 
  BarChart2, ArrowRight, DollarSign, Award, CheckCircle2, TrendingDown, 
  Sparkles, RefreshCw, AlertCircle, Plane, Calendar, Layers, Sliders, 
  ChevronRight, Clock, ShieldAlert, Navigation 
} from 'lucide-react';
import AirportSearch from '../components/AirportSearch';
import DatePicker from '../components/DatePicker';
import FlightDurationEstimator from '../components/FlightDurationEstimator';
import AirportSwapButton from '../components/AirportSwapButton';
import { AIRPORTS, DEFAULT_ORIGIN, DEFAULT_DESTINATION } from '../data/airports';

// Helper for default date
const getDefaultDateString = (daysOffset = 14) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export default function CompareAirlines({ onSelectPresetForPredict, initialRoute }) {
  const [originAirport, setOriginAirport] = useState(DEFAULT_ORIGIN);
  const [destinationAirport, setDestinationAirport] = useState(DEFAULT_DESTINATION);
  const [departureDate, setDepartureDate] = useState(getDefaultDateString(14));
  const [travelClass, setTravelClass] = useState('Economy');
  const [flightDuration, setFlightDuration] = useState(2.15);

  const [comparisonResult, setComparisonResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationWarning, setValidationWarning] = useState('');

  // Pre-fill from initialRoute if passed from Predict tab or Map
  useEffect(() => {
    if (initialRoute) {
      if (initialRoute.origin && typeof initialRoute.origin === 'object') {
        const found = AIRPORTS.find(a => a.code === initialRoute.origin.code) || initialRoute.origin;
        setOriginAirport(found);
      } else if (initialRoute.origin_code) {
        const foundOrig = AIRPORTS.find(a => a.code === initialRoute.origin_code) || {
          code: initialRoute.origin_code,
          city: initialRoute.source_city || initialRoute.origin_city || initialRoute.origin_code,
          country: initialRoute.origin_country || 'India',
          name: `${initialRoute.source_city || initialRoute.origin_city || initialRoute.origin_code} Airport`
        };
        setOriginAirport(foundOrig);
      }

      if (initialRoute.destination && typeof initialRoute.destination === 'object') {
        const found = AIRPORTS.find(a => a.code === initialRoute.destination.code) || initialRoute.destination;
        setDestinationAirport(found);
      } else if (initialRoute.dest_code || initialRoute.destination_code) {
        const code = initialRoute.dest_code || initialRoute.destination_code;
        const foundDest = AIRPORTS.find(a => a.code === code) || {
          code: code,
          city: initialRoute.dest_city || initialRoute.destination_city || code,
          country: initialRoute.dest_country || 'India',
          name: `${initialRoute.dest_city || initialRoute.destination_city || code} Airport`
        };
        setDestinationAirport(foundDest);
      }
      if (initialRoute.class) setTravelClass(initialRoute.class);
      if (initialRoute.departure_date) setDepartureDate(initialRoute.departure_date);
      setComparisonResult(null);
      setError('');
      setValidationWarning('');
    }
  }, [initialRoute]);

  // Handle Airport Swap
  const handleSwapAirports = () => {
    const temp = originAirport;
    setOriginAirport(destinationAirport);
    setDestinationAirport(temp);
    setComparisonResult(null);
    setValidationWarning('');
    setError('');
  };

  const handleCompare = async (e) => {
    if (e) e.preventDefault();
    setValidationWarning('');
    setError('');

    if (!originAirport || !destinationAirport) {
      setValidationWarning('Please select both Origin and Destination airports.');
      return;
    }
    if (originAirport.code === destinationAirport.code) {
      setValidationWarning('Origin and Destination airports cannot be identical. Please select different airports.');
      return;
    }

    setIsLoading(true);
    setComparisonResult(null);

    try {
      // Send both complete selected airport objects and standard fields
      const payload = {
        origin_airport: {
          code: originAirport.code,
          city: originAirport.city,
          country: originAirport.country,
          latitude: originAirport.lat,
          longitude: originAirport.lng
        },
        destination_airport: {
          code: destinationAirport.code,
          city: destinationAirport.city,
          country: destinationAirport.country,
          latitude: destinationAirport.lat,
          longitude: destinationAirport.lng
        },
        origin_code: originAirport.code,
        destination_code: destinationAirport.code,
        dest_code: destinationAirport.code,
        origin_city: originAirport.city,
        destination_city: destinationAirport.city,
        dest_city: destinationAirport.city,
        departure_date: departureDate,
        class: travelClass,
        stops: 'zero',
        duration: flightDuration
      };

      const res = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to compare airlines for this route.');
      }
      setComparisonResult(data);
    } catch (err) {
      console.error('Comparison error:', err);
      setError(err.message || 'Unable to execute airline comparison for this corridor.');
    } finally {
      setIsLoading(false);
    }
  };

  // Quick Preset Handlers
  const loadPreset = (origCode, destCode) => {
    const orig = AIRPORTS.find(a => a.code === origCode);
    const dest = AIRPORTS.find(a => a.code === destCode);
    if (orig) setOriginAirport(orig);
    if (dest) setDestinationAirport(dest);
    setComparisonResult(null);
    setError('');
    setValidationWarning('');
  };

  const formatINR = (val) => {
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0,
      minimumFractionDigits: 0
    }).format(Math.round(val || 0));
  };

  const carriers = comparisonResult?.comparison || [];
  const lowest = comparisonResult?.lowest_fare;
  const highest = comparisonResult?.highest_fare;
  const spread = comparisonResult?.price_spread || 0;
  const spreadPct = comparisonResult?.spread_percentage || '0%';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-aviation-800">
        <div>
          <div className="flex items-center space-x-2 text-electric-400 text-xs font-mono uppercase tracking-wider font-semibold mb-1">
            <BarChart2 className="w-4 h-4" />
            <span>Multi-Carrier Evaluator</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Compare Airline Fares on Identical Routes
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Simultaneously evaluate all certified carriers operating on your route under identical travel dates, estimated flight duration, and cabin class.
          </p>
        </div>

        {/* Quick Corridor Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 font-mono">Popular Corridors:</span>
          {[
            { label: '🇬🇧 LHR ↔ 🇮🇳 BOM', orig: 'LHR', dest: 'BOM' },
            { label: '🇮🇳 DEL ↔ 🇮🇳 BOM', orig: 'DEL', dest: 'BOM' },
            { label: '🇸🇬 SIN ↔ 🇦🇺 SYD', orig: 'SIN', dest: 'SYD' },
            { label: '🇦🇪 DXB ↔ 🇬🇧 LHR', orig: 'DXB', dest: 'LHR' },
            { label: '🇮🇳 BLR ↔ 🇮🇳 HYD', orig: 'BLR', dest: 'HYD' }
          ].map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => loadPreset(preset.orig, preset.dest)}
              className="px-2.5 py-1 text-xs font-mono rounded-lg bg-aviation-900 hover:bg-aviation-800 text-slate-300 border border-aviation-800 hover:border-electric-500/40 transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Comparison Form Card with Reusable Components */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-card-elevated border border-aviation-800">
        <form onSubmit={handleCompare} className="space-y-6">
          
          {/* Row 1: Worldwide Origin & Destination with Swap */}
          <div className="relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
              
              {/* Origin Airport */}
              <div className="lg:col-span-5">
                <AirportSearch
                  label="1. Origin Airport (Worldwide)"
                  id="compare_origin"
                  selectedAirport={originAirport}
                  onSelectAirport={(a) => {
                    setOriginAirport(a);
                    setComparisonResult(null);
                    setError('');
                    setValidationWarning('');
                  }}
                  excludeCode={destinationAirport?.code}
                  placeholder="Search origin city, airport or code..."
                  iconColor="text-emerald-400"
                />
              </div>

              {/* Swap Button */}
              <div className="lg:col-span-2 flex justify-center py-2 lg:py-0">
                <AirportSwapButton
                  onSwap={handleSwapAirports}
                  disabled={!originAirport || !destinationAirport}
                />
              </div>

              {/* Destination Airport */}
              <div className="lg:col-span-5">
                <AirportSearch
                  label="2. Destination Airport (Worldwide)"
                  id="compare_dest"
                  selectedAirport={destinationAirport}
                  onSelectAirport={(a) => {
                    setDestinationAirport(a);
                    setComparisonResult(null);
                    setError('');
                    setValidationWarning('');
                  }}
                  excludeCode={originAirport?.code}
                  placeholder="Search destination city, airport or code..."
                  iconColor="text-rose-400"
                />
              </div>
            </div>

            {validationWarning && (
              <div className="mt-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center space-x-3 text-amber-300 text-xs sm:text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-400" />
                <span>{validationWarning}</span>
              </div>
            )}
          </div>

          {/* Row 2: Date Picker, Class Selector, and Flight Duration Estimator */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 items-start">
            
            {/* Departure Date Picker */}
            <div>
              <DatePicker
                selectedDate={departureDate}
                onDateChange={(d) => {
                  setDepartureDate(d);
                  setValidationWarning('');
                }}
                label="3. Departure Date"
                id="compare_date"
              />
            </div>

            {/* Travel Class Selector */}
            <div className="space-y-2">
              <label htmlFor="compare_class" className="block text-sm font-semibold text-slate-200">
                4. Cabin Travel Class
              </label>
              <select
                id="compare_class"
                value={travelClass}
                onChange={(e) => setTravelClass(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-aviation-900 border border-aviation-700/80 text-white text-sm focus:outline-none focus:ring-2 focus:ring-electric-400 focus:border-transparent transition-all min-h-[58px] cursor-pointer"
              >
                <option value="Economy">Economy Class</option>
                <option value="Premium Economy">Premium Economy</option>
                <option value="Business">Business Class</option>
                <option value="First">First Class</option>
              </select>
            </div>

            {/* Estimated Average Flight Time */}
            <div>
              <FlightDurationEstimator
                origin={originAirport}
                destination={destinationAirport}
                onChangeDuration={setFlightDuration}
                label="5. Estimated Average Flight Time"
                id="compare_duration"
              />
            </div>

          </div>

          {/* Compare Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 inline-flex items-center justify-center space-x-2 font-semibold text-white bg-gradient-to-r from-electric-600 to-electric-500 hover:from-electric-500 hover:to-electric-400 rounded-xl shadow-glow-blue transition-all disabled:opacity-50 text-base"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Evaluating Carriers with Supervised ML Models...</span>
                </>
              ) : (
                <>
                  <BarChart2 className="w-5 h-5" />
                  <span>Compare Airline Carriers on this Route</span>
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs sm:text-sm flex items-start space-x-3">
              <ShieldAlert className="w-5 h-5 flex-shrink-0 text-amber-400 mt-0.5" />
              <div>
                <strong className="block font-semibold mb-0.5">Model Domain Limitation</strong>
                <p className="leading-relaxed">{error}</p>
              </div>
            </div>
          )}

        </form>
      </div>

      {/* Results Section */}
      {comparisonResult && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Lowest Fare Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-tealAccent-500/15 via-aviation-900 to-aviation-900 border-2 border-tealAccent-500/40 shadow-glow-teal/20">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-tealAccent-300 flex items-center space-x-1">
                  <Award className="w-4 h-4" />
                  <span>Lowest Predicted Fare</span>
                </span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-tealAccent-500/20 text-tealAccent-300 font-bold">
                  Rank #1
                </span>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white mt-2">
                ₹{formatINR(lowest?.predicted_price)}
              </div>
              <p className="text-sm font-semibold text-tealAccent-400 mt-1">
                {lowest?.airline}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Best value carrier on {comparisonResult.route}
              </p>
            </div>

            {/* Highest Fare Card */}
            <div className="p-5 rounded-2xl bg-aviation-900/90 border border-aviation-800">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-400">Premium Carrier Fare</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-aviation-800 text-slate-400">
                  Top Tier
                </span>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-200 mt-2">
                ₹{formatINR(highest?.predicted_price)}
              </div>
              <p className="text-sm font-semibold text-slate-300 mt-1">
                {highest?.airline}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Highest predicted fare on {comparisonResult.route}
              </p>
            </div>

            {/* Market Spread Card */}
            <div className="p-5 rounded-2xl bg-aviation-900/90 border border-electric-500/30">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-electric-300">Carrier Price Spread</span>
                <TrendingDown className="w-4 h-4 text-electric-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-electric-400 mt-2">
                ₹{formatINR(spread)}
              </div>
              <p className="text-sm font-semibold text-white mt-1">
                {spreadPct} Price Variance
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Potential savings by choosing {lowest?.airline}
              </p>
            </div>

          </div>

          {/* Carrier Ranking Chart */}
          <div className="p-5 sm:p-6 rounded-2xl bg-aviation-900/90 border border-aviation-800 shadow-card">
            <div className="mb-4">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <BarChart2 className="w-4 h-4 text-electric-400" />
                <span>Airline Price Rankings (Cheapest to Most Expensive)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Side-by-side comparison under identical parameters ({travelClass} class, {comparisonResult.days_left} days lead time, {comparisonResult.duration} hrs duration).
              </p>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={carriers}
                  margin={{ top: 10, right: 20, left: 20, bottom: 35 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis 
                    dataKey="airline" 
                    stroke="#94a3b8" 
                    fontSize={11}
                    angle={-20}
                    textAnchor="end"
                  />
                  <YAxis 
                    stroke="#64748b" 
                    fontSize={11}
                    tickFormatter={(val) => `₹${formatINR(val)}`}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                    formatter={(val) => [`₹${formatINR(val)}`, 'Predicted Airfare']}
                  />
                  <Bar dataKey="predicted_price" radius={[4, 4, 0, 0]}>
                    {carriers.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={index === 0 ? '#14b8a6' : index === carriers.length - 1 ? '#f59e0b' : '#0284c7'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Carrier Details Table */}
          <div className="overflow-hidden rounded-2xl border border-aviation-800 bg-aviation-900/90">
            <div className="p-4 border-b border-aviation-800 bg-aviation-950/50 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">Carrier Ranking & Fare Breakdown</h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Route: <strong className="text-white font-mono">{comparisonResult.route}</strong> • Duration: <strong className="text-white font-mono">{comparisonResult.duration} hrs</strong> • Date: <strong className="text-white font-mono">{comparisonResult.departure_date}</strong>
                </p>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {carriers.length} Certified Airlines
              </span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead className="bg-aviation-950/80 text-slate-400 border-b border-aviation-800">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Rank</th>
                    <th className="py-3 px-4 font-semibold">Airline Carrier</th>
                    <th className="py-3 px-4 font-semibold text-right">Predicted Fare</th>
                    <th className="py-3 px-4 font-semibold text-right">Savings vs Highest</th>
                    <th className="py-3 px-4 font-semibold text-center">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-aviation-800/60">
                  {carriers.map((c, idx) => {
                    const isLowest = idx === 0;
                    const diffFromHighest = (highest?.predicted_price || 0) - c.predicted_price;

                    return (
                      <tr key={idx} className="hover:bg-aviation-850/60 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-white">
                          #{c.rank}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-white block">{c.airline}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{c.model_used}</span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-white text-sm">
                          ₹{formatINR(c.predicted_price)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-tealAccent-400">
                          {diffFromHighest > 0 ? `Save ₹${formatINR(diffFromHighest)}` : 'Baseline (Highest)'}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {isLowest ? (
                            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-tealAccent-500/20 text-tealAccent-300 border border-tealAccent-500/30">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Lowest Fare</span>
                            </span>
                          ) : (
                            <span className="text-slate-400 font-mono text-[11px]">
                              +{(((c.predicted_price - (lowest?.predicted_price || 1)) / (lowest?.predicted_price || 1)) * 100).toFixed(1)}%
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => onSelectPresetForPredict && onSelectPresetForPredict({
                              airline: c.airline,
                              origin: originAirport,
                              destination: destinationAirport,
                              departure_date: departureDate,
                              class: travelClass,
                              stops: 'zero',
                              duration: flightDuration
                            })}
                            className="inline-flex items-center space-x-1 text-xs text-electric-400 hover:text-white hover:bg-electric-500/20 px-2.5 py-1 rounded-lg border border-electric-500/30 transition-colors"
                          >
                            <span>Inspect SHAP</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
