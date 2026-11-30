import React, { useState, useMemo } from 'react';
import { 
  Globe, ExternalLink, Calendar, Search, Filter, ShieldCheck, 
  Sparkles, CheckCircle2, AlertCircle, ArrowUpRight, Compass,
  Layers, MapPin, Plane, Info, Sliders, ChevronDown
} from 'lucide-react';
import { BOOKING_PLATFORMS, DOMESTIC_ROUTES, INTERNATIONAL_ROUTES } from '../data/bookingPlatforms';
import { AIRPORTS } from '../data/airports';

const getDefaultDate = (daysAhead = 14) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
};

export default function BookingHub() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [originCode, setOriginCode] = useState('DEL');
  const [destCode, setDestCode] = useState('BOM');
  const [departDate, setDepartDate] = useState(getDefaultDate(14));
  const [travelClass, setTravelClass] = useState('Economy');
  const [searchQuery, setSearchQuery] = useState('');

  const originAirport = useMemo(() => 
    AIRPORTS.find(a => a.code === originCode) || { code: originCode, city: originCode, country: '' },
    [originCode]
  );
  
  const destAirport = useMemo(() => 
    AIRPORTS.find(a => a.code === destCode) || { code: destCode, city: destCode, country: '' },
    [destCode]
  );

  const filteredPlatforms = useMemo(() => {
    return BOOKING_PLATFORMS.filter(p => {
      // Category filter
      if (selectedCategory === 'indian') {
        const isIndian = ['makemytrip', 'goibibo', 'ixigo', 'cleartrip', 'easemytrip', 'yatra', 'happyeasygo',
         'akbartravels', 'thomascook', 'indigo', 'airindia', 'spicejet', 'airindiaexpress', 'allianceair'].includes(p.id);
        if (!isIndian) return false;
      } else if (selectedCategory === 'international') {
        const isIntl = ['googleflights', 'skyscanner', 'kayak', 'momondo', 'wego', 'tripcom', 'kiwicom',
         'expedia', 'priceline', 'cheapoair', 'travelocity', 'orbitz', 'opodo', 'edreams',
         'traveloka', 'hopper', 'mytrip', 'flightnetwork', 'alternativeairlines', 'cheaptickets'].includes(p.id);
        if (!isIntl) return false;
      } else if (selectedCategory === 'airlineDirect') {
        const isAirline = ['emirates', 'qatarairways', 'etihad', 'singaporeair', 'britishairways', 'lufthansa',
         'airfrance', 'turkishairlines', 'cathaypacific', 'thaiairways', 'japanairlines', 'ana',
         'qantas', 'malaysiaairlines', 'united', 'americanairlines', 'delta', 'aircanada', 'klm', 'swiss'].includes(p.id);
        if (!isAirline) return false;
      }

      // Search text filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = p.name.toLowerCase().includes(q);
        const matchCat = p.category.toLowerCase().includes(q);
        const matchCountry = p.country?.toLowerCase().includes(q);
        return matchName || matchCat || matchCountry;
      }

      return true;
    });
  }, [selectedCategory, searchQuery]);

  const handleRoutePreset = (orig, dest) => {
    setOriginCode(orig);
    setDestCode(dest);
  };

  return (
    <div className="min-h-screen bg-aviation-950 text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Hero */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-electric-500/10 border border-electric-500/30 text-xs font-mono text-electric-400">
            <Compass className="w-3.5 h-3.5" />
            <span>Flight Booking Comparison Hub • 54 Verified Portals</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Compare & Search Across 54 Global Flight Portals
          </h1>
          <p className="text-sm sm:text-base text-slate-400">
            Pre-fill your selected flight route and departure date directly into official OTAs, metasearch engines, and airline-direct booking portals.
          </p>
        </div>

        {/* Route & Date Controller Bar */}
        <div className="bg-aviation-900/90 border border-aviation-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            
            {/* Origin Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center space-x-1.5">
                <MapPin className="w-3.5 h-3.5 text-electric-400" />
                <span>Origin Airport</span>
              </label>
              <select
                value={originCode}
                onChange={(e) => setOriginCode(e.target.value)}
                className="w-full bg-aviation-950 border border-aviation-750 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-electric-500 transition-colors"
              >
                {AIRPORTS.map((a) => (
                  <option key={`orig-${a.code}`} value={a.code}>
                    {a.flag} {a.city} ({a.code}) — {a.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Destination Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center space-x-1.5">
                <Plane className="w-3.5 h-3.5 text-tealAccent-400" />
                <span>Destination Airport</span>
              </label>
              <select
                value={destCode}
                onChange={(e) => setDestCode(e.target.value)}
                className="w-full bg-aviation-950 border border-aviation-750 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-tealAccent-500 transition-colors"
              >
                {AIRPORTS.map((a) => (
                  <option key={`dest-${a.code}`} value={a.code}>
                    {a.flag} {a.city} ({a.code}) — {a.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Departure Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                <span>Departure Date</span>
              </label>
              <input
                type="date"
                value={departDate}
                onChange={(e) => setDepartDate(e.target.value)}
                className="w-full bg-aviation-950 border border-aviation-750 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400 transition-colors"
              />
            </div>

            {/* Travel Class */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center space-x-1.5">
                <Sliders className="w-3.5 h-3.5 text-purple-400" />
                <span>Cabin Class</span>
              </label>
              <select
                value={travelClass}
                onChange={(e) => setTravelClass(e.target.value)}
                className="w-full bg-aviation-950 border border-aviation-750 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-400 transition-colors"
              >
                <option value="Economy">Economy Class</option>
                <option value="Premium Economy">Premium Economy</option>
                <option value="Business">Business Class</option>
                <option value="First">First Class</option>
              </select>
            </div>

          </div>

          {/* Quick Route Presets */}
          <div className="mt-5 pt-4 border-t border-aviation-800/80 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 font-mono flex items-center space-x-1 mr-1">
              <span>Quick Corridors:</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {DOMESTIC_ROUTES.slice(0, 4).map(r => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => handleRoutePreset(r.origin, r.dest)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border font-mono transition-all ${
                    originCode === r.origin && destCode === r.dest
                      ? 'bg-electric-500/20 text-electric-300 border-electric-500/50'
                      : 'bg-aviation-950/60 text-slate-400 border-aviation-800 hover:text-white hover:border-slate-600'
                  }`}
                >
                  🇮🇳 {r.origin}→{r.dest}
                </button>
              ))}
              {INTERNATIONAL_ROUTES.slice(0, 4).map(r => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => handleRoutePreset(r.origin, r.dest)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border font-mono transition-all ${
                    originCode === r.origin && destCode === r.dest
                      ? 'bg-tealAccent-500/20 text-tealAccent-300 border-tealAccent-500/50'
                      : 'bg-aviation-950/60 text-slate-400 border-aviation-800 hover:text-white hover:border-slate-600'
                  }`}
                >
                  🌐 {r.origin}→{r.dest}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Data Integrity & Verification Standard Notice */}
        <div className="bg-gradient-to-r from-aviation-900/90 to-aviation-850/90 border border-aviation-750 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-lg bg-tealAccent-500/15 border border-tealAccent-500/30 flex items-center justify-center flex-shrink-0 text-tealAccent-400 mt-0.5">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="font-semibold text-white block">Official Verification & Zero Price Simulation Guarantee</span>
              <p className="text-slate-400 mt-0.5 leading-relaxed">
                AirfareIndex strictly never simulates or invents live fares. All 54 search actions launch official flight search engines with parameters securely encoded.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4 flex-shrink-0 font-mono text-[11px] text-slate-300">
            <span className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>54 Platforms Live</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-electric-400" />
              <span>32 Prefilled Deep Links</span>
            </span>
          </div>
        </div>

        {/* Filter Tabs & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-aviation-900/80 p-1 rounded-xl border border-aviation-800 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedCategory === 'all'
                  ? 'bg-electric-600 text-white shadow-glow-blue'
                  : 'text-slate-400 hover:text-white hover:bg-aviation-800'
              }`}
            >
              All Platforms (54)
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('indian')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedCategory === 'indian'
                  ? 'bg-electric-600 text-white shadow-glow-blue'
                  : 'text-slate-400 hover:text-white hover:bg-aviation-800'
              }`}
            >
              Indian OTAs & Carriers (14)
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('international')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedCategory === 'international'
                  ? 'bg-electric-600 text-white shadow-glow-blue'
                  : 'text-slate-400 hover:text-white hover:bg-aviation-800'
              }`}
            >
              Global Metasearches & OTAs (20)
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('airlineDirect')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedCategory === 'airlineDirect'
                  ? 'bg-electric-600 text-white shadow-glow-blue'
                  : 'text-slate-400 hover:text-white hover:bg-aviation-800'
              }`}
            >
              Airline-Direct Portals (20)
            </button>
          </div>

          {/* Quick Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Filter by name or country..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-aviation-900 border border-aviation-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-electric-500 transition-colors"
            />
          </div>
        </div>

        {/* Platforms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPlatforms.map((platform) => {
            const searchUrl = platform.buildUrl(originCode, destCode, departDate, travelClass);
            const isDeepPrefilled = platform.supportsPrefillRoute && platform.supportsPrefillDate;

            return (
              <div 
                key={platform.id}
                className="bg-aviation-900/80 hover:bg-aviation-850 border border-aviation-800 hover:border-aviation-700 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 group shadow-card"
              >
                <div>
                  {/* Top Row: Identity & Badges */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${platform.color || 'from-slate-600 to-slate-800'} flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0`}>
                        {platform.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white group-hover:text-electric-300 transition-colors flex items-center space-x-1.5">
                          <span>{platform.name}</span>
                        </h3>
                        <div className="flex items-center space-x-2 text-[11px] text-slate-400 mt-0.5">
                          <span>{platform.category}</span>
                          <span>•</span>
                          <span>{platform.country}</span>
                        </div>
                      </div>
                    </div>

                    <a
                      href={platform.officialWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Open official homepage: ${platform.officialWebsite}`}
                      className="p-1.5 rounded-lg bg-aviation-950/70 border border-aviation-800 text-slate-400 hover:text-white hover:border-slate-600 transition-colors"
                    >
                      <Globe className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                    {platform.description}
                  </p>

                  {/* Status Badges */}
                  <div className="flex flex-wrap gap-1.5 mb-4 font-mono text-[10px]">
                    {isDeepPrefilled ? (
                      <span className="px-2 py-0.5 rounded-md bg-tealAccent-500/15 border border-tealAccent-500/30 text-tealAccent-300 flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3 text-tealAccent-400" />
                        <span>Route & Date Prefilled</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-md bg-aviation-950 border border-aviation-800 text-slate-400 flex items-center space-x-1">
                        <Info className="w-3 h-3 text-slate-400" />
                        <span>Official Booking Portal</span>
                      </span>
                    )}

                    {platform.supportsLiveApi && (
                      <span className="px-2 py-0.5 rounded-md bg-electric-500/15 border border-electric-500/30 text-electric-300">
                        Live API Partner
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom CTA Action Button */}
                <div className="pt-3 border-t border-aviation-800/60">
                  <a
                    href={searchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center space-x-2 py-2 px-3.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-electric-600 to-electric-500 hover:from-electric-500 hover:to-electric-400 shadow-glow-blue transition-all duration-200 group-hover:scale-[1.01]"
                  >
                    <span>Search on {platform.name}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <span className="text-[10px] text-slate-400 text-center block mt-1.5 font-mono truncate">
                    Target: {originCode} → {destCode} • {departDate}
                  </span>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
