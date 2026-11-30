import React, { useState, useEffect } from 'react';
import { 
  Bookmark, Clock, Trash2, Plane, Star, ArrowRight, RefreshCw, 
  Layers, MapPin, CheckCircle2, ChevronRight, AlertCircle, Sparkles 
} from 'lucide-react';

export default function MyTrips({ onSelectSavedRouteForPredict }) {
  const [activeSubTab, setActiveSubTab] = useState('history'); // history, routes, favorites
  const [history, setHistory] = useState([]);
  const [savedRoutes, setSavedRoutes] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch all user data
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [histRes, routesRes, favRes] = await Promise.all([
        fetch('/api/history'),
        fetch('/api/saved-routes'),
        fetch('/api/favorites')
      ]);

      const histData = await histRes.json();
      const routesData = await routesRes.json();
      const favData = await favRes.json();

      if (histData.success) setHistory(histData.history || []);
      if (routesData.success) setSavedRoutes(routesData.saved_routes || []);
      if (favData.success) setFavorites(favData.favorites || []);
    } catch (e) {
      console.error('Failed to load trips data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Clear Prediction History
  const handleClearHistory = async () => {
    if (!window.confirm('Are you sure you want to clear your prediction history?')) return;
    try {
      const res = await fetch('/api/history', { method: 'DELETE' });
      if (res.ok) setHistory([]);
    } catch (e) {
      console.error('Failed to clear history:', e);
    }
  };

  // Delete Saved Route
  const handleDeleteRoute = async (id) => {
    try {
      const res = await fetch(`/api/saved-routes/${id}`, { method: 'DELETE' });
      if (res.ok) setSavedRoutes(savedRoutes.filter(r => r.id !== id));
    } catch (e) {
      console.error('Failed to delete route:', e);
    }
  };

  // Delete Favorite Airport
  const handleDeleteFavorite = async (id) => {
    try {
      const res = await fetch(`/api/favorites/${id}`, { method: 'DELETE' });
      if (res.ok) setFavorites(favorites.filter(f => f.id !== id));
    } catch (e) {
      console.error('Failed to delete favorite:', e);
    }
  };

  const formatINR = (val) => {
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0
    }).format(Math.round(val || 0));
  };

  // Compute summary metrics
  const totalPredictions = history.length;
  const avgHistoryFare = totalPredictions > 0 
    ? Math.round(history.reduce((acc, cur) => acc + (cur.predicted_price || 0), 0) / totalPredictions)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-aviation-800">
        <div>
          <div className="flex items-center space-x-2 text-electric-400 text-xs font-mono uppercase tracking-wider font-semibold mb-1">
            <Bookmark className="w-4 h-4" />
            <span>Personal Aviation Dashboard</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            My Trips & Prediction Audit Vault
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Audit your complete machine learning prediction log, access saved itineraries, and manage favorite departure hubs.
          </p>
        </div>

        {/* Sub-tab Pill Selector */}
        <div className="flex items-center space-x-1.5 p-1 rounded-xl bg-aviation-900 border border-aviation-800 self-start md:self-auto">
          {[
            { id: 'history', label: `Predictions (${history.length})` },
            { id: 'routes', label: `Saved Routes (${savedRoutes.length})` },
            { id: 'favorites', label: `Airports (${favorites.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeSubTab === tab.id
                  ? 'bg-electric-500 text-white shadow-glow-blue'
                  : 'text-slate-400 hover:text-white hover:bg-aviation-850'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-aviation-900/90 border border-aviation-800">
          <span className="text-[11px] text-slate-400 block">Total Predictions Logged</span>
          <span className="text-2xl font-bold font-mono text-white mt-1 block">
            {totalPredictions}
          </span>
          <span className="text-[10px] text-tealAccent-400 font-mono mt-0.5 block">Stored in SQLite</span>
        </div>

        <div className="p-4 rounded-xl bg-aviation-900/90 border border-aviation-800">
          <span className="text-[11px] text-slate-400 block">Average Estimated Fare</span>
          <span className="text-2xl font-bold font-mono text-electric-400 mt-1 block">
            ₹{formatINR(avgHistoryFare)}
          </span>
          <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">Across user queries</span>
        </div>

        <div className="p-4 rounded-xl bg-aviation-900/90 border border-aviation-800">
          <span className="text-[11px] text-slate-400 block">Bookmarked Corridors</span>
          <span className="text-2xl font-bold font-mono text-slate-200 mt-1 block">
            {savedRoutes.length}
          </span>
          <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">Saved for quick access</span>
        </div>

        <div className="p-4 rounded-xl bg-aviation-900/90 border border-aviation-800">
          <span className="text-[11px] text-slate-400 block">Favorite Departure Hubs</span>
          <span className="text-2xl font-bold font-mono text-amber-400 mt-1 block">
            {favorites.length}
          </span>
          <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">Preferred airports</span>
        </div>
      </div>

      {isLoading ? (
        <div className="p-16 text-center rounded-2xl bg-aviation-900/40 border border-aviation-800">
          <RefreshCw className="w-6 h-6 text-electric-400 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-400 font-mono">Loading data from SQLite database...</p>
        </div>
      ) : (
        <>
          {/* TAB 1: PREDICTION HISTORY */}
          {activeSubTab === 'history' && (
            <div className="rounded-2xl border border-aviation-800 bg-aviation-900/90 overflow-hidden shadow-card">
              <div className="p-4 bg-aviation-950/80 border-b border-aviation-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">Supervised Prediction Audit Trail</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Every inference executed against the HistGradientBoosting models.</p>
                </div>
                {history.length > 0 && (
                  <button
                    onClick={handleClearHistory}
                    className="inline-flex items-center space-x-1.5 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 px-3 py-1.5 rounded-lg border border-rose-500/20 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear History</span>
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="p-12 text-center text-slate-400 space-y-2">
                  <Clock className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-sm font-medium text-slate-300">No Predictions Yet</p>
                  <p className="text-xs text-slate-500">Run a prediction on the Predict Fare tab to begin your audit trail.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-aviation-950/90 text-slate-400 border-b border-aviation-800">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Route</th>
                        <th className="py-3 px-4 font-semibold">Airline</th>
                        <th className="py-3 px-4 font-semibold">Class</th>
                        <th className="py-3 px-4 font-semibold">Travel Date</th>
                        <th className="py-3 px-4 font-semibold">Lead</th>
                        <th className="py-3 px-4 font-semibold text-right">Predicted Fare</th>
                        <th className="py-3 px-4 font-semibold">Engine</th>
                        <th className="py-3 px-4 font-semibold text-right">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-aviation-800/60 font-sans">
                      {history.map((h) => (
                        <tr key={h.id} className="hover:bg-aviation-850/60 transition-colors">
                          <td className="py-3 px-4">
                            <span className="font-mono font-bold text-white block">
                              {h.origin_code} → {h.dest_code}
                            </span>
                            <span className="text-[10px] text-slate-400">{h.origin_city} to {h.dest_city}</span>
                          </td>
                          <td className="py-3 px-4 text-slate-200 font-medium">
                            {h.airline}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-medium ${
                              h.class === 'Business' ? 'bg-amber-500/20 text-amber-300' :
                              h.class === 'First' ? 'bg-purple-500/20 text-purple-300' :
                              'bg-aviation-800 text-slate-300'
                            }`}>
                              {h.class}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-300">
                            {h.departure_date}
                          </td>
                          <td className="py-3 px-4 font-mono text-tealAccent-400">
                            {h.days_left}d
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-white text-sm">
                            ₹{formatINR(h.predicted_price)}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-aviation-950 border border-aviation-800 text-slate-400">
                              {h.model_type || 'GLOBAL'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-slate-500 text-[11px]">
                            {new Date(h.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SAVED ROUTES */}
          {activeSubTab === 'routes' && (
            <div className="space-y-4">
              {savedRoutes.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-aviation-900/40 border border-aviation-800 text-slate-400 space-y-2">
                  <Bookmark className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-sm font-medium text-slate-300">No Saved Routes Yet</p>
                  <p className="text-xs text-slate-500">Click "Save to My Trips" on any prediction result to pin corridors here.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {savedRoutes.map((r) => (
                    <div
                      key={r.id}
                      className="p-5 rounded-2xl bg-aviation-900/90 border border-aviation-800 hover:border-electric-500/40 transition-all shadow-card flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xl font-extrabold font-mono text-white">
                            {r.origin_code} → {r.dest_code}
                          </span>
                          <button
                            onClick={() => handleDeleteRoute(r.id)}
                            className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-xs text-slate-300">
                          {r.origin_city} to {r.dest_city}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                          <span className="px-2 py-0.5 rounded bg-aviation-950 text-slate-300 font-mono">
                            {r.preferred_airline || 'Any Airline'}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-aviation-950 text-slate-300">
                            {r.travel_class || 'Economy'}
                          </span>
                        </div>

                        {r.notes && (
                          <p className="text-[11px] text-slate-500 italic mt-2">{r.notes}</p>
                        )}
                      </div>

                      <div className="mt-5 pt-3 border-t border-aviation-800 flex items-center justify-between">
                        <span className="text-[10px] text-slate-500 font-mono">
                          Saved {new Date(r.created_at).toLocaleDateString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectSavedRouteForPredict && onSelectSavedRouteForPredict(r)}
                          className="inline-flex items-center space-x-1 text-xs text-electric-400 hover:text-white font-medium"
                        >
                          <span>Predict Now</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: FAVORITE AIRPORTS */}
          {activeSubTab === 'favorites' && (
            <div className="space-y-4">
              {favorites.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-aviation-900/40 border border-aviation-800 text-slate-400 space-y-2">
                  <Star className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-sm font-medium text-slate-300">No Favorite Airports Pinned</p>
                  <p className="text-xs text-slate-500">Star frequently searched airports to quickly populate flight forms.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {favorites.map((f) => (
                    <div
                      key={f.id}
                      className="p-5 rounded-2xl bg-aviation-900/90 border border-aviation-800 flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-electric-500/15 border border-electric-500/30 flex items-center justify-center font-mono font-bold text-electric-400">
                          {f.airport_code}
                        </div>
                        <div>
                          <span className="text-sm font-bold text-white block">{f.city}</span>
                          <span className="text-xs text-slate-400">{f.country}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteFavorite(f.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
