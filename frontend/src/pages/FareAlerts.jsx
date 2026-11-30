import React, { useState, useEffect } from 'react';
import { 
  Bell, Plus, Trash2, CheckCircle2, Clock, DollarSign, ShieldAlert, 
  ArrowRight, Mail, AlertCircle, RefreshCw, Calendar, Plane, Layers, Bookmark 
} from 'lucide-react';
import AirportSearch from '../components/AirportSearch';
import DatePicker from '../components/DatePicker';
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

export default function FareAlerts({ initialAlertData }) {
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [validationWarning, setValidationWarning] = useState('');

  // Form State
  const [originAirport, setOriginAirport] = useState(DEFAULT_ORIGIN);
  const [destinationAirport, setDestinationAirport] = useState(DEFAULT_DESTINATION);
  const [travelDate, setTravelDate] = useState(getDefaultDateString(14));
  const [travelClass, setTravelClass] = useState('Economy');
  const [targetPrice, setTargetPrice] = useState('');
  const [email, setEmail] = useState('');

  // Pre-fill from initialAlertData if passed from Predict tab
  useEffect(() => {
    if (initialAlertData) {
      if (initialAlertData.flight_summary) {
        const fs = initialAlertData.flight_summary;
        const origCode = fs.origin_code || 'DEL';
        const destCode = fs.destination_code || 'BOM';

        const foundOrig = AIRPORTS.find(a => a.code === origCode) || {
          code: origCode,
          city: fs.source_city || 'Delhi',
          country: 'India',
          name: `${fs.source_city || 'Delhi'} Airport`
        };
        const foundDest = AIRPORTS.find(a => a.code === destCode) || {
          code: destCode,
          city: fs.destination_city || 'Mumbai',
          country: 'India',
          name: `${fs.destination_city || 'Mumbai'} Airport`
        };

        setOriginAirport(foundOrig);
        setDestinationAirport(foundDest);
        if (fs.departure_date) setTravelDate(fs.departure_date);
        if (fs.class) setTravelClass(fs.class);
      }
      if (initialAlertData.predicted_price) {
        // Recommend a target price 10% below predicted price
        const target = Math.round(initialAlertData.predicted_price * 0.9);
        setTargetPrice(String(target));
      }
    }
  }, [initialAlertData]);

  // Fetch saved alerts from SQLite
  const fetchAlerts = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/alerts');
      const data = await res.json();
      if (data.success) {
        setAlerts(data.alerts || []);
      }
    } catch (e) {
      console.error('Failed to fetch alerts:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  // Swap Airports
  const handleSwapAirports = () => {
    const temp = originAirport;
    setOriginAirport(destinationAirport);
    setDestinationAirport(temp);
    setValidationWarning('');
    setErrorMessage('');
  };

  // Create Alert
  const handleCreateAlert = async (e) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');
    setValidationWarning('');

    if (!originAirport || !destinationAirport) {
      setValidationWarning('Please select both Origin and Destination airports.');
      return;
    }
    if (originAirport.code === destinationAirport.code) {
      setValidationWarning('Origin and Destination airports cannot be identical.');
      return;
    }
    if (!targetPrice || Number(targetPrice) <= 0) {
      setValidationWarning('Please enter a valid target price threshold in INR.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        origin_code: originAirport.code,
        origin_city: originAirport.city,
        dest_code: destinationAirport.code,
        dest_city: destinationAirport.city,
        target_price: Number(targetPrice),
        current_estimate: Number(targetPrice),
        airline: 'Any Airline',
        class: travelClass,
        currency: 'INR',
        departure_date: travelDate || getDefaultDateString(14),
        status: 'Saved Target Alert',
        notification_email: email || 'traveler@example.com'
      };

      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to create price alert.');
      }

      setSuccessMessage(`Target airfare alert saved for ${originAirport.city} (${originAirport.code}) → ${destinationAirport.city} (${destinationAirport.code}) at target ₹${Number(targetPrice).toLocaleString('en-IN')}!`);
      setTargetPrice('');
      fetchAlerts();
    } catch (err) {
      setErrorMessage(err.message || 'Unable to save alert to database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Alert
  const handleDeleteAlert = async (id) => {
    try {
      const res = await fetch(`/api/alerts/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setAlerts(alerts.filter(a => a.id !== id));
      }
    } catch (e) {
      console.error('Failed to delete alert:', e);
    }
  };

  const formatINR = (val) => {
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0
    }).format(Math.round(val || 0));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-aviation-800">
        <div>
          <div className="flex items-center space-x-2 text-electric-400 text-xs font-mono uppercase tracking-wider font-semibold mb-1">
            <Bell className="w-4 h-4" />
            <span>Target Price Watcher</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Saved Flight Fare Alerts
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Save your target airfare thresholds on any flight corridor. Alerts are persisted in your local database for price tracking and reference.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono text-slate-300 bg-aviation-900 px-4 py-2 rounded-xl border border-aviation-800">
          <Bookmark className="w-4 h-4 text-tealAccent-400" />
          <span>SQLite Database Persistence Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Create Alert Form (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 rounded-2xl bg-aviation-900/90 border border-aviation-800 shadow-card">
            <form onSubmit={handleCreateAlert} className="space-y-4">
              <div className="flex items-center space-x-2 pb-3 border-b border-aviation-800">
                <Plus className="w-4 h-4 text-electric-400" />
                <h3 className="text-sm font-bold text-white">Create New Target Fare Alert</h3>
              </div>

              {/* Origin Airport */}
              <div>
                <AirportSearch
                  label="1. Origin Airport"
                  id="alert_origin"
                  selectedAirport={originAirport}
                  onSelectAirport={(a) => {
                    setOriginAirport(a);
                    setValidationWarning('');
                  }}
                  excludeCode={destinationAirport?.code}
                  placeholder="Search origin airport..."
                  iconColor="text-emerald-400"
                />
              </div>

              {/* Swap Button */}
              <div className="flex justify-center py-1">
                <AirportSwapButton
                  onSwap={handleSwapAirports}
                  disabled={!originAirport || !destinationAirport}
                />
              </div>

              {/* Destination Airport */}
              <div>
                <AirportSearch
                  label="2. Destination Airport"
                  id="alert_dest"
                  selectedAirport={destinationAirport}
                  onSelectAirport={(a) => {
                    setDestinationAirport(a);
                    setValidationWarning('');
                  }}
                  excludeCode={originAirport?.code}
                  placeholder="Search destination airport..."
                  iconColor="text-rose-400"
                />
              </div>

              {validationWarning && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{validationWarning}</span>
                </div>
              )}

              {/* Departure Date */}
              <div>
                <DatePicker
                  selectedDate={travelDate}
                  onDateChange={(d) => {
                    setTravelDate(d);
                    setValidationWarning('');
                  }}
                  label="3. Departure Date"
                  id="alert_date"
                />
              </div>

              {/* Cabin Class */}
              <div className="space-y-2">
                <label htmlFor="alert_class" className="block text-sm font-semibold text-slate-200">
                  4. Travel Class
                </label>
                <select
                  id="alert_class"
                  value={travelClass}
                  onChange={(e) => setTravelClass(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-aviation-950 border border-aviation-750 text-white text-sm focus:outline-none focus:border-electric-400 cursor-pointer"
                >
                  <option value="Economy">Economy Class</option>
                  <option value="Premium Economy">Premium Economy</option>
                  <option value="Business">Business Class</option>
                  <option value="First">First Class</option>
                </select>
              </div>

              {/* Target Price */}
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-1.5">
                  5. Target Threshold Price (₹ INR)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-mono text-sm">₹</span>
                  <input
                    type="number"
                    placeholder="e.g. 5500"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-aviation-950 border border-aviation-750 text-white font-mono text-sm focus:outline-none focus:border-electric-400"
                    min="1"
                    required
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">Desired price goal for this flight itinerary.</p>
              </div>

              {/* Notification Email (Optional) */}
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-1.5">
                  6. Notification Email (Optional)
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    placeholder="traveler@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-aviation-950 border border-aviation-750 text-white text-xs focus:outline-none focus:border-electric-400"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 inline-flex items-center justify-center space-x-2 font-semibold text-white bg-gradient-to-r from-electric-600 to-electric-500 hover:from-electric-500 hover:to-electric-400 rounded-xl shadow-glow-blue transition-all disabled:opacity-50 text-sm"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Saving to Database...</span>
                  </>
                ) : (
                  <>
                    <Bell className="w-4 h-4" />
                    <span>Save Target Fare Alert</span>
                  </>
                )}
              </button>

              {successMessage && (
                <div className="p-3 rounded-xl bg-tealAccent-500/15 border border-tealAccent-500/30 text-tealAccent-300 text-xs flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}
            </form>
          </div>

          {/* Transparent System Notice */}
          <div className="p-4 rounded-xl bg-aviation-950/80 border border-aviation-800 text-xs text-slate-400 space-y-2">
            <div className="flex items-center space-x-2 text-slate-300 font-semibold">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span>Target Alert Status & Live Monitoring Notice</span>
            </div>
            <p className="leading-relaxed">
              Target fare alerts are stored persistently in your local SQLite database (<code className="text-electric-300">backend/airfareindex.db</code>).
            </p>
            <p className="leading-relaxed">
              <strong>Notice:</strong> This application does not connect to live airline GDS reservation feeds (e.g. Amadeus/Sabre). Alerts are saved target-price benchmarks for your travel planning and evaluation, not live commercial price drop notifications.
            </p>
          </div>
        </div>

        {/* Right Column: Saved Alerts List (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-aviation-800">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Bookmark className="w-4 h-4 text-electric-400" />
              <span>Saved Target Fare Alerts</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">
              {alerts.length} registered alert{alerts.length !== 1 ? 's' : ''}
            </span>
          </div>

          {isLoading ? (
            <div className="p-12 text-center rounded-2xl bg-aviation-900/40 border border-aviation-800">
              <RefreshCw className="w-6 h-6 text-electric-400 animate-spin mx-auto mb-2" />
              <p className="text-xs text-slate-400 font-mono">Loading saved alerts from database...</p>
            </div>
          ) : alerts.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-aviation-900/40 border border-aviation-800 space-y-3">
              <Bell className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-300">No Saved Fare Alerts</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Set a target threshold airfare above to save price benchmarks for your preferred routes.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-5 rounded-2xl bg-aviation-900/90 border border-aviation-800 hover:border-aviation-700 transition-all shadow-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-base font-bold font-mono text-white">
                        {alert.origin_city || alert.origin_code} ({alert.origin_code}) → {alert.dest_city || alert.dest_code} ({alert.dest_code})
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-electric-500/20 text-electric-300 border border-electric-500/30 font-mono">
                        Saved Target Alert
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                      <span>Target: <strong className="text-tealAccent-400 font-mono">₹{formatINR(alert.target_price)}</strong></span>
                      <span>Class: <strong className="text-slate-300">{alert.class || 'Economy'}</strong></span>
                      <span>Travel: <strong className="text-slate-300 font-mono">{alert.departure_date}</strong></span>
                      {alert.notification_email && (
                        <span className="text-slate-500">{alert.notification_email}</span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-500 flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>Created on {new Date(alert.created_at).toLocaleDateString()} • Stored in SQLite database</span>
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => handleDeleteAlert(alert.id)}
                      className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                      title="Delete saved alert"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
