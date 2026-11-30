/**
 * AirfareIndex 3.0 — Comprehensive Booking Platforms Registry
 * Supports 54 verified booking platforms:
 * - 14 Indian Booking Platforms
 * - 20 International Platforms / Metasearches
 * - 20 Airline-Direct Booking Portals
 */

export const BOOKING_PLATFORMS = [
  // ==========================================
  // 1. INDIAN BOOKING PLATFORMS (14)
  // ==========================================
  {
    id: 'makemytrip',
    name: 'MakeMyTrip',
    category: 'Indian OTA',
    country: 'India',
    officialWebsite: 'https://www.makemytrip.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-red-500 to-rose-600',
    description: "India's largest online travel agency offering domestic and international flight bookings.",
    buildUrl: (orig, dest, date, cls = 'Economy') => {
      const [y, m, d] = (date || '2026-12-15').split('-');
      const cabin = cls === 'Business' ? 'B' : cls === 'First' ? 'F' : 'E';
      return `https://www.makemytrip.com/flight/search?itinerary=${orig}-${dest}-${d}/${m}/${y}&tripType=O&paxType=A-1_C-0_I-0&intl=false&cabinClass=${cabin}`;
    }
  },
  {
    id: 'goibibo',
    name: 'Goibibo',
    category: 'Indian OTA',
    country: 'India',
    officialWebsite: 'https://www.goibibo.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-orange-500 to-amber-600',
    description: 'Popular Indian travel aggregator with instant fare alerts and multi-carrier booking.',
    buildUrl: (orig, dest, date) => {
      const [y, m, d] = (date || '2026-12-15').split('-');
      return `https://www.goibibo.com/flights/air-${orig}-${dest}-${y}${m}${d}--1-0-0-E-D/`;
    }
  },
  {
    id: 'ixigo',
    name: 'ixigo',
    category: 'Indian Metasearch / OTA',
    country: 'India',
    officialWebsite: 'https://www.ixigo.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-blue-600 to-indigo-600',
    description: 'AI-driven Indian flight comparison engine with prediction insights and fare trends.',
    buildUrl: (orig, dest, date) => {
      const [y, m, d] = (date || '2026-12-15').split('-');
      return `https://www.ixigo.com/search/result/flight?from=${orig}&to=${dest}&date=${d}${m}${y}&adults=1&children=0&infants=0&class=e`;
    }
  },
  {
    id: 'cleartrip',
    name: 'Cleartrip',
    category: 'Indian OTA',
    country: 'India',
    officialWebsite: 'https://www.cleartrip.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-orange-600 to-amber-500',
    description: 'Clean, intuitive booking platform backed by Flipkart with transparent pricing.',
    buildUrl: (orig, dest, date, cls = 'Economy') => {
      const [y, m, d] = (date || '2026-12-15').split('-');
      return `https://www.cleartrip.com/flights/results?from=${orig}&to=${dest}&depart_date=${d}/${m}/${y}&adults=1&childs=0&infants=0&class=${cls}`;
    }
  },
  {
    id: 'easemytrip',
    name: 'EaseMyTrip',
    category: 'Indian OTA',
    country: 'India',
    officialWebsite: 'https://www.easemytrip.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-sky-500 to-blue-600',
    description: 'Leading Indian travel platform known for zero convenience fee booking options.',
    buildUrl: (orig, dest, date) => {
      const [y, m, d] = (date || '2026-12-15').split('-');
      return `https://flight.easemytrip.com/FlightList/Index?srch=${orig}|${dest}|${d}/${m}/${y}&px=1-0-0&cbn=0&ar=undefined&isDM=true`;
    }
  },
  {
    id: 'yatra',
    name: 'Yatra',
    category: 'Indian OTA',
    country: 'India',
    officialWebsite: 'https://www.yatra.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-rose-500 to-red-600',
    description: 'Comprehensive Indian corporate and leisure travel platform with extensive route coverage.',
    buildUrl: (orig, dest, date) => {
      const [y, m, d] = (date || '2026-12-15').split('-');
      return `https://flight.yatra.com/air-search-ui/dom2/trigger?type=O&viewName=normal&flexi=0&noOfSegments=1&origin=${orig}&originCountry=IN&destination=${dest}&destinationCountry=IN&flight_depart_date=${d}/${m}/${y}&ADT=1&CHD=0&INF=0&class=Economy`;
    }
  },
  {
    id: 'happyeasygo',
    name: 'HappyEasyGo',
    category: 'Indian OTA',
    country: 'India',
    officialWebsite: 'https://www.happyeasygo.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-amber-500 to-orange-500',
    description: 'Budget-focused Indian OTA offering discount codes and price guarantee comparisons.',
    buildUrl: (orig, dest, date) => {
      return `https://www.happyeasygo.com/flight/?tripType=0&org=${orig}&dst=${dest}&dep=${date || '2026-12-15'}&adults=1`;
    }
  },
  {
    id: 'akbartravels',
    name: 'Akbar Travels',
    category: 'Indian Travel Agency',
    country: 'India',
    officialWebsite: 'https://www.akbartravels.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-emerald-600 to-teal-700',
    description: 'Established Indian agency with deep Middle East and Asian corridor flight inventory.',
    buildUrl: (orig, dest, date) => {
      return `https://www.akbartravels.com/flight/search?from=${orig}&to=${dest}&departDate=${date || '2026-12-15'}&adult=1&class=E`;
    }
  },
  {
    id: 'thomascook',
    name: 'Thomas Cook India',
    category: 'Indian Travel Agency',
    country: 'India',
    officialWebsite: 'https://www.thomascook.in',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-yellow-600 to-amber-700',
    description: 'Trusted heritage travel brand offering foreign exchange and holiday flight packages.',
    buildUrl: (orig, dest, date) => {
      return `https://www.thomascook.in/flights?from=${orig}&to=${dest}&date=${date || '2026-12-15'}`;
    }
  },
  {
    id: 'indigo',
    name: 'IndiGo',
    category: 'Indian Low-Cost Carrier',
    country: 'India',
    officialWebsite: 'https://www.goindigo.in',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-blue-700 to-indigo-900',
    description: "India's largest passenger airline by fleet size and market share with on-time performance focus.",
    buildUrl: (orig, dest, date) => {
      return `https://www.goindigo.in/flight-booking.html?origin=${orig}&destination=${dest}&departureDate=${date || '2026-12-15'}&isRoundTrip=false`;
    }
  },
  {
    id: 'airindia',
    name: 'Air India',
    category: 'Indian Flag Carrier',
    country: 'India',
    officialWebsite: 'https://www.airindia.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-red-600 to-rose-700',
    description: "India's global flag carrier under the Tata Group connecting major worldwide metropolitan hubs.",
    buildUrl: (orig, dest, date) => {
      return `https://www.airindia.com/in/en/book-flights.html?origin=${orig}&destination=${dest}&departureDate=${date || '2026-12-15'}&tripType=OW`;
    }
  },
  {
    id: 'spicejet',
    name: 'SpiceJet',
    category: 'Indian Budget Carrier',
    country: 'India',
    officialWebsite: 'https://www.spicejet.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-red-500 to-amber-600',
    description: 'Indian budget carrier offering affordable regional and Tier-2 domestic air connectivity.',
    buildUrl: (orig, dest, date) => {
      return `https://www.spicejet.com/search?from=${orig}&to=${dest}&date=${date || '2026-12-15'}`;
    }
  },
  {
    id: 'airindiaexpress',
    name: 'Air India Express',
    category: 'Indian Budget Carrier',
    country: 'India',
    officialWebsite: 'https://www.airindiaexpress.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-orange-600 to-rose-600',
    description: 'Low-cost subsidiary of Air India specializing in South Asia and Gulf regional routes.',
    buildUrl: () => 'https://www.airindiaexpress.com/'
  },
  {
    id: 'allianceair',
    name: 'Alliance Air',
    category: 'Indian Regional Carrier',
    country: 'India',
    officialWebsite: 'https://www.allianceair.in',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-slate-700 to-slate-900',
    description: 'Indian government-supported regional airline servicing UDAN RCS domestic air routes.',
    buildUrl: () => 'https://www.allianceair.in/'
  },

  // ==========================================
  // 2. INTERNATIONAL PLATFORMS (20)
  // ==========================================
  {
    id: 'googleflights',
    name: 'Google Flights',
    category: 'Global Metasearch',
    country: 'Global',
    officialWebsite: 'https://www.google.com/travel/flights',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-blue-500 to-sky-600',
    description: 'Lightning-fast global metasearch engine with interactive calendar view and price tracking graph.',
    buildUrl: (orig, dest, date) => {
      return `https://www.google.com/travel/flights?q=Flights%20to%20${dest}%20from%20${orig}%20on%20${date || '2026-12-15'}%20one-way`;
    }
  },
  {
    id: 'skyscanner',
    name: 'Skyscanner',
    category: 'Global Metasearch',
    country: 'United Kingdom',
    officialWebsite: 'https://www.skyscanner.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: true,
    color: 'from-cyan-600 to-blue-700',
    description: 'Worldwide flight aggregator comparing 1,200+ airlines and OTAs with live partner API capability.',
    buildUrl: (orig, dest, date) => {
      const [y, m, d] = (date || '2026-12-15').split('-');
      const yy_mm_dd = `${y.slice(2)}${m}${d}`;
      return `https://www.skyscanner.com/transport/flights/${orig.toLowerCase()}/${dest.toLowerCase()}/${yy_mm_dd}/?adults=1&cabinclass=economy`;
    }
  },
  {
    id: 'kayak',
    name: 'KAYAK',
    category: 'Global Metasearch',
    country: 'United States',
    officialWebsite: 'https://www.kayak.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-orange-500 to-amber-600',
    description: 'Pioneering global metasearch processing billions of queries across booking engines.',
    buildUrl: (orig, dest, date) => {
      return `https://www.kayak.com/flights/${orig}-${dest}/${date || '2026-12-15'}?sort=bestflight_a`;
    }
  },
  {
    id: 'momondo',
    name: 'Momondo',
    category: 'Global Metasearch',
    country: 'Denmark',
    officialWebsite: 'https://www.momondo.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-purple-600 to-indigo-700',
    description: 'Independent travel metasearch comparing non-stop and virtual interline combinations.',
    buildUrl: (orig, dest, date) => {
      return `https://www.momondo.com/flight-search/${orig}-${dest}/${date || '2026-12-15'}`;
    }
  },
  {
    id: 'wego',
    name: 'Wego',
    category: 'Global Metasearch',
    country: 'Singapore',
    officialWebsite: 'https://www.wego.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-emerald-500 to-teal-600',
    description: 'Premier travel search engine in Asia-Pacific and the Middle East with comprehensive regional fares.',
    buildUrl: (orig, dest, date) => {
      return `https://www.wego.com/flights/searches/${orig}/${dest}/${date || '2026-12-15'}/1/0/0/Economy`;
    }
  },
  {
    id: 'tripcom',
    name: 'Trip.com',
    category: 'Global OTA',
    country: 'Singapore',
    officialWebsite: 'https://www.trip.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-blue-600 to-cyan-700',
    description: 'International travel service provider with 400M+ members and extensive global carrier connections.',
    buildUrl: (orig, dest, date) => {
      return `https://www.trip.com/flights/showfarefirst?dcity=${orig}&acity=${dest}&ddate=${date || '2026-12-15'}&flighttype=d`;
    }
  },
  {
    id: 'kiwicom',
    name: 'Kiwi.com',
    category: 'Global Virtual Interlining',
    country: 'Czech Republic',
    officialWebsite: 'https://www.kiwi.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: true,
    color: 'from-teal-500 to-emerald-600',
    description: 'Innovator in virtual interlining, combining disconnected airlines into a single affordable itinerary.',
    buildUrl: (orig, dest, date) => {
      return `https://www.kiwi.com/en/search/results/${orig}/${dest}/${date || '2026-12-15'}/no-return`;
    }
  },
  {
    id: 'expedia',
    name: 'Expedia',
    category: 'Global OTA',
    country: 'United States',
    officialWebsite: 'https://www.expedia.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-yellow-500 to-amber-600',
    description: 'One of the worlds largest full-service travel booking platforms with rewards program.',
    buildUrl: (orig, dest, date) => {
      const [y, m, d] = (date || '2026-12-15').split('-');
      return `https://www.expedia.com/Flights-Search?trip=oneway&leg1=from:${orig},to:${dest},departure:${d}/${m}/${y}TANYT&passengers=adults:1`;
    }
  },
  {
    id: 'priceline',
    name: 'Priceline',
    category: 'Global OTA',
    country: 'United States',
    officialWebsite: 'https://www.priceline.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-blue-700 to-indigo-800',
    description: 'Pioneering discount travel service offering Express Deals and flight bundle savings.',
    buildUrl: (orig, dest, date) => {
      const [y, m, d] = (date || '2026-12-15').split('-');
      return `https://www.priceline.com/m/fly/search/${orig}-${dest}-${y}${m}${d}/?cabin-class=ECO&num-adults=1`;
    }
  },
  {
    id: 'cheapoair',
    name: 'CheapOair',
    category: 'Global OTA',
    country: 'United States',
    officialWebsite: 'https://www.cheapoair.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-red-600 to-orange-600',
    description: 'Value-oriented OTA dedicated to discovering low-cost flight tickets across 600+ airlines.',
    buildUrl: (orig, dest, date) => {
      return `https://www.cheapoair.com/air/listing?departure=${orig}&destination=${dest}&depDate=${date || '2026-12-15'}&tripType=ONEWAY&adults=1`;
    }
  },
  {
    id: 'travelocity',
    name: 'Travelocity',
    category: 'Global OTA',
    country: 'United States',
    officialWebsite: 'https://www.travelocity.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-blue-600 to-cyan-600',
    description: 'Long-standing global travel site backed by Expedia Group offering travel protection guarantees.',
    buildUrl: (orig, dest, date) => {
      const [y, m, d] = (date || '2026-12-15').split('-');
      return `https://www.travelocity.com/Flights-Search?trip=oneway&leg1=from:${orig},to:${dest},departure:${d}/${m}/${y}TANYT&passengers=adults:1`;
    }
  },
  {
    id: 'orbitz',
    name: 'Orbitz',
    category: 'Global OTA',
    country: 'United States',
    officialWebsite: 'https://www.orbitz.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-cyan-600 to-teal-700',
    description: 'Major US-based online travel brand offering Orbucks flight rewards and price match guarantees.',
    buildUrl: (orig, dest, date) => {
      const [y, m, d] = (date || '2026-12-15').split('-');
      return `https://www.orbitz.com/Flights-Search?trip=oneway&leg1=from:${orig},to:${dest},departure:${d}/${m}/${y}TANYT&passengers=adults:1`;
    }
  },
  {
    id: 'opodo',
    name: 'Opodo',
    category: 'European OTA',
    country: 'Spain / UK',
    officialWebsite: 'https://www.opodo.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-purple-700 to-indigo-800',
    description: 'Leading European travel agency part of eDreams ODIGEO group serving millions across Europe.',
    buildUrl: (orig, dest, date) => {
      return `https://www.opodo.com/travel/#results/type=OW;from=${orig};to=${dest};dep=${date || '2026-12-15'};a=1`;
    }
  },
  {
    id: 'edreams',
    name: 'eDreams',
    category: 'Global OTA',
    country: 'Spain',
    officialWebsite: 'https://www.edreams.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-blue-800 to-indigo-900',
    description: 'Major pan-European flight booking service offering Prime subscription travel discounts.',
    buildUrl: (orig, dest, date) => {
      return `https://www.edreams.com/travel/#results/type=OW;from=${orig};to=${dest};dep=${date || '2026-12-15'};a=1`;
    }
  },
  {
    id: 'traveloka',
    name: 'Traveloka',
    category: 'Southeast Asian OTA',
    country: 'Indonesia',
    officialWebsite: 'https://www.traveloka.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-sky-500 to-blue-600',
    description: 'Dominant Southeast Asian travel platform connecting thousands of regional and international flights.',
    buildUrl: (orig, dest, date) => {
      const [y, m, d] = (date || '2026-12-15').split('-');
      return `https://www.traveloka.com/en-en/flight/fullsearch?ap=${orig}.${dest}&dt=${d}-${m}-${y}.NA&ps=1.0.0&sc=ECONOMY`;
    }
  },
  {
    id: 'hopper',
    name: 'Hopper',
    category: 'Mobile Travel Agency',
    country: 'United States',
    officialWebsite: 'https://www.hopper.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-orange-500 to-rose-600',
    description: 'AI-first mobile flight booking app forecasting future airfares with 95% recommendation accuracy.',
    buildUrl: () => 'https://www.hopper.com/flights'
  },
  {
    id: 'mytrip',
    name: 'Mytrip',
    category: 'Global OTA',
    country: 'Sweden',
    officialWebsite: 'https://www.mytrip.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-blue-600 to-cyan-600',
    description: 'Part of Etraveli Group, providing competitive airfares across 650+ international airlines.',
    buildUrl: (orig, dest, date) => {
      return `https://www.mytrip.com/rf/result?from=${orig}&to=${dest}&departureDate=${date || '2026-12-15'}&cabinClass=ECONOMY&numAdults=1`;
    }
  },
  {
    id: 'flightnetwork',
    name: 'FlightNetwork',
    category: 'Global OTA',
    country: 'Canada',
    officialWebsite: 'https://www.flightnetwork.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-rose-600 to-red-700',
    description: 'Established Canadian online travel agency offering international airfare search and price drop protection.',
    buildUrl: (orig, dest, date) => {
      return `https://www.flightnetwork.com/rf/result?from=${orig}&to=${dest}&departureDate=${date || '2026-12-15'}&cabinClass=ECONOMY&numAdults=1`;
    }
  },
  {
    id: 'alternativeairlines',
    name: 'Alternative Airlines',
    category: 'Specialty Flight Search',
    country: 'United Kingdom',
    officialWebsite: 'https://www.alternativeairlines.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-emerald-600 to-teal-700',
    description: 'Independent flight search site supporting 600+ airlines and 40+ alternative payment methods.',
    buildUrl: () => 'https://www.alternativeairlines.com/'
  },
  {
    id: 'cheaptickets',
    name: 'CheapTickets',
    category: 'Global OTA',
    country: 'United States',
    officialWebsite: 'https://www.cheaptickets.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-amber-500 to-yellow-600',
    description: 'Expedia Group discount travel booking website dedicated to cheap domestic and global flights.',
    buildUrl: (orig, dest, date) => {
      const [y, m, d] = (date || '2026-12-15').split('-');
      return `https://www.cheaptickets.com/Flights-Search?trip=oneway&leg1=from:${orig},to:${dest},departure:${d}/${m}/${y}TANYT&passengers=adults:1`;
    }
  },

  // ==========================================
  // 3. AIRLINE-DIRECT BOOKING WEBSITES (20)
  // ==========================================
  {
    id: 'emirates',
    name: 'Emirates',
    category: 'Gulf Flag Carrier',
    country: 'United Arab Emirates',
    officialWebsite: 'https://www.emirates.com',
    supportsPrefillRoute: true,
    supportsPrefillDate: true,
    supportsLiveApi: false,
    color: 'from-red-600 to-amber-700',
    description: 'Award-winning international carrier operating through its global Dubai hub with A380 and 777 fleets.',
    buildUrl: (orig, dest, date) => {
      const [y, m, d] = (date || '2026-12-15').split('-');
      return `https://www.emirates.com/in/english/book/?departureCity=${orig}&arrivalCity=${dest}&departureDate=${d}-${m}-${y}&tripType=oneWay`;
    }
  },
  {
    id: 'qatarairways',
    name: 'Qatar Airways',
    category: 'Gulf Flag Carrier',
    country: 'Qatar',
    officialWebsite: 'https://www.qatarairways.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-purple-800 to-slate-900',
    description: 'World-renowned 5-star airline connecting 160+ destinations via Hamad International Airport.',
    buildUrl: () => 'https://www.qatarairways.com/en-in/homepage.html'
  },
  {
    id: 'etihad',
    name: 'Etihad Airways',
    category: 'Gulf Flag Carrier',
    country: 'United Arab Emirates',
    officialWebsite: 'https://www.etihad.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-amber-600 to-stone-800',
    description: 'National airline of the UAE operating luxury long-haul flights from Zayed International, Abu Dhabi.',
    buildUrl: () => 'https://www.etihad.com/en-in/book'
  },
  {
    id: 'singaporeair',
    name: 'Singapore Airlines',
    category: 'Asian Flag Carrier',
    country: 'Singapore',
    officialWebsite: 'https://www.singaporeair.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-blue-800 to-amber-600',
    description: 'Globally celebrated premium carrier delivering unmatched in-flight hospitality and global network.',
    buildUrl: () => 'https://www.singaporeair.com/en_UK/in/home'
  },
  {
    id: 'britishairways',
    name: 'British Airways',
    category: 'European Flag Carrier',
    country: 'United Kingdom',
    officialWebsite: 'https://www.britishairways.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-blue-900 to-red-700',
    description: 'Flag carrier of the UK operating extensive transatlantic and worldwide flights from London Heathrow.',
    buildUrl: () => 'https://www.britishairways.com/travel/fx/public/en_in'
  },
  {
    id: 'lufthansa',
    name: 'Lufthansa',
    category: 'European Flag Carrier',
    country: 'Germany',
    officialWebsite: 'https://www.lufthansa.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-yellow-500 to-blue-900',
    description: 'Largest German airline connecting major intercontinental destinations via Frankfurt and Munich.',
    buildUrl: () => 'https://www.lufthansa.com/in/en/homepage'
  },
  {
    id: 'airfrance',
    name: 'Air France',
    category: 'European Flag Carrier',
    country: 'France',
    officialWebsite: 'https://www.airfrance.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-blue-700 to-red-600',
    description: 'French flag carrier operating global passenger flights via its Charles de Gaulle hub in Paris.',
    buildUrl: () => 'https://www.airfrance.in/en/book'
  },
  {
    id: 'turkishairlines',
    name: 'Turkish Airlines',
    category: 'Transcontinental Carrier',
    country: 'Turkey',
    officialWebsite: 'https://www.turkishairlines.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-red-600 to-stone-900',
    description: 'Flies to more countries than any other airline in the world via Istanbul Airport.',
    buildUrl: () => 'https://www.turkishairlines.com/en-int/flights/booking/'
  },
  {
    id: 'cathaypacific',
    name: 'Cathay Pacific',
    category: 'Asian Flag Carrier',
    country: 'Hong Kong',
    officialWebsite: 'https://www.cathaypacific.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-emerald-700 to-teal-900',
    description: 'Hong Kongs premier international carrier connecting Asia, North America, Europe, and Australasia.',
    buildUrl: () => 'https://www.cathaypacific.com/cx/en_IN.html'
  },
  {
    id: 'thaiairways',
    name: 'Thai Airways',
    category: 'Asian Flag Carrier',
    country: 'Thailand',
    officialWebsite: 'https://www.thaiairways.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-purple-700 to-amber-500',
    description: 'National carrier of Thailand offering seamless connections across Asia and Europe via Bangkok.',
    buildUrl: () => 'https://www.thaiairways.com/'
  },
  {
    id: 'japanairlines',
    name: 'Japan Airlines',
    category: 'Asian Flag Carrier',
    country: 'Japan',
    officialWebsite: 'https://www.jal.co.jp',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-red-600 to-slate-900',
    description: 'Japans flag carrier renowned for omotenashi hospitality and transpacific route dominance.',
    buildUrl: () => 'https://www.jal.co.jp/in/en/'
  },
  {
    id: 'ana',
    name: 'ANA (All Nippon Airways)',
    category: 'Asian Star Alliance Carrier',
    country: 'Japan',
    officialWebsite: 'https://www.ana.co.jp',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-blue-600 to-cyan-700',
    description: 'Largest airline in Japan by passenger revenue with 5-star Skytrax rating since 2013.',
    buildUrl: () => 'https://www.ana.co.jp/en/in/'
  },
  {
    id: 'qantas',
    name: 'Qantas',
    category: 'Oceanian Flag Carrier',
    country: 'Australia',
    officialWebsite: 'https://www.qantas.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-red-600 to-rose-700',
    description: 'Australias flag carrier and the worlds second oldest airline, renowned for safety and ultra long-haul routes.',
    buildUrl: () => 'https://www.qantas.com/in/en.html'
  },
  {
    id: 'malaysiaairlines',
    name: 'Malaysia Airlines',
    category: 'Asian Flag Carrier',
    country: 'Malaysia',
    officialWebsite: 'https://www.malaysiaairlines.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-blue-700 to-red-600',
    description: 'National carrier of Malaysia flying between Asia, Australia, and Europe through Kuala Lumpur.',
    buildUrl: () => 'https://www.malaysiaairlines.com/in/en/home.html'
  },
  {
    id: 'united',
    name: 'United Airlines',
    category: 'US Major Carrier',
    country: 'United States',
    officialWebsite: 'https://www.united.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-blue-700 to-sky-600',
    description: 'Founding Star Alliance member operating an extensive global network across six continents.',
    buildUrl: () => 'https://www.united.com/en/us/book-flight/united-reservations'
  },
  {
    id: 'americanairlines',
    name: 'American Airlines',
    category: 'US Major Carrier',
    country: 'United States',
    officialWebsite: 'https://www.aa.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-blue-600 to-red-600',
    description: 'World-leading airline by fleet size and scheduled passengers, headquartered in Fort Worth, Texas.',
    buildUrl: () => 'https://www.aa.com/booking/find-flights'
  },
  {
    id: 'delta',
    name: 'Delta Air Lines',
    category: 'US Major Carrier',
    country: 'United States',
    officialWebsite: 'https://www.delta.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-indigo-900 to-red-600',
    description: 'Premier global airline known for operational reliability and SkyTeam global alliance leadership.',
    buildUrl: () => 'https://www.delta.com/flight-search/book-a-flight'
  },
  {
    id: 'aircanada',
    name: 'Air Canada',
    category: 'Canadian Flag Carrier',
    country: 'Canada',
    officialWebsite: 'https://www.aircanada.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-red-600 to-stone-900',
    description: 'Canadas largest airline and Star Alliance member flying to over 200 airports worldwide.',
    buildUrl: () => 'https://www.aircanada.com/'
  },
  {
    id: 'klm',
    name: 'KLM',
    category: 'European Flag Carrier',
    country: 'Netherlands',
    officialWebsite: 'https://www.klm.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-sky-500 to-blue-700',
    description: 'Flag carrier of the Netherlands and the worlds oldest operating airline under its original name.',
    buildUrl: () => 'https://www.klm.co.in/search'
  },
  {
    id: 'swiss',
    name: 'Swiss International Air Lines',
    category: 'European Flag Carrier',
    country: 'Switzerland',
    officialWebsite: 'https://www.swiss.com',
    supportsPrefillRoute: false,
    supportsPrefillDate: false,
    supportsLiveApi: false,
    color: 'from-red-600 to-slate-800',
    description: 'Flag carrier of Switzerland serving European and worldwide destinations from Zurich and Geneva.',
    buildUrl: () => 'https://www.swiss.com/in/en/homepage'
  }
];

export const getPlatformsByCategory = (categoryKey) => {
  if (categoryKey === 'indian') {
    return BOOKING_PLATFORMS.filter(p => p.id && (
      ['makemytrip', 'goibibo', 'ixigo', 'cleartrip', 'easemytrip', 'yatra', 'happyeasygo',
       'akbartravels', 'thomascook', 'indigo', 'airindia', 'spicejet', 'airindiaexpress', 'allianceair'].includes(p.id)
    ));
  }
  if (categoryKey === 'international') {
    return BOOKING_PLATFORMS.filter(p => p.id && (
      ['googleflights', 'skyscanner', 'kayak', 'momondo', 'wego', 'tripcom', 'kiwicom',
       'expedia', 'priceline', 'cheapoair', 'travelocity', 'orbitz', 'opodo', 'edreams',
       'traveloka', 'hopper', 'mytrip', 'flightnetwork', 'alternativeairlines', 'cheaptickets'].includes(p.id)
    ));
  }
  if (categoryKey === 'airlineDirect') {
    return BOOKING_PLATFORMS.filter(p => p.id && (
      ['emirates', 'qatarairways', 'etihad', 'singaporeair', 'britishairways', 'lufthansa',
       'airfrance', 'turkishairlines', 'cathaypacific', 'thaiairways', 'japanairlines', 'ana',
       'qantas', 'malaysiaairlines', 'united', 'americanairlines', 'delta', 'aircanada', 'klm', 'swiss'].includes(p.id)
    ));
  }
  return BOOKING_PLATFORMS;
};

export const DOMESTIC_ROUTES = [
  { origin: 'DEL', dest: 'BOM', originCity: 'Delhi', destCity: 'Mumbai', label: 'Delhi (DEL) → Mumbai (BOM)' },
  { origin: 'BOM', dest: 'BLR', originCity: 'Mumbai', destCity: 'Bangalore', label: 'Mumbai (BOM) → Bangalore (BLR)' },
  { origin: 'HYD', dest: 'MAA', originCity: 'Hyderabad', destCity: 'Chennai', label: 'Hyderabad (HYD) → Chennai (MAA)' },
  { origin: 'DEL', dest: 'CCU', originCity: 'Delhi', destCity: 'Kolkata', label: 'Delhi (DEL) → Kolkata (CCU)' },
  { origin: 'BLR', dest: 'HYD', originCity: 'Bangalore', destCity: 'Hyderabad', label: 'Bangalore (BLR) → Hyderabad (HYD)' },
  { origin: 'MAA', dest: 'BOM', originCity: 'Chennai', destCity: 'Mumbai', label: 'Chennai (MAA) → Mumbai (BOM)' }
];

export const INTERNATIONAL_ROUTES = [
  { origin: 'LHR', dest: 'DXB', originCity: 'London', destCity: 'Dubai', label: 'London (LHR) → Dubai (DXB)' },
  { origin: 'DXB', dest: 'SIN', originCity: 'Dubai', destCity: 'Singapore', label: 'Dubai (DXB) → Singapore (SIN)' },
  { origin: 'JFK', dest: 'LHR', originCity: 'New York', destCity: 'London', label: 'New York (JFK) → London (LHR)' },
  { origin: 'SIN', dest: 'SYD', originCity: 'Singapore', destCity: 'Sydney', label: 'Singapore (SIN) → Sydney (SYD)' },
  { origin: 'HND', dest: 'BKK', originCity: 'Tokyo', destCity: 'Bangkok', label: 'Tokyo (HND) → Bangkok (BKK)' },
  { origin: 'CDG', dest: 'FCO', originCity: 'Paris', destCity: 'Rome', label: 'Paris (CDG) → Rome (FCO)' },
  { origin: 'FRA', dest: 'IST', originCity: 'Frankfurt', destCity: 'Istanbul', label: 'Frankfurt (FRA) → Istanbul (IST)' },
  { origin: 'YYZ', dest: 'JFK', originCity: 'Toronto', destCity: 'New York', label: 'Toronto (YYZ) → New York (JFK)' },
  { origin: 'DEL', dest: 'LHR', originCity: 'Delhi', destCity: 'London', label: 'Delhi (DEL) → London (LHR)' },
  { origin: 'BOM', dest: 'SIN', originCity: 'Mumbai', destCity: 'Singapore', label: 'Mumbai (BOM) → Singapore (SIN)' },
  { origin: 'DEL', dest: 'BKK', originCity: 'Delhi', destCity: 'Bangkok', label: 'Delhi (DEL) → Bangkok (BKK)' },
  { origin: 'LAX', dest: 'HND', originCity: 'Los Angeles', destCity: 'Tokyo', label: 'Los Angeles (LAX) → Tokyo (HND)' }
];
