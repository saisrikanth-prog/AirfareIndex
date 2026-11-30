import React, { useState } from 'react';
import { Plane, Clock, Gauge, Sparkles, Send, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import AirportSearch from './AirportSearch';
import DatePicker from './DatePicker';
import FlightDurationEstimator from './FlightDurationEstimator';
import AirportSwapButton from './AirportSwapButton';
import { AIRPORTS, DEFAULT_ORIGIN, DEFAULT_DESTINATION } from '../data/airports';

const AIRLINES = [
  // International Global Carriers
  { name: 'British Airways', code: 'BA', category: 'International', accent: 'border-blue-500/30' },
  { name: 'Emirates', code: 'EK', category: 'International', accent: 'border-red-500/30' },
  { name: 'Singapore Airlines', code: 'SQ', category: 'International', accent: 'border-amber-500/30' },
  { name: 'Virgin Atlantic', code: 'VS', category: 'International', accent: 'border-rose-500/30' },
  { name: 'Qatar Airways', code: 'QR', category: 'International', accent: 'border-purple-500/30' },
  { name: 'Lufthansa', code: 'LH', category: 'International', accent: 'border-yellow-500/30' },
  { name: 'Air France', code: 'AF', category: 'International', accent: 'border-sky-500/30' },
  { name: 'United Airlines', code: 'UA', category: 'International', accent: 'border-blue-500/30' },
  { name: 'Delta Air Lines', code: 'DL', category: 'International', accent: 'border-indigo-500/30' },
  { name: 'American Airlines', code: 'AA', category: 'International', accent: 'border-slate-500/30' },
  { name: 'Japan Airlines', code: 'JL', category: 'International', accent: 'border-red-500/30' },
  // Domestic & Subcontinent Carriers
  { name: 'Air India', code: 'AI', category: 'Global/Domestic', accent: 'border-red-500/30' },
  { name: 'Vistara', code: 'UK', category: 'Domestic', accent: 'border-purple-500/30' },
  { name: 'Indigo', code: '6E', category: 'Domestic', accent: 'border-indigo-500/30' },
  { name: 'SpiceJet', code: 'SG', category: 'Domestic', accent: 'border-orange-500/30' },
  { name: 'AirAsia', code: 'I5', category: 'Domestic', accent: 'border-rose-500/30' },
  { name: 'GO FIRST', code: 'G8', category: 'Domestic', accent: 'border-blue-500/30' }
];

const TIME_WINDOWS = [
  { label: 'Early Morning (00:00 - 06:00)', value: 'Early Morning' },
  { label: 'Morning (06:00 - 12:00)', value: 'Morning' },
  { label: 'Afternoon (12:00 - 18:00)', value: 'Afternoon' },
  { label: 'Evening (18:00 - 21:00)', value: 'Evening' },
  { label: 'Night (21:00 - 23:59)', value: 'Night' },
  { label: 'Late Night (Red-eye)', value: 'Late Night' }
];

const STOP_OPTIONS = [
  { label: 'Non-stop (zero)', value: 'zero', desc: 'Direct flight' },
  { label: '1 Stop (one)', value: 'one', desc: 'Single layover' },
  { label: '2+ Stops (two_or_more)', value: 'two_or_more', desc: 'Multiple layovers' }
];

// Helper to compute ISO date string N days from today
const getDefaultDateString = (daysOffset = 10) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export default function PredictionForm({ onPredict, isLoading, error, initialValues }) {
  const [originAirport, setOriginAirport] = useState(DEFAULT_ORIGIN);
  const [destinationAirport, setDestinationAirport] = useState(DEFAULT_DESTINATION);
  const [departureDate, setDepartureDate] = useState(getDefaultDateString(10));
  
  const [formData, setFormData] = useState({
    airline: 'Vistara',
    departure_time: 'Morning',
    arrival_time: 'Afternoon',
    stops: 'zero',
    class: 'Economy',
    duration: 2.25
  });

  const [formValidationWarning, setFormValidationWarning] = useState('');
  const [swapRotate, setSwapRotate] = useState(false);

  // Sync initialValues if passed from another tab or preset
  React.useEffect(() => {
    if (initialValues) {
      if (initialValues.origin) {
        setOriginAirport(initialValues.origin);
      } else if (initialValues.originCode) {
        const foundOrig = AIRPORTS.find(a => a.code === initialValues.originCode);
        if (foundOrig) setOriginAirport(foundOrig);
      }

      if (initialValues.destination) {
        setDestinationAirport(initialValues.destination);
      } else if (initialValues.destCode) {
        const foundDest = AIRPORTS.find(a => a.code === initialValues.destCode);
        if (foundDest) setDestinationAirport(foundDest);
      }

      if (initialValues.departure_date || initialValues.departureDate) {
        setDepartureDate(initialValues.departure_date || initialValues.departureDate);
      }

      setFormData(prev => ({
        ...prev,
        airline: initialValues.airline || prev.airline,
        class: initialValues.class || prev.class,
        stops: initialValues.stops || prev.stops,
        duration: initialValues.duration || prev.duration
      }));
      setFormValidationWarning('');
    }
  }, [initialValues]);

  // Swap Origin and Destination
  const handleSwapAirports = () => {
    setSwapRotate(true);
    const tempOrigin = originAirport;
    setOriginAirport(destinationAirport);
    setDestinationAirport(tempOrigin);
    setFormValidationWarning('');
    setTimeout(() => setSwapRotate(false), 300);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let parsedValue = value;
    if (name === 'duration') {
      parsedValue = parseFloat(value) || 0;
    }
    setFormData((prev) => ({ ...prev, [name]: parsedValue }));
  };

  const handleClassChange = (selectedClass) => {
    setFormData((prev) => ({ ...prev, class: selectedClass }));
  };

  // Quick Preset Handlers
  const applyPreset = (preset) => {
    if (preset.originCode) {
      const orig = AIRPORTS.find(a => a.code === preset.originCode);
      if (orig) setOriginAirport(orig);
    }
    if (preset.destCode) {
      const dest = AIRPORTS.find(a => a.code === preset.destCode);
      if (dest) setDestinationAirport(dest);
    }
    if (preset.departureDate) {
      setDepartureDate(preset.departureDate);
    }
    setFormData({
      airline: preset.airline || 'Vistara',
      departure_time: preset.departure_time || 'Morning',
      arrival_time: preset.arrival_time || 'Afternoon',
      stops: preset.stops || 'zero',
      class: preset.class || 'Economy',
      duration: preset.duration || 2.25
    });
    setFormValidationWarning('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!originAirport || !destinationAirport) {
      setFormValidationWarning('Please select both Origin and Destination airports.');
      return;
    }

    if (originAirport.code === destinationAirport.code) {
      setFormValidationWarning('Origin and Destination airports cannot be identical. Please select different airports.');
      return;
    }

    if (!departureDate) {
      setFormValidationWarning('Please select a valid departure travel date.');
      return;
    }

    // Validate date is not in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const depDateObj = new Date(departureDate);
    depDateObj.setHours(0, 0, 0, 0);

    if (depDateObj < today) {
      setFormValidationWarning('Departure date cannot be in the past. Please select today or a future date.');
      return;
    }

    if (formData.duration <= 0) {
      setFormValidationWarning('Flight duration must be greater than 0 hours.');
      return;
    }

    // Automatically calculate booking lead time (days_left = departure_date - current_date)
    const diffTime = depDateObj.getTime() - today.getTime();
    const calculatedDaysLeft = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    setFormValidationWarning('');

    // Prepare unified payload for backend with both departure_date and calculated days_left
    const payload = {
      origin_airport: originAirport,
      destination_airport: destinationAirport,
      source_city: originAirport.modelCity || originAirport.city,
      destination_city: destinationAirport.modelCity || destinationAirport.city,
      origin_code: originAirport.code,
      destination_code: destinationAirport.code,
      departure_date: departureDate, // YYYY-MM-DD
      days_left: calculatedDaysLeft,  // Automatically calculated lead time integer
      airline: formData.airline,
      departure_time: formData.departure_time,
      arrival_time: formData.arrival_time,
      stops: formData.stops,
      class: formData.class,
      duration: formData.duration
    };

    onPredict(payload);
  };

  return (
    <section id="predict" className="py-16 md:py-24 bg-aviation-950 relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-aviation-850 border border-electric-500/30 text-xs font-semibold text-electric-400 mb-3">
            <Gauge className="w-3.5 h-3.5" />
            <span>Global Flight Fare Intelligence</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Plan Your Flight
          </h2>
          <p className="text-base sm:text-lg text-slate-300 mt-2">
            Search worldwide airports, choose your departure date, and evaluate airfare estimates.
          </p>
        </div>

        {/* Quick Demo Test Scenarios */}
        <div className="mb-8 p-4 rounded-xl bg-aviation-900/60 border border-aviation-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-xs text-slate-300">
            <Sparkles className="w-4 h-4 text-electric-400" />
            <span className="font-semibold text-slate-200">Evaluation Test Routes:</span>
            <span className="text-slate-400 hidden md:inline">Click to prefill global or domestic routes</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {/* Global Corridor 1: London to Mumbai */}
            <button
              type="button"
              onClick={() => applyPreset({
                originCode: 'LHR',
                destCode: 'BOM',
                airline: 'British Airways',
                class: 'Economy',
                duration: 9.25,
                departureDate: getDefaultDateString(25),
                departure_time: 'Evening',
                arrival_time: 'Morning',
                stops: 'zero'
              })}
              className="text-xs px-3 py-1.5 rounded-lg bg-electric-500/10 hover:bg-electric-500/20 text-electric-300 border border-electric-500/30 transition-colors font-medium flex items-center space-x-1"
            >
              <span>🇬🇧 LHR → 🇮🇳 BOM (London → Mumbai, 25d)</span>
            </button>

            {/* Global Corridor 2: Dubai to Singapore */}
            <button
              type="button"
              onClick={() => applyPreset({
                originCode: 'DXB',
                destCode: 'SIN',
                airline: 'Emirates',
                class: 'Economy',
                duration: 7.5,
                departureDate: getDefaultDateString(14),
                departure_time: 'Morning',
                arrival_time: 'Evening',
                stops: 'zero'
              })}
              className="text-xs px-3 py-1.5 rounded-lg bg-electric-500/10 hover:bg-electric-500/20 text-electric-300 border border-electric-500/30 transition-colors font-medium flex items-center space-x-1"
            >
              <span>🇦🇪 DXB → 🇸🇬 SIN (Dubai → Singapore, 14d)</span>
            </button>

            {/* Global Corridor 3: New York to London */}
            <button
              type="button"
              onClick={() => applyPreset({
                originCode: 'JFK',
                destCode: 'LHR',
                airline: 'Virgin Atlantic',
                class: 'Economy',
                duration: 7.25,
                departureDate: getDefaultDateString(30),
                departure_time: 'Night',
                arrival_time: 'Morning',
                stops: 'zero'
              })}
              className="text-xs px-3 py-1.5 rounded-lg bg-electric-500/10 hover:bg-electric-500/20 text-electric-300 border border-electric-500/30 transition-colors font-medium flex items-center space-x-1"
            >
              <span>🇺🇸 JFK → 🇬🇧 LHR (New York → London, 30d)</span>
            </button>

            {/* Domestic Indian Trunk: Delhi to Mumbai */}
            <button
              type="button"
              onClick={() => applyPreset({
                originCode: 'DEL',
                destCode: 'BOM',
                airline: 'Vistara',
                class: 'Economy',
                duration: 2.25,
                departureDate: getDefaultDateString(10),
                departure_time: 'Morning',
                arrival_time: 'Afternoon',
                stops: 'zero'
              })}
              className="text-xs px-3 py-1.5 rounded-lg bg-tealAccent-500/10 hover:bg-tealAccent-500/20 text-tealAccent-300 border border-tealAccent-500/30 transition-colors font-medium flex items-center space-x-1"
            >
              <span>🇮🇳 DEL → BOM (Domestic Model, 10d)</span>
            </button>

            {/* Out-of-Domain Route Demo: Bogota to Santiago */}
            <button
              type="button"
              onClick={() => applyPreset({
                originCode: 'BOG',
                destCode: 'SCL',
                airline: 'Air India',
                class: 'Economy',
                duration: 6.0,
                departureDate: getDefaultDateString(12),
                departure_time: 'Morning',
                arrival_time: 'Afternoon',
                stops: 'zero'
              })}
              className="text-xs px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors font-mono"
            >
              <span>🇨🇴 BOG → 🇨🇱 SCL (Unsupported Safeguard)</span>
            </button>
          </div>
        </div>

        {/* Prediction Form Card */}
        <div className="glass-panel rounded-2xl p-6 sm:p-10 shadow-card-elevated border border-aviation-800">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Top Row: Travel Class Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-aviation-800/80 gap-4">
              <div>
                <label className="text-sm font-semibold text-white block">Travel Class</label>
                <p className="text-xs text-slate-400 mt-0.5">Select cabin tier for the predicted itinerary</p>
              </div>
              <div className="grid grid-cols-2 sm:flex p-1.5 rounded-xl bg-aviation-950 border border-aviation-800 gap-1 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleClassChange('Economy')}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    formData.class === 'Economy'
                      ? 'bg-electric-600 text-white shadow-glow-blue'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-aviation-900'
                  }`}
                >
                  Economy
                </button>
                <button
                  type="button"
                  onClick={() => handleClassChange('Premium Economy')}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    formData.class === 'Premium Economy'
                      ? 'bg-sky-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-aviation-900'
                  }`}
                >
                  Premium Economy
                </button>
                <button
                  type="button"
                  onClick={() => handleClassChange('Business')}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    formData.class === 'Business'
                      ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-aviation-900'
                  }`}
                >
                  Business
                </button>
                <button
                  type="button"
                  onClick={() => handleClassChange('First')}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    formData.class === 'First'
                      ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-aviation-900'
                  }`}
                >
                  First Class
                </button>
              </div>
            </div>

            {/* Worldwide Origin & Destination Search with Circular Swap Button */}
            <div className="relative">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
                
                {/* Origin Airport (5 cols on lg) */}
                <div className="lg:col-span-5">
                  <AirportSearch
                    label="1. Origin Airport (Worldwide)"
                    id="origin_airport"
                    selectedAirport={originAirport}
                    onSelectAirport={(airport) => {
                      setOriginAirport(airport);
                      setFormValidationWarning('');
                    }}
                    excludeCode={destinationAirport?.code}
                    placeholder="Search origin city, airport or code..."
                    iconColor="text-emerald-400"
                  />
                </div>

                {/* Circular Swap Button (2 cols on lg, centered) */}
                <div className="lg:col-span-2 flex justify-center py-2 lg:py-0">
                  <AirportSwapButton
                    onSwap={handleSwapAirports}
                  />
                </div>

                {/* Destination Airport (5 cols on lg) */}
                <div className="lg:col-span-5">
                  <AirportSearch
                    label="2. Destination Airport (Worldwide)"
                    id="destination_airport"
                    selectedAirport={destinationAirport}
                    onSelectAirport={(airport) => {
                      setDestinationAirport(airport);
                      setFormValidationWarning('');
                    }}
                    excludeCode={originAirport?.code}
                    placeholder="Search destination city, airport or code..."
                    iconColor="text-rose-400"
                  />
                </div>

              </div>

              {/* City/Airport Conflict Alert if any */}
              {formValidationWarning && (
                <div className="mt-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center space-x-3 text-amber-300 text-xs sm:text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-400" />
                  <span>{formValidationWarning}</span>
                </div>
              )}
            </div>

            {/* Departure Date Picker & Operating Carrier */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2 items-start">
              
              {/* Field 3: Advanced Departure Date Picker */}
              <div className="md:col-span-7">
                <DatePicker
                  selectedDate={departureDate}
                  onDateChange={(newDate) => {
                    setDepartureDate(newDate);
                    setFormValidationWarning('');
                  }}
                  label="3. Departure Date"
                  placeholder="Select your travel date"
                />
              </div>

              {/* Field 4: Operating Airline */}
              <div className="md:col-span-5 space-y-2">
                <label htmlFor="airline" className="block text-sm font-semibold text-slate-200">
                  4. Operating Carrier
                </label>
                <div className="relative">
                  <select
                    id="airline"
                    name="airline"
                    value={formData.airline}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-aviation-900 border border-aviation-700/80 text-white text-sm focus:outline-none focus:ring-2 focus:ring-electric-400 focus:border-transparent transition-all appearance-none cursor-pointer min-h-[58px]"
                  >
                    {AIRLINES.map((a) => (
                      <option key={a.name} value={a.name} className="bg-aviation-900 text-white">
                        {a.name} ({a.code})
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                    <Plane className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">Supports major global & domestic airlines</p>
              </div>

            </div>

            {/* Grid: Departure Window, Arrival Window, Stops, Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
              
              {/* Field 5: Departure Time */}
              <div className="space-y-2">
                <label htmlFor="departure_time" className="block text-sm font-semibold text-slate-200">
                  5. Departure Time Window
                </label>
                <div className="relative">
                  <select
                    id="departure_time"
                    name="departure_time"
                    value={formData.departure_time}
                    onChange={handleChange}
                    className="w-full px-3.5 py-3 rounded-xl bg-aviation-900 border border-aviation-700/80 text-white text-sm focus:outline-none focus:ring-2 focus:ring-electric-400 focus:border-transparent transition-all appearance-none cursor-pointer"
                  >
                    {TIME_WINDOWS.map((t) => (
                      <option key={t.value} value={t.value} className="bg-aviation-900 text-white">
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
                    <Clock className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              </div>

              {/* Field 6: Arrival Time */}
              <div className="space-y-2">
                <label htmlFor="arrival_time" className="block text-sm font-semibold text-slate-200">
                  6. Arrival Time Window
                </label>
                <div className="relative">
                  <select
                    id="arrival_time"
                    name="arrival_time"
                    value={formData.arrival_time}
                    onChange={handleChange}
                    className="w-full px-3.5 py-3 rounded-xl bg-aviation-900 border border-aviation-700/80 text-white text-sm focus:outline-none focus:ring-2 focus:ring-electric-400 focus:border-transparent transition-all appearance-none cursor-pointer"
                  >
                    {TIME_WINDOWS.map((t) => (
                      <option key={t.value} value={t.value} className="bg-aviation-900 text-white">
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
                    <Clock className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              </div>

              {/* Field 7: Stops */}
              <div className="space-y-2">
                <label htmlFor="stops" className="block text-sm font-semibold text-slate-200">
                  7. Number of Stops
                </label>
                <div className="relative">
                  <select
                    id="stops"
                    name="stops"
                    value={formData.stops}
                    onChange={handleChange}
                    className="w-full px-3.5 py-3 rounded-xl bg-aviation-900 border border-aviation-700/80 text-white text-sm focus:outline-none focus:ring-2 focus:ring-electric-400 focus:border-transparent transition-all appearance-none cursor-pointer"
                  >
                    {STOP_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value} className="bg-aviation-900 text-white">
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
                    <Gauge className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              </div>

              {/* Field 8: Automatic Flight Duration Estimation */}
              <div>
                <FlightDurationEstimator
                  origin={originAirport}
                  destination={destinationAirport}
                  onChangeDuration={(dur) => {
                    setFormData((prev) => ({ ...prev, duration: dur }));
                  }}
                  label="8. Estimated Average Flight Time"
                  id="duration"
                />
              </div>

            </div>

            {/* Error Message from Backend if any */}
            {error && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start space-x-3 text-rose-300 text-sm">
                <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400 mt-0.5" />
                <div>
                  <p className="font-semibold text-rose-200">Prediction Engine Notice</p>
                  <p className="text-xs mt-0.5 text-rose-300">{error}</p>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-aviation-800/80">
              <div className="text-xs text-slate-400 flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-tealAccent-400 flex-shrink-0" />
                <span>
                  Booking lead time is automatically computed from your selected departure date.
                </span>
              </div>

              <button
                type="submit"
                disabled={isLoading || !!formValidationWarning}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-electric-600 via-electric-500 to-tealAccent-600 hover:from-electric-500 hover:to-tealAccent-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-glow-blue transition-all duration-200 text-base"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin text-white" />
                    <span>Evaluating ML Model...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 text-white" />
                    <span>Predict Airfare</span>
                  </>
                )}
              </button>
            </div>

          </form>
        </div>

      </div>
    </section>
  );
}
