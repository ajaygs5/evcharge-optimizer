/**
 * Illustrative Chennai Metropolitan EV charging research dataset.
 * Coordinates span an ~24 km x 18 km urban corridor across Chennai, Tamil Nadu, India
 * (Anna Nagar, T. Nagar, Guindy, Adyar, Velachery, Porur, OMR IT Corridor, and Tambaram).
 *
 * IMPORTANT: All locations, demand volumes, and INR cost estimates are illustrative sample data
 * created for academic optimization research — not verified charging sites or commercial quotations.
 */

export const CITY_NAME = 'Chennai, Tamil Nadu, India';
export const CITY_CENTER = [13.008, 80.205];
export const CITY_BOUNDS = [
  [12.895, 80.105],
  [13.122, 80.285],
];
export const DEFAULT_ZOOM = 11;

export const ZONES = [
  { id: 'central', label: 'Central & T. Nagar', color: '#101C35' },
  { id: 'omr', label: 'OMR & IT Corridor', color: '#16B8A6' },
  { id: 'north_west', label: 'Anna Nagar & NW', color: '#1677FF' },
  { id: 'south_suburban', label: 'Adyar, Velachery & Tambaram', color: '#0EA5E9' },
  { id: 'west_arterial', label: 'Porur & Guindy Belt', color: '#3B82F6' },
];

export const ZONE_MAP = Object.fromEntries(ZONES.map((z) => [z.id, z]));

/**
 * 38 illustrative geographical demand centroids across Chennai.
 * demandKwh: illustrative daily EV charging energy demand (kWh/day)
 */
export const DEMAND_POINTS = [
  // Central CBD & T. Nagar
  { id: 'D01', name: 'T. Nagar Panagal Park', zone: 'central', lat: 13.0418, lng: 80.2341, demandKwh: 960, peakWindow: 'Midday Commercial' },
  { id: 'D02', name: 'T. Nagar Pondy Bazaar', zone: 'central', lat: 13.0389, lng: 80.2374, demandKwh: 880, peakWindow: 'Midday Commercial' },
  { id: 'D03', name: 'Nungambakkam High Road', zone: 'central', lat: 13.0586, lng: 80.2442, demandKwh: 810, peakWindow: 'Morning Commute' },
  { id: 'D04', name: 'Anna Salai Thousand Lights', zone: 'central', lat: 13.0598, lng: 80.2554, demandKwh: 790, peakWindow: 'Midday Commercial' },
  { id: 'D05', name: 'Mylapore Luz Corner', zone: 'central', lat: 13.0365, lng: 80.2682, demandKwh: 690, peakWindow: 'Evening Residential' },
  { id: 'D06', name: 'Egmore Rail Precinct', zone: 'central', lat: 13.0778, lng: 80.2612, demandKwh: 840, peakWindow: 'All-Day Transit' },
  { id: 'D07', name: 'Alwarpet TTK Road', zone: 'central', lat: 13.0332, lng: 80.2512, demandKwh: 640, peakWindow: 'Midday Commercial' },

  // OMR & IT Corridor
  { id: 'D08', name: 'OMR Taramani TIDEL Park', zone: 'omr', lat: 12.9896, lng: 80.2485, demandKwh: 1080, peakWindow: 'Morning Commute' },
  { id: 'D09', name: 'OMR Perungudi IT Cluster', zone: 'omr', lat: 12.9612, lng: 80.2435, demandKwh: 980, peakWindow: 'All-Day Tech Hub' },
  { id: 'D10', name: 'OMR Thoraipakkam Junction', zone: 'omr', lat: 12.9384, lng: 80.2358, demandKwh: 920, peakWindow: 'Morning Commute' },
  { id: 'D11', name: 'OMR Karapakkam Tech Belt', zone: 'omr', lat: 12.9196, lng: 80.2298, demandKwh: 860, peakWindow: 'All-Day Tech Hub' },
  { id: 'D12', name: 'OMR Sholinganallur Hub', zone: 'omr', lat: 12.9012, lng: 80.2279, demandKwh: 1040, peakWindow: 'All-Day Tech Hub' },
  { id: 'D13', name: 'Thiruvanmiyur OMR Gateway', zone: 'omr', lat: 12.9836, lng: 80.2595, demandKwh: 740, peakWindow: 'Evening Residential' },
  { id: 'D14', name: 'Pallikaranai Radial Corridor', zone: 'omr', lat: 12.9462, lng: 80.2078, demandKwh: 710, peakWindow: 'Evening Residential' },

  // Anna Nagar & North-West
  { id: 'D15', name: 'Anna Nagar Roundtana', zone: 'north_west', lat: 13.0850, lng: 80.2101, demandKwh: 940, peakWindow: 'Midday Commercial' },
  { id: 'D16', name: 'Anna Nagar West Extension', zone: 'north_west', lat: 13.0912, lng: 80.1945, demandKwh: 760, peakWindow: 'Evening Residential' },
  { id: 'D17', name: 'Mogappair East Apartments', zone: 'north_west', lat: 13.0846, lng: 80.1782, demandKwh: 690, peakWindow: 'Evening Residential' },
  { id: 'D18', name: 'Ambattur Industrial Estate', zone: 'north_west', lat: 13.0982, lng: 80.1618, demandKwh: 850, peakWindow: 'Morning Commute' },
  { id: 'D19', name: 'Koyambedu CMBT Transit', zone: 'north_west', lat: 13.0694, lng: 80.2055, demandKwh: 970, peakWindow: 'All-Day Transit' },
  { id: 'D20', name: 'Kilpauk Medical Corridor', zone: 'north_west', lat: 13.0816, lng: 80.2408, demandKwh: 660, peakWindow: 'Midday Commercial' },
  { id: 'D21', name: 'Perambur North Residential', zone: 'north_west', lat: 13.1128, lng: 80.2335, demandKwh: 720, peakWindow: 'Evening Residential' },
  { id: 'D22', name: 'Villivakkam Rail Crossing', zone: 'north_west', lat: 13.1065, lng: 80.2088, demandKwh: 620, peakWindow: 'Evening Residential' },

  // Adyar, Velachery & Tambaram South
  { id: 'D23', name: 'Adyar LB Road Signal', zone: 'south_suburban', lat: 13.0012, lng: 80.2565, demandKwh: 860, peakWindow: 'Midday Commercial' },
  { id: 'D24', name: 'Besant Nagar Coast Homes', zone: 'south_suburban', lat: 12.9998, lng: 80.2682, demandKwh: 610, peakWindow: 'Evening Residential' },
  { id: 'D25', name: 'Velachery Vijayanagar Hub', zone: 'south_suburban', lat: 12.9791, lng: 80.2214, demandKwh: 930, peakWindow: 'All-Day Transit' },
  { id: 'D26', name: 'Velachery Bypass Residential', zone: 'south_suburban', lat: 12.9762, lng: 80.2118, demandKwh: 760, peakWindow: 'Evening Residential' },
  { id: 'D27', name: 'Madipakkam Inner Ring', zone: 'south_suburban', lat: 12.9628, lng: 80.1982, demandKwh: 680, peakWindow: 'Evening Residential' },
  { id: 'D28', name: 'Chromepet GST Arterial', zone: 'south_suburban', lat: 12.9516, lng: 80.1462, demandKwh: 830, peakWindow: 'All-Day Transit' },
  { id: 'D29', name: 'Tambaram Sanatorium Junction', zone: 'south_suburban', lat: 12.9362, lng: 80.1285, demandKwh: 790, peakWindow: 'All-Day Transit' },
  { id: 'D30', name: 'Tambaram Railway Terminal', zone: 'south_suburban', lat: 12.9249, lng: 80.1170, demandKwh: 960, peakWindow: 'All-Day Transit' },
  { id: 'D31', name: 'Medavakkam Junction', zone: 'south_suburban', lat: 12.9175, lng: 80.1885, demandKwh: 750, peakWindow: 'Evening Residential' },

  // Porur & Guindy Western Belt
  { id: 'D32', name: 'Guindy Industrial Estate', zone: 'west_arterial', lat: 13.0085, lng: 80.2118, demandKwh: 950, peakWindow: 'Morning Commute' },
  { id: 'D33', name: 'Guindy Kathipara Interchange', zone: 'west_arterial', lat: 13.0067, lng: 80.2035, demandKwh: 910, peakWindow: 'All-Day Transit' },
  { id: 'D34', name: 'Saidapet Anna University', zone: 'west_arterial', lat: 13.0112, lng: 80.2355, demandKwh: 740, peakWindow: 'All-Day Campus' },
  { id: 'D35', name: 'Vadapalani Metro Junction', zone: 'west_arterial', lat: 13.0504, lng: 80.2121, demandKwh: 820, peakWindow: 'Midday Commercial' },
  { id: 'D36', name: 'Porur Junction Outer Ring', zone: 'west_arterial', lat: 13.0359, lng: 80.1582, demandKwh: 900, peakWindow: 'All-Day Transit' },
  { id: 'D37', name: 'Porur DLF Cybercity IT Park', zone: 'west_arterial', lat: 13.0258, lng: 80.1765, demandKwh: 880, peakWindow: 'Morning Commute' },
  { id: 'D38', name: 'Pallavaram Airport Approach', zone: 'west_arterial', lat: 12.9675, lng: 80.1491, demandKwh: 840, peakWindow: 'All-Day Transit' },
];

/**
 * 16 illustrative candidate EV charging station parcels in Chennai.
 * cost: Illustrative INR (₹) CapEx estimate (TANGEDCO HT/LT grid tie-in + transformer + civil + DCFC hardware)
 *       Not a verified commercial quotation.
 * accessibility: 0.0–1.0 score combining arterial ingress, parking bay turnover, and public access.
 * legacyRank: simulated order for an ad-hoc legacy rollout biased toward central core convenience
 *             and low retrofit cost without spatial overlap minimization.
 */
export const CANDIDATE_STATIONS = [
  {
    id: 'C01',
    name: 'T. Nagar Smart Multi-Level Deck',
    zone: 'central',
    lat: 13.0415,
    lng: 80.2348,
    cost: 3250000,
    chargers: 6,
    capacityKw: 600,
    accessibility: 0.87,
    legacyRank: 1,
    notes: 'High-visibility central retail hub; costly urban transformer upgrade and high overlap with C02/C03.',
  },
  {
    id: 'C02',
    name: 'Pondy Bazaar Municipal Lot',
    zone: 'central',
    lat: 13.0394,
    lng: 80.2382,
    cost: 2850000,
    chargers: 4,
    capacityKw: 400,
    accessibility: 0.81,
    legacyRank: 2,
    notes: 'Adjacent to C01 in T. Nagar; straightforward municipal lease but heavy spatial redundancy.',
  },
  {
    id: 'C03',
    name: 'Nungambakkam Anna Salai Bay',
    zone: 'central',
    lat: 13.0582,
    lng: 80.2485,
    cost: 2950000,
    chargers: 4,
    capacityKw: 420,
    accessibility: 0.84,
    legacyRank: 3,
    notes: 'Central business corridor; overlaps T. Nagar and Egmore catchment areas.',
  },
  {
    id: 'C04',
    name: 'Mylapore Kapaleeshwarar Plaza',
    zone: 'central',
    lat: 13.0358,
    lng: 80.2675,
    cost: 2450000,
    chargers: 4,
    capacityKw: 360,
    accessibility: 0.78,
    legacyRank: 5,
    notes: 'Older narrow-street grid feeder; serves eastern central pocket.',
  },
  {
    id: 'C05',
    name: 'Anna Nagar Roundtana Metro Hub',
    zone: 'north_west',
    lat: 13.0846,
    lng: 80.2112,
    cost: 2550000,
    chargers: 6,
    capacityKw: 540,
    accessibility: 0.93,
    legacyRank: 8,
    notes: 'Anchor northwestern site covering Anna Nagar, Kilpauk, Koyambedu, and Villivakkam.',
  },
  {
    id: 'C06',
    name: 'Guindy Kathipara Transit Park',
    zone: 'west_arterial',
    lat: 13.0074,
    lng: 80.2122,
    cost: 2400000,
    chargers: 6,
    capacityKw: 600,
    accessibility: 0.94,
    legacyRank: 7,
    notes: 'Strategic arterial interchange linking Guindy, Saidapet, Velachery, and Inner Ring Road.',
  },
  {
    id: 'C07',
    name: 'Adyar LB Road Mobility Hub',
    zone: 'south_suburban',
    lat: 13.0038,
    lng: 80.2554,
    cost: 2250000,
    chargers: 4,
    capacityKw: 400,
    accessibility: 0.88,
    legacyRank: 9,
    notes: 'Covers Adyar, Besant Nagar, Thiruvanmiyur, and northern Taramani demand.',
  },
  {
    id: 'C08',
    name: 'Velachery MRTS Station Plaza',
    zone: 'south_suburban',
    lat: 12.9798,
    lng: 80.2208,
    cost: 2150000,
    chargers: 6,
    capacityKw: 540,
    accessibility: 0.91,
    legacyRank: 10,
    notes: 'High commuter turnover covering Velachery, Madipakkam, and western Taramani.',
  },
  {
    id: 'C09',
    name: 'OMR Perungudi Tech Corridor',
    zone: 'omr',
    lat: 12.9612,
    lng: 80.2428,
    cost: 2300000,
    chargers: 6,
    capacityKw: 600,
    accessibility: 0.92,
    legacyRank: 11,
    notes: 'High-throughput IT expressway hub serving Taramani, Perungudi, and Thoraipakkam.',
  },
  {
    id: 'C10',
    name: 'Tambaram GST Transit Hub',
    zone: 'south_suburban',
    lat: 12.9265,
    lng: 80.1185,
    cost: 1950000,
    chargers: 6,
    capacityKw: 540,
    accessibility: 0.90,
    legacyRank: 14,
    notes: 'Essential southern suburban gateway covering Tambaram, Sanatorium, and Chromepet.',
  },
  {
    id: 'C11',
    name: 'Porur DLF Ring Road Plaza',
    zone: 'west_arterial',
    lat: 13.0315,
    lng: 80.1652,
    cost: 2050000,
    chargers: 6,
    capacityKw: 540,
    accessibility: 0.90,
    legacyRank: 12,
    notes: 'Western IT corridor anchor serving Porur, DLF Cybercity, and Valasaravakkam.',
  },
  {
    id: 'C12',
    name: 'OMR Sholinganallur IT Node',
    zone: 'omr',
    lat: 12.9052,
    lng: 80.2275,
    cost: 2100000,
    chargers: 6,
    capacityKw: 600,
    accessibility: 0.91,
    legacyRank: 15,
    notes: 'Southern IT corridor anchor covering Sholinganallur, Karapakkam, and Medavakkam edge.',
  },
  {
    id: 'C13',
    name: 'Ambattur Industrial Park Bay',
    zone: 'north_west',
    lat: 13.0955,
    lng: 80.1665,
    cost: 1850000,
    chargers: 4,
    capacityKw: 400,
    accessibility: 0.85,
    legacyRank: 13,
    notes: 'Lower land cost industrial feeder covering Ambattur and Mogappair West.',
  },
  {
    id: 'C14',
    name: 'Chromepet Pallavaram GST Link',
    zone: 'west_arterial',
    lat: 12.9595,
    lng: 80.1478,
    cost: 1900000,
    chargers: 4,
    capacityKw: 420,
    accessibility: 0.86,
    legacyRank: 16,
    notes: 'Airport-GST corridor charger bridging Pallavaram and Chromepet commuter flows.',
  },
  {
    id: 'C15',
    name: 'West Mambalam Compact Curb',
    zone: 'central',
    lat: 13.0402,
    lng: 80.2248,
    cost: 1250000,
    chargers: 2,
    capacityKw: 180,
    accessibility: 0.72,
    legacyRank: 4,
    notes: 'Lowest-cost compact curb retrofit near T. Nagar; minimal capacity and core overlap.',
  },
  {
    id: 'C16',
    name: 'Egmore Central Rail Depot',
    zone: 'central',
    lat: 13.0792,
    lng: 80.2588,
    cost: 2100000,
    chargers: 4,
    capacityKw: 400,
    accessibility: 0.86,
    legacyRank: 6,
    notes: 'North-central rail hub bridging Egmore, Kilpauk, and Perambur.',
  },
];

export const DEFAULT_CONFIG = {
  stationCount: 6,
  budget: 14500000, // ₹1,45,00,000 (₹1.45 Cr)
  maxDistanceKm: 4.0, // Calibrated for Chennai's 24 km x 18 km metropolitan footprint
  priorityProfile: 'balanced',
};

export const BUDGET_PRESETS = [6000000, 10000000, 14500000, 22000000];

export const PRIORITY_PROFILES = {
  balanced: {
    id: 'balanced',
    label: 'Balanced Multi-Criteria',
    description:
      'Weights uncovered Chennai demand (50%), distance reduction (30%), site accessibility (20%), with moderate CapEx sensitivity.',
    alpha: 0.50,
    beta: 0.30,
    delta: 0.20,
    costExponent: 0.35,
  },
  coverage: {
    id: 'coverage',
    label: 'Coverage-First',
    description:
      'Maximizes the percentage of daily Chennai EV demand served within the service radius Rₘₐₓ.',
    alpha: 0.70,
    beta: 0.20,
    delta: 0.10,
    costExponent: 0.0,
  },
  distance: {
    id: 'distance',
    label: 'Accessibility & Proximity',
    description:
      'Prioritizes lowering average driver travel distance to the nearest charging site across zones.',
    alpha: 0.30,
    beta: 0.50,
    delta: 0.20,
    costExponent: 0.05,
  },
  cost: {
    id: 'cost',
    label: 'Cost-Efficient CapEx',
    description:
      'Favors highest marginal demand coverage and accessibility improvement per ₹ of installation CapEx.',
    alpha: 0.45,
    beta: 0.35,
    delta: 0.20,
    costExponent: 0.85,
  },
};
