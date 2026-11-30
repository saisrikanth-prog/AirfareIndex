/**
 * AirfareIndex Aviation Flight Time & Distance Estimation Engine
 * 
 * Computes flight duration using:
 * 1. Empirical historical dataset averages for known domestic metro and global trunk corridors.
 * 2. Standard ICAO commercial jet profile (Haversine distance + 820 km/h cruising speed + airway factor + 35-45m terminal taxi/climb/descent allowance) for other worldwide airport pairs.
 */

// Known empirical route averages from datasets (in decimal hours)
export const EMPIRICAL_ROUTE_HOURS = {
  // Domestic India Metro Hubs (Source: EaseMyTrip 300,153 flight dataset)
  'DEL-BOM': 2.15, 'BOM-DEL': 2.15,
  'DEL-BLR': 2.75, 'BLR-DEL': 2.75,
  'DEL-HYD': 2.15, 'HYD-DEL': 2.15,
  'DEL-CCU': 2.20, 'CCU-DEL': 2.20,
  'DEL-MAA': 2.80, 'MAA-DEL': 2.80,
  'BOM-BLR': 1.75, 'BLR-BOM': 1.75,
  'BOM-HYD': 1.45, 'HYD-BOM': 1.45,
  'BOM-CCU': 2.65, 'CCU-BOM': 2.65,
  'BOM-MAA': 2.00, 'MAA-BOM': 2.00,
  'BLR-HYD': 1.20, 'HYD-BLR': 1.20,
  'BLR-CCU': 2.50, 'CCU-BLR': 2.50,
  'BLR-MAA': 1.05, 'MAA-BLR': 1.05,
  'HYD-CCU': 2.05, 'CCU-HYD': 2.05,
  'HYD-MAA': 1.25, 'MAA-HYD': 1.25,
  'CCU-MAA': 2.25, 'MAA-CCU': 2.25,

  // Global Intercontinental Corridors (Source: International 50,000 flight dataset)
  'LHR-BOM': 9.40, 'BOM-LHR': 9.50,
  'LHR-DEL': 8.50, 'DEL-LHR': 8.75,
  'JFK-LHR': 7.00, 'LHR-JFK': 7.75,
  'EWR-LHR': 7.00, 'LHR-EWR': 7.75,
  'JFK-CDG': 7.25, 'CDG-JFK': 8.00,
  'FRA-DEL': 7.75, 'DEL-FRA': 8.25,
  'CDG-BOM': 8.75, 'BOM-CDG': 9.25,
  'DXB-SIN': 7.50, 'SIN-DXB': 7.50,
  'DXB-BOM': 3.50, 'BOM-DXB': 3.50,
  'DEL-DXB': 3.75, 'DXB-DEL': 3.75,
  'LHR-DXB': 7.00, 'DXB-LHR': 7.50,
  'SIN-SYD': 8.00, 'SYD-SIN': 8.25,
  'SIN-HND': 6.75, 'HND-SIN': 7.00,
  'HND-SFO': 9.50, 'SFO-HND': 11.00
};

/**
 * Calculates Great-Circle distance in km between two coordinate pairs using the Haversine formula
 */
export function calculateHaversineKm(lat1, lon1, lat2, lon2) {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return 0;
  const R = 6371.0; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180.0;
  const dLon = ((lon2 - lon1) * Math.PI) / 180.0;
  const a =
    Math.sin(dLat / 2.0) * Math.sin(dLat / 2.0) +
    Math.cos((lat1 * Math.PI) / 180.0) *
      Math.cos((lat2 * Math.PI) / 180.0) *
      Math.sin(dLon / 2.0) *
      Math.sin(dLon / 2.0);
  const c = 2.0 * Math.atan2(Math.sqrt(a), Math.sqrt(1.0 - a));
  return Math.round(R * c);
}

/**
 * Automatically computes estimated average flight time between origin and destination.
 * 
 * @param {Object} origin - Origin airport object with code, lat, lng, city
 * @param {Object} destination - Destination airport object with code, lat, lng, city
 * @returns {Object} Duration estimation details
 */
export function estimateFlightDuration(origin, destination) {
  if (!origin || !destination) {
    return {
      hoursDecimal: 2.25,
      hours: 2,
      minutes: 15,
      formatted: 'Select airports to estimate',
      isEmpirical: false,
      distanceKm: 0,
      methodology: 'Awaiting airport selection'
    };
  }

  const origCode = (origin.code || '').toUpperCase().trim();
  const destCode = (destination.code || '').toUpperCase().trim();

  // If same airport, 0 duration
  if (origCode && destCode && origCode === destCode) {
    return {
      hoursDecimal: 0,
      hours: 0,
      minutes: 0,
      formatted: '0 hours (Same airport)',
      isEmpirical: false,
      distanceKm: 0,
      methodology: 'Origin and destination are identical'
    };
  }

  // Calculate Haversine distance
  const distanceKm = calculateHaversineKm(origin.lat, origin.lng, destination.lat, destination.lng);

  // 1. Check empirical database for verified route averages
  const routeKey = `${origCode}-${destCode}`;
  if (EMPIRICAL_ROUTE_HOURS[routeKey] !== undefined) {
    const rawDecimal = EMPIRICAL_ROUTE_HOURS[routeKey];
    const totalMinutes = Math.round(rawDecimal * 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const hoursDecimal = parseFloat((hours + minutes / 60).toFixed(2));

    const formatted = minutes === 0 
      ? `${hours} hour${hours > 1 ? 's' : ''}` 
      : `${hours} hour${hours > 1 ? 's' : ''} ${minutes} minute${minutes !== 1 ? 's' : ''}`;

    return {
      hoursDecimal,
      hours,
      minutes,
      formatted,
      isEmpirical: true,
      distanceKm,
      routeKey,
      methodology: `Empirical Route Average (${origCode} ↔ ${destCode} historical flight dataset records)`
    };
  }

  // 2. Fallback: Standard ICAO Commercial Jet Flight Time Calculation
  // Cruise speed: 820 km/h (standard subsonic airliner like B737/A320/B777/A350)
  // Airway routing & holding factor: +6% distance
  // Terminal area allowance: 35 mins (0.58h) for < 1500km, 45 mins (0.75h) for >= 1500km
  const cruiseSpeed = 820.0; // km/h
  const airwayDistance = distanceKm * 1.06;
  const terminalAllowanceMinutes = distanceKm < 1500 ? 35 : 45;

  const cruiseMinutes = (airwayDistance / cruiseSpeed) * 60;
  const totalCalculatedMinutes = Math.max(30, Math.round(cruiseMinutes + terminalAllowanceMinutes));

  // Round to nearest 5 minutes for clean aviation presentation
  const roundedMinutes = Math.round(totalCalculatedMinutes / 5) * 5;
  const hours = Math.floor(roundedMinutes / 60);
  const minutes = roundedMinutes % 60;
  const hoursDecimal = parseFloat((hours + minutes / 60).toFixed(2));

  const formatted = minutes === 0 
    ? `${hours} hour${hours > 1 ? 's' : ''}` 
    : `${hours} hour${hours > 1 ? 's' : ''} ${minutes} minute${minutes !== 1 ? 's' : ''}`;

  return {
    hoursDecimal,
    hours,
    minutes,
    formatted,
    isEmpirical: false,
    distanceKm,
    routeKey,
    methodology: `Geodesic Haversine Calculation (${distanceKm.toLocaleString()} km distance • ICAO 820 km/h cruise profile + ${terminalAllowanceMinutes}m taxi/climb/descent allowance)`
  };
}
