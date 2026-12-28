export type SuiteId =
  | 'wilshire-penthouse'
  | 'garden-villa'
  | 'rooftop-terrace'
  | 'sanctuary-suite';

export type SuiteCategory = 'all' | 'penthouse' | 'villa' | 'terrace';

export type EnhancementId =
  | 'chauffeur-transfer'
  | 'cabana-reservation'
  | 'sommelier-pairing'
  | 'spa-ritual'
  | 'late-checkout'
  | 'conservatory-tasting';

export type ConciergeTopic =
  | 'private-dining'
  | 'spa-booking'
  | 'chauffeur'
  | 'event-inquiry'
  | 'residence-tour'
  | 'general';

export interface SuiteSpec {
  id: SuiteId;
  name: string;
  category: Exclude<SuiteCategory, 'all'>;
  categoryLabel: string;
  wing: string;
  areaSqFt: number;
  maxGuests: number;
  beds: string;
  exposure: string;
  nightlyRate: number;
  summary: string;
  details: string[];
  image: string;
  tourSceneId: string;
  featuredSpan?: boolean;
}

export interface EnhancementOption {
  id: EnhancementId;
  title: string;
  price: number;
  cadence: 'per stay' | 'per evening' | 'per guest';
  description: string;
}

export interface TourHotspot {
  id: string;
  label: string;
  description: string;
  x: number; // percentage 0..100 on wide canvas
  y: number; // percentage 0..100 on wide canvas
  targetSceneId?: string;
  actionLabel?: string;
}

export interface TourScene {
  id: string;
  title: string;
  subtitle: string;
  areaLabel: string;
  description: string;
  image: string;
  defaultPanX: number; // -25..25
  linkedSuiteId?: SuiteId;
  hotspots: TourHotspot[];
}

export const IMAGES = {
  exterior: '/src/assets/images/omni_hero_exterior_1798448764626.jpg',
  penthouse: '/src/assets/images/omni_wilshire_penthouse_1798448767273.jpg',
  villa: '/src/assets/images/omni_garden_villa_1798448765927.jpg',
  rooftop: '/src/assets/images/omni_rooftop_pool_1798448767283.jpg',
  dining: '/src/assets/images/omni_conservatory_dining_1798448768214.jpg',
  spa: '/src/assets/images/omni_marble_spa_1798448770516.jpg',
} as const;

export const SUITES: SuiteSpec[] = [
  {
    id: 'wilshire-penthouse',
    name: 'The Wilshire Penthouse',
    category: 'penthouse',
    categoryLabel: 'Penthouse Residence',
    wing: 'Sixth Floor · South & West Corner',
    areaSqFt: 3240,
    maxGuests: 6,
    beds: 'Two King Bedrooms',
    exposure: 'Hollywood Hills & City Lights',
    nightlyRate: 4200,
    summary:
      'Spanning the top western corner of the residence, with a private elevator foyer, honed Calacatta Viola hearth, full dining salon, and a heated limestone terrace.',
    details: [
      'Private keyed elevator arrival',
      'Calacatta Viola wood-burning fireplace',
      'Wrap-around terrace with plunge pool & fire table',
      'Dedicated butler pantry and wine vault',
    ],
    image: IMAGES.penthouse,
    tourSceneId: 'wilshire-penthouse',
    featuredSpan: true,
  },
  {
    id: 'garden-villa',
    name: 'Garden Pool Villa',
    category: 'villa',
    categoryLabel: 'Private Villa',
    wing: 'Ground Level · Olive Courtyard',
    areaSqFt: 1960,
    maxGuests: 4,
    beds: 'One King & Study Daybed',
    exposure: 'Walled Citrus & Olive Garden',
    nightlyRate: 2650,
    summary:
      'Floor-to-ceiling pocket doors dissolve the boundary between lime-wash plaster interiors and a private walled travertine garden with a heated turquoise plunge pool.',
    details: [
      'Secluded heated courtyard plunge pool',
      'Outdoor rain shower framed in aged olive trees',
      'Italian linen bedding on custom walnut plinth',
      'Direct private pathway to The Bathhouse',
    ],
    image: IMAGES.villa,
    tourSceneId: 'garden-villa',
  },
  {
    id: 'rooftop-terrace',
    name: 'Hillside Terrace Suite',
    category: 'terrace',
    categoryLabel: 'Terrace Suite',
    wing: 'Fifth Floor · Rooftop Promenade',
    areaSqFt: 1480,
    maxGuests: 3,
    beds: 'One California King',
    exposure: 'Sunset Hills & Pool Deck',
    nightlyRate: 1680,
    summary:
      'Steps from the rooftop infinity pool, pairing sun-bleached oak paneling and bronze-framed glass with an expansive shaded dining loggia facing the Hollywood Hills.',
    details: [
      'Priority morning access to rooftop infinity pool',
      'Furnished private loggia for al fresco dining',
      'Deep soaking limestone tub with skylights',
      'Curated architectural monograph library',
    ],
    image: IMAGES.rooftop,
    tourSceneId: 'rooftop-pool',
  },
  {
    id: 'sanctuary-suite',
    name: 'Thermal Sanctuary Suite',
    category: 'terrace',
    categoryLabel: 'Wellness Residence',
    wing: 'Second Floor · Bathhouse Cloister',
    areaSqFt: 1320,
    maxGuests: 2,
    beds: 'One King Bed',
    exposure: 'Quiet Travertine Atrium',
    nightlyRate: 1450,
    summary:
      'Designed for restorative stays directly above our Roman travertine bathhouse, featuring acoustic lime-plaster walls, private cedar sauna, and evening herbal turndown.',
    details: [
      'Private elevator corridor to The Bathhouse',
      'In-suite Finnish cedar dry sauna & steam shower',
      'Circadian architectural lighting scenes',
      'Complimentary morning thermal circuit',
    ],
    image: IMAGES.spa,
    tourSceneId: 'marble-spa',
  },
];

export const ENHANCEMENTS: EnhancementOption[] = [
  {
    id: 'chauffeur-transfer',
    title: 'House Chauffeur Transfer',
    price: 380,
    cadence: 'per stay',
    description: 'Round-trip airport arrival in our chauffeured Maybach saloon between LAX or Van Nuys and Wilshire Boulevard.',
  },
  {
    id: 'cabana-reservation',
    title: 'Rooftop Linen Cabana',
    price: 450,
    cadence: 'per stay',
    description: 'Full-day private cabana beside the infinity pool with chilled seasonal fruit, mineral water, and dedicated service.',
  },
  {
    id: 'conservatory-tasting',
    title: 'Conservatory Chef Tasting',
    price: 520,
    cadence: 'per evening',
    description: 'Five-course coastal California dinner for two in the arched glass conservatory beside the olive courtyard.',
  },
  {
    id: 'sommelier-pairing',
    title: 'Private Cellar Pairing',
    price: 290,
    cadence: 'per evening',
    description: 'In-suite evening pour of Napa and Burgundy library vintages curated by Head Sommelier Elena Marchetti.',
  },
  {
    id: 'spa-ritual',
    title: 'Bathhouse Thermal Ritual',
    price: 420,
    cadence: 'per stay',
    description: 'Ninety-minute botanical bodywork and private travertine mineral soak reserved exclusively after sunset.',
  },
  {
    id: 'late-checkout',
    title: 'Unrushed 4 PM Departure',
    price: 260,
    cadence: 'per stay',
    description: 'Guaranteed late departure until 4:00 PM so your final Beverly Hills afternoon unfolds without haste.',
  },
];

export const TOUR_SCENES: TourScene[] = [
  {
    id: 'wilshire-penthouse',
    title: 'The Wilshire Penthouse',
    subtitle: 'Sixth Floor Salon & Terrace',
    areaLabel: '3,240 sq ft',
    description:
      'Floor-to-ceiling bronze mullions open completely onto a west-facing limestone terrace overlooking the hills. Drag to pan across the living salon, dining island, and fireplace.',
    image: IMAGES.penthouse,
    defaultPanX: 0,
    linkedSuiteId: 'wilshire-penthouse',
    hotspots: [
      {
        id: 'hp-hearth',
        label: 'Calacatta Viola Hearth',
        description: 'Book-matched Italian marble fireplace sculpted as a monolithic architectural anchor with recessed bronze fire screen.',
        x: 78,
        y: 58,
      },
      {
        id: 'hp-terrace',
        label: 'Infinity Terrace & Fire Table',
        description: 'Heated limestone terrace with private lap pool and sunken gas hearth overlooking Beverly Hills canyons.',
        x: 47,
        y: 54,
        targetSceneId: 'rooftop-pool',
        actionLabel: 'Step onto Rooftop Deck',
      },
      {
        id: 'hp-kitchen',
        label: 'Marble Dining Salon',
        description: 'Eight-seat oak dining table and private marble island staged for chef-led in-residence dinners.',
        x: 16,
        y: 57,
        targetSceneId: 'conservatory-dining',
        actionLabel: 'Explore The Conservatory',
      },
    ],
  },
  {
    id: 'garden-villa',
    title: 'Garden Pool Villa',
    subtitle: 'Private Courtyard Sanctuary',
    areaLabel: '1,960 sq ft',
    description:
      'Pocketed glass walls erase the threshold between cool honed concrete floors and the sun-warmed travertine garden.',
    image: IMAGES.villa,
    defaultPanX: 0,
    linkedSuiteId: 'garden-villa',
    hotspots: [
      {
        id: 'gv-bed',
        label: 'Walnut Plinth King Suite',
        description: 'Bespoke oiled walnut bed frame dressed in crisp 600-thread Italian linen against hand-troweled lime-wash walls.',
        x: 24,
        y: 56,
      },
      {
        id: 'gv-pool',
        label: 'Heated Courtyard Plunge Pool',
        description: 'Maintained at 86°F year-round and bordered by mature potted California olive trees for complete privacy.',
        x: 71,
        y: 66,
      },
      {
        id: 'gv-door',
        label: 'Private Cloister Path',
        description: 'Gated garden doorway leading directly along a quiet jasmine walk to the thermal bathhouse.',
        x: 41,
        y: 44,
        targetSceneId: 'marble-spa',
        actionLabel: 'Enter The Bathhouse',
      },
    ],
  },
  {
    id: 'rooftop-pool',
    title: 'Rooftop Infinity Pool',
    subtitle: 'Panoramic Hills Promenade',
    areaLabel: '6th Floor Deck',
    description:
      'A mirror-still heated pool aligned directly toward the Hollywood Hills, reserved exclusively for registered Omni Residency guests.',
    image: IMAGES.rooftop,
    defaultPanX: 0,
    linkedSuiteId: 'rooftop-terrace',
    hotspots: [
      {
        id: 'rp-view',
        label: 'Hollywood Hills Horizon',
        description: 'Unobstructed north-east sightline across Beverly Hills canopy straight to the ridge at golden hour.',
        x: 52,
        y: 42,
      },
      {
        id: 'rp-cabanas',
        label: 'Tailored Linen Cabanas',
        description: 'Oversized poolside daybeds shaded beneath cypress planters with chilled carafe service all afternoon.',
        x: 19,
        y: 62,
      },
      {
        id: 'rp-penthouse',
        label: 'Upper Penthouse Wing',
        description: 'Private rooftop terrace entrance serving The Wilshire Penthouse and Hillside Terrace suites.',
        x: 84,
        y: 46,
        targetSceneId: 'wilshire-penthouse',
        actionLabel: 'Inside Wilshire Penthouse',
      },
    ],
  },
  {
    id: 'conservatory-dining',
    title: 'The Conservatory',
    subtitle: 'Glasshouse Dining Room',
    areaLabel: '48 Covers',
    description:
      'Soaring steel-and-glass arches open onto a sunlit olive courtyard for coastal California tasting menus, breakfast, and unhurried afternoon service.',
    image: IMAGES.dining,
    defaultPanX: 0,
    hotspots: [
      {
        id: 'cd-courtyard',
        label: 'Olive Courtyard Terrace',
        description: 'Open-air tables beneath century-old olive trees available for morning espresso and evening aperitifs.',
        x: 24,
        y: 48,
        targetSceneId: 'exterior-arrival',
        actionLabel: 'View Arrival Courtyard',
      },
      {
        id: 'cd-arches',
        label: 'Custom Steel Atrium',
        description: 'Hand-welded bronze and steel conservatory arches bringing soft filtered Beverly Hills light inside year-round.',
        x: 54,
        y: 28,
      },
      {
        id: 'cd-salon',
        label: 'Smoked Oak Cellar Room',
        description: 'Intimate 10-seat private dining room paneled in European smoked oak with access to 900 library bottles.',
        x: 78,
        y: 52,
      },
    ],
  },
  {
    id: 'marble-spa',
    title: 'The Bathhouse & Spa',
    subtitle: 'Roman Travertine Sanctuary',
    areaLabel: '8,400 sq ft',
    description:
      'Carved beneath the courtyard, monolithic honed travertine columns frame a quiet heated mineral pool illuminated by a single overhead skylight.',
    image: IMAGES.spa,
    defaultPanX: 0,
    linkedSuiteId: 'sanctuary-suite',
    hotspots: [
      {
        id: 'ms-skylight',
        label: 'Solar Lightwell',
        description: 'Narrow linear aperture cutting natural California daylight across gentle steam rising from the heated basin.',
        x: 56,
        y: 22,
      },
      {
        id: 'ms-pool',
        label: 'Thermal Mineral Basin',
        description: 'Salt-mineral heated soaking pool calibrated to 94°F with acoustic stone ceilings engineered for silence.',
        x: 49,
        y: 66,
      },
      {
        id: 'ms-spout',
        label: 'Cold Plunge Fountain',
        description: 'Carved monolithic limestone trough feeding chilled filtered spring water beside the cedar dry sauna.',
        x: 76,
        y: 68,
        targetSceneId: 'garden-villa',
        actionLabel: 'Return to Garden Villa',
      },
    ],
  },
  {
    id: 'exterior-arrival',
    title: 'Arrival Courtyard',
    subtitle: '9420 Wilshire Boulevard',
    areaLabel: 'Main Entrance',
    description:
      'Warm honed travertine facades and recessed bronze balconies reflect quietly across the still entrance basin, welcoming guests off Wilshire Boulevard.',
    image: IMAGES.exterior,
    defaultPanX: 0,
    hotspots: [
      {
        id: 'ex-portico',
        label: 'Covered Valet Portico',
        description: 'Discreet drive-through arrival sheltered beneath illuminated brass louvers with 24-hour house car service.',
        x: 50,
        y: 58,
        targetSceneId: 'conservatory-dining',
        actionLabel: 'Enter The Conservatory',
      },
      {
        id: 'ex-balconies',
        label: 'Private Travertine Loggias',
        description: 'Every residence features a deep recessed outdoor terrace framed by hand-perforated architectural bronze.',
        x: 73,
        y: 35,
        targetSceneId: 'wilshire-penthouse',
        actionLabel: 'Tour Penthouse Level',
      },
      {
        id: 'ex-basin',
        label: 'Reflective Courtyard Pool',
        description: 'A quiet dark granite reflecting pool isolating the residence lobby from city acoustics.',
        x: 49,
        y: 80,
      },
    ],
  },
];

export const CONCIERGE_TOPICS: { value: ConciergeTopic; label: string }[] = [
  { value: 'residence-tour', label: 'Private In-Person Tour' },
  { value: 'private-dining', label: 'Conservatory & Private Dining' },
  { value: 'spa-booking', label: 'Bathhouse & Thermal Rituals' },
  { value: 'chauffeur', label: 'Aviation & House Car Service' },
  { value: 'event-inquiry', label: 'Intimate Salons & Events' },
  { value: 'general', label: 'General Concierge Inquiry' },
];
