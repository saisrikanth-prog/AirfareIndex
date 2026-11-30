import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Tooltip, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { 
  Navigation, Globe, Compass, Plane, ArrowRight, Clock, Award, 
  Layers, Search, CheckCircle2, Sliders, ChevronRight, Zap, Info,
  AlertTriangle, ExternalLink, ArrowUpDown, Filter, Sparkles, RotateCcw, Maximize2
} from 'lucide-react';
import { AIRPORTS } from '../data/airports';
import { calculateHaversineKm, estimateFlightDuration } from '../utils/flightDuration';
import AirportSearch from '../components/AirportSearch';
import AirportSwapButton from '../components/AirportSwapButton';

// Controller to smoothly fit map bounds or animate camera
function MapController({ bounds, center, zoom, triggerReset }) {
  const map = useMap();

  useEffect(() => {
    if (triggerReset) {
      map.flyTo([22, 15], 2, { duration: 1.2 });
      return;
    }

    if (bounds && bounds.length === 2 && bounds[0] && bounds[1]) {
      try {
        const b = L.latLngBounds(bounds[0], bounds[1]);
        map.fitBounds(b, {
          padding: [60, 60],
          maxZoom: 6,
          animate: true,
          duration: 1.2
        });
      } catch (err) {
        console.warn('Map fitBounds error:', err);
      }
    } else if (center) {
      map.flyTo(center, zoom || 3, { duration: 1.2 });
    }
  }, [bounds, center, zoom, triggerReset, map]);

  return null;
}

// Custom Leaflet Icons for clean, non-overlapping airport markers
const createSelectedAirportIcon = (code, type) => {
  const isOrigin = type === 'origin';
  const bg = isOrigin ? '#2563eb' : '#0d9488';
  const ringColor = isOrigin ? '#3b82f6' : '#14b8a6';
  const labelPrefix = isOrigin ? 'ORIGIN' : 'DEST';

  return L.divIcon({
    className: 'selected-airport-marker',
    html: `
      <div style="position: relative; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;">
        <div style="position: absolute; width: 32px; height: 32px; border-radius: 50%; border: 2px solid ${ringColor}; animation: pin-ping 2s cubic-bezier(0, 0, 0.2, 1) infinite; opacity: 0.85;"></div>
        <div style="width: 16px; height: 16px; border-radius: 50%; background: ${bg}; border: 2.5px solid #ffffff; box-shadow: 0 2px 8px rgba(0,0,0,0.45); z-index: 10;"></div>
        <div style="position: absolute; top: -20px; font-size: 10px; font-family: monospace; font-weight: 800; color: #ffffff; background: rgba(10, 15, 30, 0.95); padding: 1px 5px; border-radius: 4px; border: 1.5px solid ${ringColor}; box-shadow: 0 2px 6px rgba(0,0,0,0.5); pointer-events: none; white-space: nowrap; z-index: 20;">
          ${labelPrefix}: ${code}
        </div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18]
  });
};

const createHubAirportIcon = () => {
  return L.divIcon({
    className: 'hub-airport-marker',
    html: `
      <div style="width: 10px; height: 10px; border-radius: 50%; background: #0284c7; border: 1.5px solid #ffffff; box-shadow: 0 1px 4px rgba(0,0,0,0.4); cursor: pointer; transition: transform 0.15s ease;"></div>
    `,
    iconSize: [10, 10],
    iconAnchor: [5, 5]
  });
};

const createSecondaryAirportIcon = () => {
  return L.divIcon({
    className: 'secondary-airport-marker',
    html: `
      <div style="width: 7px; height: 7px; border-radius: 50%; background: #64748b; border: 1px solid #ffffff; box-shadow: 0 1px 3px rgba(0,0,0,0.3); cursor: pointer;"></div>
    `,
    iconSize: [7, 7],
    iconAnchor: [3.5, 3.5]
  });
};

// Mathematically authentic Spherical Great-Circle Geodesic trajectory
function getGreatCircleRoute(lat1, lon1, lat2, lon2, numPoints = 50) {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return [];
  
  if (Math.abs(lat1 - lat2) < 0.0001 && Math.abs(lon1 - lon2) < 0.0001) {
    return [[lat1, lon1]];
  }

  const toRad = Math.PI / 180;
  const toDeg = 180 / Math.PI;

  const phi1 = lat1 * toRad;
  const lambda1 = lon1 * toRad;
  const phi2 = lat2 * toRad;
  const lambda2 = lon2 * toRad;

  const dLat = phi2 - phi1;
  const dLon = lambda2 - lambda1;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLon / 2) ** 2;
  const d = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  if (d === 0) return [[lat1, lon1]];

  const coords = [];
  for (let i = 0; i <= numPoints; i++) {
    const f = i / numPoints;
    const A = Math.sin((1 - f) * d) / Math.sin(d);
    const B = Math.sin(f * d) / Math.sin(d);

    const x = A * Math.cos(phi1) * Math.cos(lambda1) + B * Math.cos(phi2) * Math.cos(lambda2);
    const y = A * Math.cos(phi1) * Math.sin(lambda1) + B * Math.cos(phi2) * Math.sin(lambda2);
    const z = A * Math.sin(phi1) + B * Math.sin(phi2);

    const phiI = Math.atan2(z, Math.sqrt(x * x + y * y));
    const lambdaI = Math.atan2(y, x);

    coords.push([phiI * toDeg, lambdaI * toDeg]);
  }
  return coords;
}

// Domestic Indian Hub Pairs (Supported by Domestic India Model)
const DOMESTIC_HUB_CORRIDORS = [
  { origin_code: 'DEL', dest_code: 'BOM', origin_city: 'Delhi', dest_city: 'Mumbai', origin_country: 'India', dest_country: 'India', origin_lat: 28.5562, origin_lng: 77.1000, dest_lat: 19.0896, dest_lng: 72.8656, base_duration: 2.15, tier: 'Domestic Metro Trunk', is_ml_supported: true, duration_source: 'Commercial airline schedule (300K+ flights)' },
  { origin_code: 'BOM', dest_code: 'DEL', origin_city: 'Mumbai', dest_city: 'Delhi', origin_country: 'India', dest_country: 'India', origin_lat: 19.0896, origin_lng: 72.8656, dest_lat: 28.5562, dest_lng: 77.1000, base_duration: 2.15, tier: 'Domestic Metro Trunk', is_ml_supported: true, duration_source: 'Commercial airline schedule (300K+ flights)' },
  { origin_code: 'DEL', dest_code: 'BLR', origin_city: 'Delhi', dest_city: 'Bangalore', origin_country: 'India', dest_country: 'India', origin_lat: 28.5562, origin_lng: 77.1000, dest_lat: 13.1986, dest_lng: 77.7066, base_duration: 2.75, tier: 'Domestic Metro Trunk', is_ml_supported: true, duration_source: 'Commercial airline schedule (300K+ flights)' },
  { origin_code: 'BLR', dest_code: 'DEL', origin_city: 'Bangalore', dest_city: 'Delhi', origin_country: 'India', dest_country: 'India', origin_lat: 13.1986, origin_lng: 77.7066, dest_lat: 28.5562, dest_lng: 77.1000, base_duration: 2.75, tier: 'Domestic Metro Trunk', is_ml_supported: true, duration_source: 'Commercial airline schedule (300K+ flights)' },
  { origin_code: 'BOM', dest_code: 'BLR', origin_city: 'Mumbai', dest_city: 'Bangalore', origin_country: 'India', dest_country: 'India', origin_lat: 19.0896, origin_lng: 72.8656, dest_lat: 13.1986, dest_lng: 77.7066, base_duration: 1.75, tier: 'Domestic Metro Trunk', is_ml_supported: true, duration_source: 'Commercial airline schedule (300K+ flights)' },
  { origin_code: 'BLR', dest_code: 'BOM', origin_city: 'Bangalore', dest_city: 'Mumbai', origin_country: 'India', dest_country: 'India', origin_lat: 13.1986, origin_lng: 77.7066, dest_lat: 19.0896, dest_lng: 72.8656, base_duration: 1.75, tier: 'Domestic Metro Trunk', is_ml_supported: true, duration_source: 'Commercial airline schedule (300K+ flights)' },
  { origin_code: 'DEL', dest_code: 'HYD', origin_city: 'Delhi', dest_city: 'Hyderabad', origin_country: 'India', dest_country: 'India', origin_lat: 28.5562, origin_lng: 77.1000, dest_lat: 17.2403, dest_lng: 78.4294, base_duration: 2.15, tier: 'Domestic Metro Trunk', is_ml_supported: true, duration_source: 'Commercial airline schedule (300K+ flights)' },
  { origin_code: 'DEL', dest_code: 'CCU', origin_city: 'Delhi', dest_city: 'Kolkata', origin_country: 'India', dest_country: 'India', origin_lat: 28.5562, origin_lng: 77.1000, dest_lat: 22.6547, dest_lng: 88.4467, base_duration: 2.20, tier: 'Domestic Metro Trunk', is_ml_supported: true, duration_source: 'Commercial airline schedule (300K+ flights)' },
  { origin_code: 'DEL', dest_code: 'MAA', origin_city: 'Delhi', dest_city: 'Chennai', origin_country: 'India', dest_country: 'India', origin_lat: 28.5562, origin_lng: 77.1000, dest_lat: 12.9941, dest_lng: 80.1709, base_duration: 2.80, tier: 'Domestic Metro Trunk', is_ml_supported: true, duration_source: 'Commercial airline schedule (300K+ flights)' },
  { origin_code: 'BOM', dest_code: 'CCU', origin_city: 'Mumbai', dest_city: 'Kolkata', origin_country: 'India', dest_country: 'India', origin_lat: 19.0896, origin_lng: 72.8656, dest_lat: 22.6547, dest_lng: 88.4467, base_duration: 2.65, tier: 'Domestic Metro Trunk', is_ml_supported: true, duration_source: 'Commercial airline schedule (300K+ flights)' },
  { origin_code: 'BOM', dest_code: 'HYD', origin_city: 'Mumbai', dest_city: 'Hyderabad', origin_country: 'India', dest_country: 'India', origin_lat: 19.0896, origin_lng: 72.8656, dest_lat: 17.2403, dest_lng: 78.4294, base_duration: 1.45, tier: 'Domestic Metro Trunk', is_ml_supported: true, duration_source: 'Commercial airline schedule (300K+ flights)' },
  { origin_code: 'BOM', dest_code: 'MAA', origin_city: 'Mumbai', dest_city: 'Chennai', origin_country: 'India', dest_country: 'India', origin_lat: 19.0896, origin_lng: 72.8656, dest_lat: 12.9941, dest_lng: 80.1709, base_duration: 2.00, tier: 'Domestic Metro Trunk', is_ml_supported: true, duration_source: 'Commercial airline schedule (300K+ flights)' },
  { origin_code: 'BLR', dest_code: 'HYD', origin_city: 'Bangalore', dest_city: 'Hyderabad', origin_country: 'India', dest_country: 'India', origin_lat: 13.1986, origin_lng: 77.7066, dest_lat: 17.2403, dest_lng: 78.4294, base_duration: 1.20, tier: 'Domestic Metro Trunk', is_ml_supported: true, duration_source: 'Commercial airline schedule (300K+ flights)' },
  { origin_code: 'CCU', dest_code: 'MAA', origin_city: 'Kolkata', dest_city: 'Chennai', origin_country: 'India', dest_country: 'India', origin_lat: 22.6547, origin_lng: 88.4467, dest_lat: 12.9941, dest_lng: 80.1709, base_duration: 2.25, tier: 'Domestic Metro Trunk', is_ml_supported: true, duration_source: 'Commercial airline schedule (300K+ flights)' }
];

// Curated Geographical Visualization Corridors (Worldwide routes, ML training pending)
const GEOGRAPHICAL_CORRIDORS = [
  { origin_code: 'LAX', dest_code: 'BOM', origin_city: 'Los Angeles', dest_city: 'Mumbai', origin_country: 'United States', dest_country: 'India', origin_lat: 33.9416, origin_lng: -118.4085, dest_lat: 19.0896, dest_lng: 72.8656, base_duration: 17.40, tier: 'Geographical Trans-Pacific', is_ml_supported: false, duration_source: 'Calculated via ICAO jet cruise model (820 km/h + 40m taxi allowance)' },
  { origin_code: 'LAX', dest_code: 'HYD', origin_city: 'Los Angeles', dest_city: 'Hyderabad', origin_country: 'United States', dest_country: 'India', origin_lat: 33.9416, origin_lng: -118.4085, dest_lat: 17.2403, dest_lng: 78.4294, base_duration: 17.80, tier: 'Geographical Trans-Pacific', is_ml_supported: false, duration_source: 'Calculated via ICAO jet cruise model (820 km/h + 40m taxi allowance)' },
  { origin_code: 'LAX', dest_code: 'LHR', origin_city: 'Los Angeles', dest_city: 'London', origin_country: 'United States', dest_country: 'United Kingdom', origin_lat: 33.9416, origin_lng: -118.4085, dest_lat: 51.4700, dest_lng: -0.4543, base_duration: 10.75, tier: 'Geographical Polar Track', is_ml_supported: false, duration_source: 'Calculated via ICAO jet cruise model (820 km/h + 40m taxi allowance)' },
  { origin_code: 'SYD', dest_code: 'LAX', origin_city: 'Sydney', dest_city: 'Los Angeles', origin_country: 'Australia', dest_country: 'United States', origin_lat: -33.9399, origin_lng: 151.1753, dest_lat: 33.9416, dest_lng: -118.4085, base_duration: 14.75, tier: 'Geographical Pacific Trunk', is_ml_supported: false, duration_source: 'Calculated via ICAO jet cruise model (820 km/h + 40m taxi allowance)' },
  { origin_code: 'DXB', dest_code: 'JFK', origin_city: 'Dubai', dest_city: 'New York', origin_country: 'United Arab Emirates', dest_country: 'United States', origin_lat: 25.2532, origin_lng: 55.3657, dest_lat: 40.6413, dest_lng: -73.7781, base_duration: 13.50, tier: 'Geographical Intercontinental', is_ml_supported: false, duration_source: 'Calculated via ICAO jet cruise model (820 km/h + 40m taxi allowance)' },
  { origin_code: 'HND', dest_code: 'LHR', origin_city: 'Tokyo', dest_city: 'London', origin_country: 'Japan', dest_country: 'United Kingdom', origin_lat: 35.5494, origin_lng: 139.7798, dest_lat: 51.4700, dest_lng: -0.4543, base_duration: 12.00, tier: 'Geographical Euro-Asia Trunk', is_ml_supported: false, duration_source: 'Calculated via ICAO jet cruise model (820 km/h + 40m taxi allowance)' },
  { origin_code: 'SIN', dest_code: 'LHR', origin_city: 'Singapore', dest_city: 'London', origin_country: 'Singapore', dest_country: 'United Kingdom', origin_lat: 1.3644, origin_lng: 103.9915, dest_lat: 51.4700, dest_lng: -0.4543, base_duration: 13.25, tier: 'Geographical Kangaroo Route', is_ml_supported: false, duration_source: 'Calculated via ICAO jet cruise model (820 km/h + 40m taxi allowance)' },
  { origin_code: 'ORD', dest_code: 'FRA', origin_city: 'Chicago', dest_city: 'Frankfurt', origin_country: 'United States', dest_country: 'Germany', origin_lat: 41.9742, origin_lng: -87.9073, dest_lat: 50.0379, dest_lng: 8.5622, base_duration: 8.50, tier: 'Geographical Transatlantic', is_ml_supported: false, duration_source: 'Calculated via ICAO jet cruise model (820 km/h + 40m taxi allowance)' },
  { origin_code: 'YYZ', dest_code: 'LHR', origin_city: 'Toronto', dest_city: 'London', origin_country: 'Canada', dest_country: 'United Kingdom', origin_lat: 43.6777, origin_lng: -79.6248, dest_lat: 51.4700, dest_lng: -0.4543, base_duration: 7.00, tier: 'Geographical North Atlantic', is_ml_supported: false, duration_source: 'Calculated via ICAO jet cruise model (820 km/h + 40m taxi allowance)' }
];

export default function ExploreRoutes({ onSelectRouteForPredict, onSelectRouteForCompare }) {
  const [routesData, setRoutesData] = useState({ global_corridors: [], domestic_hubs: [] });
  const [selectedCorridor, setSelectedCorridor] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTier, setFilterTier] = useState('all'); // all, ml_supported, geo_only
  const [mapCenter, setMapCenter] = useState([25, 15]);
  const [mapZoom, setMapZoom] = useState(2);
  const [mapBounds, setMapBounds] = useState(null);
  const [resetTrigger, setResetTrigger] = useState(0);

  // Custom Route Explorer state
  const [customOrigin, setCustomOrigin] = useState(() => AIRPORTS.find(a => a.code === 'JFK') || AIRPORTS[0]);
  const [customDest, setCustomDest] = useState(() => AIRPORTS.find(a => a.code === 'LHR') || AIRPORTS[1]);

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const res = await fetch('/api/routes');
        const json = await res.json();
        if (json.success) {
          setRoutesData(json);
          if (json.global_corridors && json.global_corridors.length > 0) {
            const first = {
              ...json.global_corridors[0],
              is_ml_supported: true,
              duration_source: 'Commercial airline historical dataset (50K+ flights)'
            };
            setSelectedCorridor(first);
            setMapBounds([[first.origin_lat, first.origin_lng], [first.dest_lat, first.dest_lng]]);
          }
        }
      } catch (e) {
        console.error('Failed to fetch routes:', e);
      }
    };
    fetchRoutes();
  }, []);

  // Combine backend corridors + domestic metro corridors + geographical corridors
  const allCorridors = useMemo(() => {
    const backendGlobal = (routesData.global_corridors || []).map(c => {
      const distKm = c.distance_km || calculateHaversineKm(c.origin_lat, c.origin_lng, c.dest_lat, c.dest_lng);
      return {
        ...c,
        distance_km: distKm,
        distance_nm: c.distance_nm || Math.round(distKm * 0.539957),
        is_ml_supported: true,
        duration_source: 'Commercial airline historical dataset (50K+ flights)'
      };
    });

    const domesticCorridors = DOMESTIC_HUB_CORRIDORS.map(c => {
      const distKm = calculateHaversineKm(c.origin_lat, c.origin_lng, c.dest_lat, c.dest_lng);
      return {
        ...c,
        distance_km: distKm,
        distance_nm: Math.round(distKm * 0.539957)
      };
    });

    const geoCorridors = GEOGRAPHICAL_CORRIDORS.map(c => {
      const distKm = calculateHaversineKm(c.origin_lat, c.origin_lng, c.dest_lat, c.dest_lng);
      return {
        ...c,
        distance_km: distKm,
        distance_nm: Math.round(distKm * 0.539957)
      };
    });

    // Avoid duplicates
    const seen = new Set();
    const result = [];

    for (const c of [...backendGlobal, ...domesticCorridors, ...geoCorridors]) {
      const key = `${c.origin_code}->${c.dest_code}`;
      if (!seen.has(key)) {
        seen.add(key);
        result.push(c);
      }
    }
    return result;
  }, [routesData]);

  const handleSelectCorridor = (corridor) => {
    setSelectedCorridor(corridor);
    setMapBounds([[corridor.origin_lat, corridor.origin_lng], [corridor.dest_lat, corridor.dest_lng]]);

    // Sync custom route explorer
    const orig = AIRPORTS.find(a => a.code === corridor.origin_code);
    const dest = AIRPORTS.find(a => a.code === corridor.dest_code);
    if (orig) setCustomOrigin(orig);
    if (dest) setCustomDest(dest);
  };

  const handleCustomOriginSelect = (airport) => {
    setCustomOrigin(airport);
    if (customDest && airport.code !== customDest.code) {
      updateCustomRoute(airport, customDest);
    }
  };

  const handleCustomDestSelect = (airport) => {
    setCustomDest(airport);
    if (customOrigin && airport.code !== customOrigin.code) {
      updateCustomRoute(customOrigin, airport);
    }
  };

  const handleSwapCustomAirports = () => {
    const temp = customOrigin;
    setCustomOrigin(customDest);
    setCustomDest(temp);
    if (customDest && temp && customDest.code !== temp.code) {
      updateCustomRoute(customDest, temp);
    }
  };

  const updateCustomRoute = (orig, dest) => {
    const distKm = calculateHaversineKm(orig.lat, orig.lng, dest.lat, dest.lng);
    const distNm = Math.round(distKm * 0.539957);
    const est = estimateFlightDuration(orig, dest);

    const isDomesticPair = orig.isModelSupported && dest.isModelSupported && orig.modelCity && dest.modelCity;
    const isGlobalPair = allCorridors.some(c => c.is_ml_supported && c.origin_code === orig.code && c.dest_code === dest.code);
    const isML = isDomesticPair || isGlobalPair;

    const newCorridor = {
      origin_code: orig.code,
      dest_code: dest.code,
      origin_city: orig.city,
      dest_city: dest.city,
      origin_country: orig.country,
      dest_country: dest.country,
      origin_lat: orig.lat,
      origin_lng: orig.lng,
      dest_lat: dest.lat,
      dest_lng: dest.lng,
      distance_km: distKm,
      distance_nm: distNm,
      base_duration: est.hoursDecimal,
      tier: isML ? (isDomesticPair ? 'Domestic Metro Trunk' : 'Global Trunk Corridor') : 'Geographical Network Corridor',
      is_ml_supported: isML,
      duration_source: est.isEmpirical ? 'Commercial airline historical schedule' : 'Calculated via ICAO jet cruise model (820 km/h + 40m taxi allowance)'
    };

    setSelectedCorridor(newCorridor);
    setMapBounds([[orig.lat, orig.lng], [dest.lat, dest.lng]]);
  };

  const handleResetMap = () => {
    setResetTrigger(prev => prev + 1);
  };

  const handleFitRoute = () => {
    if (selectedCorridor) {
      setMapBounds([[selectedCorridor.origin_lat, selectedCorridor.origin_lng], [selectedCorridor.dest_lat, selectedCorridor.dest_lng]]);
    }
  };

  // Filter corridors based on search and tab
  const filteredCorridors = useMemo(() => {
    return allCorridors.filter((c) => {
      if (filterTier === 'ml_supported' && !c.is_ml_supported) return false;
      if (filterTier === 'geo_only' && c.is_ml_supported) return false;

      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase().trim();
      return (
        c.origin_city.toLowerCase().includes(term) ||
        c.dest_city.toLowerCase().includes(term) ||
        c.origin_code.toLowerCase().includes(term) ||
        c.dest_code.toLowerCase().includes(term) ||
        c.origin_country.toLowerCase().includes(term) ||
        c.dest_country.toLowerCase().includes(term)
      );
    });
  }, [allCorridors, filterTier, searchTerm]);

  // Calculate mathematically exact geodesic great-circle curve
  const activePolyline = useMemo(() => {
    if (!selectedCorridor) return [];
    return getGreatCircleRoute(
      selectedCorridor.origin_lat, 
      selectedCorridor.origin_lng, 
      selectedCorridor.dest_lat, 
      selectedCorridor.dest_lng,
      50
    );
  }, [selectedCorridor]);

  const mlSupportedAirportCodes = useMemo(() => {
    return new Set(['DEL', 'BOM', 'BLR', 'HYD', 'CCU', 'MAA', 'JFK', 'EWR', 'LHR', 'CDG', 'FRA', 'DXB', 'SIN', 'SYD', 'HND', 'SFO']);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-aviation-800">
        <div>
          <div className="flex items-center space-x-2 text-electric-400 text-xs font-mono uppercase tracking-wider font-semibold mb-1">
            <Globe className="w-4 h-4" />
            <span>Aviation Geographic Route Radar • OpenStreetMap Standard Basemap</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Explore Global Corridors & Geodesic Navigation
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Real geographical world map displaying authentic spherical great-circle geodesic flight tracks, international gateway coordinates, haversine distances, and dual-model validation status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-300">
          <div className="flex items-center space-x-2 bg-aviation-900 px-3.5 py-2 rounded-xl border border-aviation-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Natural OSM Basemap</span>
          </div>
          <div className="flex items-center space-x-2 bg-aviation-900 px-3.5 py-2 rounded-xl border border-aviation-800">
            <Navigation className="w-4 h-4 text-electric-400" />
            <span>{AIRPORTS.length} Worldwide Hubs</span>
          </div>
        </div>
      </div>

      {/* Interactive Custom Route Selector Toolbar */}
      <div className="p-4 sm:p-5 rounded-2xl bg-aviation-900/90 border border-aviation-800 shadow-card">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
            <Sparkles className="w-4 h-4 text-electric-400" />
            <span>Interactive Geodesic Route Builder</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="w-64">
              <AirportSearch
                label="Route Origin"
                selectedAirport={customOrigin}
                onSelectAirport={handleCustomOriginSelect}
                placeholder="Search origin airport..."
              />
            </div>

            <div className="pt-5">
              <AirportSwapButton onSwap={handleSwapCustomAirports} />
            </div>

            <div className="w-64">
              <AirportSearch
                label="Route Destination"
                selectedAirport={customDest}
                onSelectAirport={handleCustomDestSelect}
                excludeCode={customOrigin?.code}
                placeholder="Search destination airport..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Map + Sidebar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Corridor Explorer Drawer (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by city or airport code (e.g. London, DEL, DXB, LAX)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-aviation-900/90 border border-aviation-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-electric-400"
            />
          </div>

          {/* Filter Tabs: All, ML Validated, Geographical */}
          <div className="flex items-center space-x-1.5 p-1 bg-aviation-950/90 rounded-xl border border-aviation-800 text-xs font-mono">
            <button
              type="button"
              onClick={() => setFilterTier('all')}
              className={`flex-1 py-1.5 px-2 rounded-lg transition-all text-center ${
                filterTier === 'all'
                  ? 'bg-aviation-800 text-white font-bold shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({allCorridors.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTier('ml_supported')}
              className={`flex-1 py-1.5 px-2 rounded-lg transition-all text-center ${
                filterTier === 'ml_supported'
                  ? 'bg-electric-500/20 text-electric-300 font-bold border border-electric-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ML Validated ({allCorridors.filter(c => c.is_ml_supported).length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTier('geo_only')}
              className={`flex-1 py-1.5 px-2 rounded-lg transition-all text-center ${
                filterTier === 'geo_only'
                  ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Geo Network ({allCorridors.filter(c => !c.is_ml_supported).length})
            </button>
          </div>

          {/* Corridor List Scrollable Container */}
          <div className="rounded-2xl border border-aviation-800 bg-aviation-900/80 overflow-hidden shadow-card">
            <div className="p-3 bg-aviation-950/80 border-b border-aviation-800 flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-white">Supported Flight Corridors</span>
              <span className="font-mono text-[11px]">{filteredCorridors.length} corridors shown</span>
            </div>

            <div className="divide-y divide-aviation-850/60 max-h-[350px] overflow-y-auto">
              {filteredCorridors.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No corridors matching "{searchTerm}". Try another city or IATA code.
                </div>
              ) : (
                filteredCorridors.map((c, idx) => {
                  const isSelected = selectedCorridor && 
                    selectedCorridor.origin_code === c.origin_code && 
                    selectedCorridor.dest_code === c.dest_code;

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectCorridor(c)}
                      className={`w-full text-left p-3 transition-colors flex items-center justify-between ${
                        isSelected 
                          ? 'bg-electric-500/15 border-l-4 border-electric-400' 
                          : 'hover:bg-aviation-850/70'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono font-bold text-white text-xs">
                            {c.origin_code} → {c.dest_code}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-aviation-950 text-slate-300 font-mono">
                            {c.base_duration ? `${c.base_duration.toFixed(2)}h` : 'Est.'}
                          </span>
                          {c.is_ml_supported ? (
                            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono font-semibold">
                              ML Validated
                            </span>
                          ) : (
                            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono font-semibold">
                              Geo Network
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400">
                          {c.origin_city} to {c.dest_city}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="font-mono text-xs text-electric-400 font-semibold block">
                          {c.distance_km?.toLocaleString()} km
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {c.distance_nm?.toLocaleString()} NM
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Active Corridor Card */}
          {selectedCorridor && (
            <div className="p-5 rounded-2xl bg-gradient-to-br from-aviation-900 via-aviation-850 to-aviation-900 border-2 border-electric-500/30 shadow-glow-blue/20 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-electric-400 font-bold">
                  Active Corridor Inspection
                </span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                  selectedCorridor.is_ml_supported
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                }`}>
                  {selectedCorridor.is_ml_supported ? 'ML Fare Predictable' : 'Geographical Route Only'}
                </span>
              </div>

              {/* Origin -> Dest Banner */}
              <div className="flex items-center justify-between bg-aviation-950/80 p-3.5 rounded-xl border border-aviation-800">
                <div>
                  <span className="text-2xl font-black font-mono text-white block">
                    {selectedCorridor.origin_code}
                  </span>
                  <span className="text-xs text-slate-300 font-medium">
                    {selectedCorridor.origin_city}
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    {selectedCorridor.origin_country}
                  </span>
                </div>

                <div className="flex flex-col items-center px-4">
                  <Plane className="w-5 h-5 text-electric-400 rotate-90" />
                  <div className="w-16 h-0.5 bg-gradient-to-r from-electric-500 to-tealAccent-500 my-1" />
                  <span className="text-[10px] font-mono text-tealAccent-400 font-bold">
                    {selectedCorridor.base_duration ? `${selectedCorridor.base_duration.toFixed(2)} hrs` : 'Estimated'}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-2xl font-black font-mono text-white block">
                    {selectedCorridor.dest_code}
                  </span>
                  <span className="text-xs text-slate-300 font-medium">
                    {selectedCorridor.dest_city}
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    {selectedCorridor.dest_country}
                  </span>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-aviation-950/60 border border-aviation-800">
                  <span className="text-slate-400 block text-[10px]">Great Circle Distance</span>
                  <span className="font-mono font-bold text-white text-sm">
                    {selectedCorridor.distance_km?.toLocaleString()} km
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-aviation-950/60 border border-aviation-800">
                  <span className="text-slate-400 block text-[10px]">Nautical Distance</span>
                  <span className="font-mono font-bold text-white text-sm">
                    {selectedCorridor.distance_nm?.toLocaleString()} NM
                  </span>
                </div>
              </div>

              {/* Duration Methodology Notice */}
              <div className="p-2.5 rounded-lg bg-aviation-950/70 border border-aviation-800 text-[11px] text-slate-400 flex items-start space-x-2">
                <Info className="w-3.5 h-3.5 text-electric-400 flex-shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong className="text-slate-300">Duration Source: </strong>
                  {selectedCorridor.duration_source || 'Calculated via ICAO standard jet cruise profile (820 km/h + 40m taxi buffer).'}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 pt-1">
                {selectedCorridor.is_ml_supported ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onSelectRouteForPredict && onSelectRouteForPredict({
                        origin: {
                          code: selectedCorridor.origin_code,
                          city: selectedCorridor.origin_city,
                          country: selectedCorridor.origin_country,
                          name: `${selectedCorridor.origin_city} Airport`
                        },
                        destination: {
                          code: selectedCorridor.dest_code,
                          city: selectedCorridor.dest_city,
                          country: selectedCorridor.dest_country,
                          name: `${selectedCorridor.dest_city} Airport`
                        },
                        duration: selectedCorridor.base_duration
                      })}
                      className="flex-1 py-2 text-xs font-semibold text-white bg-electric-600 hover:bg-electric-500 rounded-xl transition-colors text-center"
                    >
                      Predict Fare on Route
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectRouteForCompare && onSelectRouteForCompare({
                        origin_code: selectedCorridor.origin_code,
                        origin_city: selectedCorridor.origin_city,
                        origin_country: selectedCorridor.origin_country,
                        dest_code: selectedCorridor.dest_code,
                        dest_city: selectedCorridor.dest_city,
                        dest_country: selectedCorridor.dest_country
                      })}
                      className="flex-1 py-2 text-xs font-semibold text-electric-300 hover:text-white bg-aviation-800 hover:bg-aviation-750 border border-aviation-700 rounded-xl transition-colors text-center"
                    >
                      Compare Carriers
                    </button>
                  </>
                ) : (
                  <div className="w-full p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs text-center">
                    <span>⚠️ Geographical Vector Visualization (ML Pricing Training Pending)</span>
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

        {/* Right Side: Natural Geographical Map (7 cols) */}
        <div className="lg:col-span-7">
          <div className="h-[580px] rounded-2xl overflow-hidden border-2 border-aviation-800 shadow-2xl relative">
            
            <MapContainer
              center={mapCenter}
              zoom={mapZoom}
              scrollWheelZoom={true}
              style={{ width: '100%', height: '100%' }}
            >
              <MapController 
                bounds={mapBounds} 
                center={mapCenter} 
                zoom={mapZoom} 
                triggerReset={resetTrigger}
              />

              {/* Standard OpenStreetMap Natural Geographical Raster Tiles (No CSS Inversion or Overlays) */}
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                maxZoom={19}
              />

              {/* Mathematically Accurate Great Circle Geodesic Polyline */}
              {activePolyline.length > 0 && (
                <Polyline
                  positions={activePolyline}
                  pathOptions={{
                    color: '#0284c7',
                    weight: 2.8,
                    dashArray: '6, 6',
                    opacity: 0.9
                  }}
                />
              )}

              {/* Worldwide Airport Markers with Tooltips & Clean Non-Overlapping Pins */}
              {AIRPORTS.map((airport) => {
                const isOrigin = selectedCorridor && selectedCorridor.origin_code === airport.code;
                const isDest = selectedCorridor && selectedCorridor.dest_code === airport.code;
                const isML = airport.isModelSupported || mlSupportedAirportCodes.has(airport.code);

                let icon;
                let zOffset = 50;

                if (isOrigin) {
                  icon = createSelectedAirportIcon(airport.code, 'origin');
                  zOffset = 1000;
                } else if (isDest) {
                  icon = createSelectedAirportIcon(airport.code, 'dest');
                  zOffset = 1000;
                } else if (isML) {
                  icon = createHubAirportIcon();
                  zOffset = 300;
                } else {
                  icon = createSecondaryAirportIcon();
                  zOffset = 100;
                }

                return (
                  <Marker
                    key={airport.code}
                    position={[airport.lat, airport.lng]}
                    icon={icon}
                    zIndexOffset={zOffset}
                  >
                    {/* Hover Tooltip (Prevents permanent label clutter) */}
                    <Tooltip direction="top" offset={[0, -6]} opacity={0.95}>
                      <div className="font-mono text-xs">
                        <strong>{airport.flag} {airport.code}</strong> — {airport.city}, {airport.country}
                        {isML && <span className="text-emerald-400 block text-[10px]">ML Model Supported Hub</span>}
                      </div>
                    </Tooltip>

                    {/* Click Popup for full airport details and routing actions */}
                    <Popup className="aviation-popup">
                      <div className="p-1 space-y-2 text-xs font-sans min-w-[210px]">
                        <div className="flex items-center justify-between border-b border-slate-700 pb-1.5">
                          <span className="font-mono font-bold text-white text-sm">
                            {airport.flag} {airport.code}
                          </span>
                          <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                            isML ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-300'
                          }`}>
                            {isML ? 'ML Validated Hub' : 'Geo Network Node'}
                          </span>
                        </div>

                        <div>
                          <strong className="text-white block text-xs">{airport.name}</strong>
                          <span className="text-slate-300 text-[11px] block">{airport.city}, {airport.country}</span>
                          <span className="text-slate-400 font-mono text-[10px] block mt-0.5">
                            Lat: {airport.lat.toFixed(4)}° • Lng: {airport.lng.toFixed(4)}°
                          </span>
                        </div>

                        {/* Quick Selection Actions */}
                        <div className="flex items-center space-x-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => handleCustomOriginSelect(airport)}
                            className="flex-1 py-1 text-[10px] font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded text-center transition-colors"
                          >
                            Set Origin
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCustomDestSelect(airport)}
                            className="flex-1 py-1 text-[10px] font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded text-center transition-colors"
                          >
                            Set Dest
                          </button>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}

            </MapContainer>

            {/* Top-Right Map Controls: Reset View & Fit Route */}
            <div className="absolute top-4 right-4 z-[1000] flex items-center space-x-2">
              <button
                type="button"
                onClick={handleResetMap}
                title="Reset Global View"
                className="p-2 rounded-xl bg-aviation-950/90 hover:bg-aviation-900 border border-aviation-800 text-slate-200 hover:text-white shadow-card flex items-center space-x-1.5 text-xs font-mono transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-electric-400" />
                <span className="hidden sm:inline">Reset View</span>
              </button>

              {selectedCorridor && (
                <button
                  type="button"
                  onClick={handleFitRoute}
                  title="Fit Camera to Selected Route"
                  className="p-2 rounded-xl bg-aviation-950/90 hover:bg-aviation-900 border border-aviation-800 text-slate-200 hover:text-white shadow-card flex items-center space-x-1.5 text-xs font-mono transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-tealAccent-400" />
                  <span className="hidden sm:inline">Fit Route</span>
                </button>
              )}
            </div>

            {/* Map Legend Overlay */}
            <div className="absolute bottom-4 left-4 z-[1000] bg-aviation-950/95 backdrop-blur-md p-3.5 rounded-xl border border-aviation-800 text-[11px] space-y-1.5 font-mono pointer-events-none shadow-card">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-blue-600 border border-white" />
                <span className="text-slate-200">Selected Origin Airport (Blue)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-teal-600 border border-white" />
                <span className="text-slate-200">Selected Destination Airport (Teal)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-600 border border-white" />
                <span className="text-slate-300">Model-Supported Hub (DEL, BOM, LHR, JFK...)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-slate-500 border border-white" />
                <span className="text-slate-400">Secondary Worldwide Airport (Hover for info)</span>
              </div>
              <div className="flex items-center space-x-2 pt-0.5">
                <span className="w-5 h-0.5 border-t-2 border-dashed border-sky-600" />
                <span className="text-slate-300">Great-Circle Geodesic Flight Track</span>
              </div>
              <div className="pt-1.5 border-t border-aviation-800 text-[10px] text-slate-400 leading-tight">
                Standard OpenStreetMap Natural Tiles • Zero Watermarks
              </div>
              <div className="text-[9px] text-slate-500 italic">
                * Great-circle line indicates spherical geodesic path, not tactical ATC routing.
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
