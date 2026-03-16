import { EventCategory, WorldEvent } from '@/lib/types';

interface GDELTArticle {
  url: string;
  title: string;
  seendate: string;
  domain: string;
  language: string;
  sourcecountry: string;
}

interface GDELTResponse {
  articles: GDELTArticle[];
}

const CATEGORY_KEYWORDS: Record<EventCategory, string[]> = {
  conflict:   ['war', 'attack', 'military', 'bomb', 'troops', 'missile', 'conflict', 'fighting', 'killed', 'ceasefire', 'airstrike',
               'guerre', 'attaque', 'militaire', 'troupes', 'combat', 'tué', 'frappe', 'armée', 'offensive'],
  economy:    ['economy', 'GDP', 'inflation', 'market', 'trade', 'tariff', 'recession', 'bank', 'rate', 'dollar', 'oil', 'gas', 'prices', 'stocks',
               'économie', 'marché', 'taux', 'pétrole', 'bourse', 'récession', 'banque', 'commerce', 'croissance'],
  innovation: ['AI', 'technology', 'startup', 'innovation', 'tech', 'digital', 'crypto', 'space', 'robot',
               'technologie', 'numérique', 'intelligence artificielle', 'robotique', 'espace'],
  politics:   ['election', 'president', 'government', 'parliament', 'vote', 'minister', 'political', 'party', 'congress',
               'élection', 'président', 'gouvernement', 'parlement', 'ministre', 'politique', 'parti', 'scrutin'],
  climate:    ['climate', 'flood', 'drought', 'wildfire', 'hurricane', 'emissions', 'renewable', 'carbon', 'storm',
               'climat', 'inondation', 'sécheresse', 'incendie', 'ouragan', 'émissions', 'carbone', 'tempête'],
  disaster:   ['earthquake', 'tsunami', 'volcano', 'cyclone', 'explosion', 'accident', 'disaster', 'crash',
               'séisme', 'tsunami', 'volcan', 'cyclone', 'explosion', 'accident', 'catastrophe'],
  health:     ['pandemic', 'virus', 'vaccine', 'hospital', 'disease', 'outbreak', 'WHO', 'epidemic',
               'pandémie', 'vaccin', 'hôpital', 'maladie', 'épidémie', 'santé', 'OMS'],
  diplomatic: ['sanction', 'treaty', 'agreement', 'summit', 'UN', 'NATO', 'alliance', 'talks', 'bilateral',
               'diplomate', 'traité', 'accord', 'sommet', 'ONU', 'OTAN', 'négociations', 'sanctions'],
};

const COUNTRY_COORDS: Record<string, { lat: number; lng: number; label: string }> = {
  US: { lat: 38.9,  lng: -77.0,  label: 'Washington · États-Unis' },
  CN: { lat: 39.9,  lng: 116.4,  label: 'Pékin · Chine' },
  RU: { lat: 55.7,  lng: 37.6,   label: 'Moscou · Russie' },
  GB: { lat: 51.5,  lng: -0.1,   label: 'Londres · Royaume-Uni' },
  FR: { lat: 48.9,  lng: 2.3,    label: 'Paris · France' },
  DE: { lat: 52.5,  lng: 13.4,   label: 'Berlin · Allemagne' },
  IN: { lat: 28.6,  lng: 77.2,   label: 'New Delhi · Inde' },
  BR: { lat: -15.8, lng: -47.9,  label: 'Brasília · Brésil' },
  JP: { lat: 35.7,  lng: 139.7,  label: 'Tokyo · Japon' },
  KR: { lat: 37.6,  lng: 127.0,  label: 'Séoul · Corée du Sud' },
  AU: { lat: -35.3, lng: 149.1,  label: 'Canberra · Australie' },
  CA: { lat: 45.4,  lng: -75.7,  label: 'Ottawa · Canada' },
  MX: { lat: 19.4,  lng: -99.1,  label: 'Mexico · Mexique' },
  ZA: { lat: -25.7, lng: 28.2,   label: 'Pretoria · Afrique du Sud' },
  NG: { lat: 9.1,   lng: 7.2,    label: 'Abuja · Nigéria' },
  EG: { lat: 30.0,  lng: 31.2,   label: 'Le Caire · Égypte' },
  SA: { lat: 24.7,  lng: 46.7,   label: 'Riyad · Arabie Saoudite' },
  IR: { lat: 35.7,  lng: 51.4,   label: 'Téhéran · Iran' },
  IQ: { lat: 33.3,  lng: 44.4,   label: 'Bagdad · Irak' },
  IL: { lat: 31.8,  lng: 35.2,   label: 'Jérusalem · Israël' },
  UA: { lat: 50.4,  lng: 30.5,   label: 'Kyiv · Ukraine' },
  PL: { lat: 52.2,  lng: 21.0,   label: 'Varsovie · Pologne' },
  TR: { lat: 39.9,  lng: 32.9,   label: 'Ankara · Turquie' },
  PK: { lat: 33.7,  lng: 73.1,   label: 'Islamabad · Pakistan' },
  AF: { lat: 34.5,  lng: 69.2,   label: 'Kaboul · Afghanistan' },
  SY: { lat: 33.5,  lng: 36.3,   label: 'Damas · Syrie' },
  LY: { lat: 32.9,  lng: 13.2,   label: 'Tripoli · Libye' },
  ET: { lat: 9.0,   lng: 38.7,   label: 'Addis-Abeba · Éthiopie' },
  SD: { lat: 15.6,  lng: 32.5,   label: 'Khartoum · Soudan' },
  VE: { lat: 10.5,  lng: -66.9,  label: 'Caracas · Venezuela' },
  CO: { lat: 4.7,   lng: -74.1,  label: 'Bogotá · Colombie' },
  AR: { lat: -34.6, lng: -58.4,  label: 'Buenos Aires · Argentine' },
  CL: { lat: -33.5, lng: -70.7,  label: 'Santiago · Chili' },
  ES: { lat: 40.4,  lng: -3.7,   label: 'Madrid · Espagne' },
  IT: { lat: 41.9,  lng: 12.5,   label: 'Rome · Italie' },
  NL: { lat: 52.4,  lng: 4.9,    label: 'Amsterdam · Pays-Bas' },
  SE: { lat: 59.3,  lng: 18.1,   label: 'Stockholm · Suède' },
  NO: { lat: 59.9,  lng: 10.7,   label: 'Oslo · Norvège' },
  CH: { lat: 46.9,  lng: 7.4,    label: 'Berne · Suisse' },
  ID: { lat: -6.2,  lng: 106.8,  label: 'Jakarta · Indonésie' },
  MY: { lat: 3.1,   lng: 101.7,  label: 'Kuala Lumpur · Malaisie' },
  TH: { lat: 13.8,  lng: 100.5,  label: 'Bangkok · Thaïlande' },
  VN: { lat: 21.0,  lng: 105.8,  label: 'Hanoï · Vietnam' },
  PH: { lat: 14.6,  lng: 121.0,  label: 'Manille · Philippines' },
  BD: { lat: 23.7,  lng: 90.4,   label: 'Dacca · Bangladesh' },
  MM: { lat: 19.7,  lng: 96.2,   label: 'Naypyidaw · Myanmar' },
  KP: { lat: 39.0,  lng: 125.8,  label: 'Pyongyang · Corée du Nord' },
  TW: { lat: 25.0,  lng: 121.5,  label: 'Taipei · Taïwan' },
  GH: { lat: 5.6,   lng: -0.2,   label: 'Accra · Ghana' },
  KE: { lat: -1.3,  lng: 36.8,   label: 'Nairobi · Kenya' },
  MA: { lat: 34.0,  lng: -6.8,   label: 'Rabat · Maroc' },
  DZ: { lat: 36.7,  lng: 3.1,    label: 'Alger · Algérie' },
  AO: { lat: -8.8,  lng: 13.2,   label: 'Luanda · Angola' },
  CD: { lat: -4.3,  lng: 15.3,   label: 'Kinshasa · RD Congo' },
  SO: { lat: 2.0,   lng: 45.3,   label: 'Mogadiscio · Somalie' },
  YE: { lat: 15.4,  lng: 44.2,   label: 'Sanaa · Yémen' },
  LB: { lat: 33.9,  lng: 35.5,   label: 'Beyrouth · Liban' },
  PS: { lat: 31.5,  lng: 34.5,   label: 'Gaza · Palestine' },
  GR: { lat: 38.0,  lng: 23.7,   label: 'Athènes · Grèce' },
  RO: { lat: 44.4,  lng: 26.1,   label: 'Bucarest · Roumanie' },
  HU: { lat: 47.5,  lng: 19.0,   label: 'Budapest · Hongrie' },
  BE: { lat: 50.8,  lng: 4.4,    label: 'Bruxelles · Belgique' },
  ML: { lat: 12.6,  lng: -8.0,   label: 'Bamako · Mali' },
  PT: { lat: 38.7,  lng: -9.1,   label: 'Lisbonne · Portugal' },
  AT: { lat: 48.2,  lng: 16.4,   label: 'Vienne · Autriche' },
};

// Noms de pays EN + FR → ISO alpha-2 (triés longueur desc pour match prioritaire)
const COUNTRY_NAME_TO_ISO: Record<string, string> = {
  'democratic republic of congo': 'CD', 'république démocratique du congo': 'CD',
  'united states of america': 'US', 'corée du nord': 'KP', 'corée du sud': 'KR',
  'afrique du sud': 'ZA', 'south africa': 'ZA', 'arabie saoudite': 'SA', 'saudi arabia': 'SA',
  'united kingdom': 'GB', 'royaume-uni': 'GB', 'grande-bretagne': 'GB', 'great britain': 'GB',
  'north korea': 'KP', 'south korea': 'KR', 'united states': 'US',
  'états-unis': 'US', 'etats-unis': 'US', 'pays-bas': 'NL', 'netherlands': 'NL',
  'viêt nam': 'VN', 'viet nam': 'VN', 'taïwan': 'TW', 'taiwan': 'TW',
  'thaïlande': 'TH', 'thailande': 'TH', 'indonésie': 'ID', 'indonesie': 'ID',
  'indonesia': 'ID', 'malaysia': 'MY', 'malaisie': 'MY', 'philippines': 'PH',
  'bangladesh': 'BD', 'myanmar': 'MM', 'ethiopia': 'ET', 'éthiopie': 'ET', 'ethiopie': 'ET',
  'venezuela': 'VE', 'colombia': 'CO', 'colombie': 'CO', 'argentina': 'AR', 'argentine': 'AR',
  'ukraine': 'UA', 'russia': 'RU', 'russie': 'RU', 'china': 'CN', 'chine': 'CN',
  'france': 'FR', 'germany': 'DE', 'allemagne': 'DE', 'india': 'IN', 'inde': 'IN',
  'brazil': 'BR', 'brésil': 'BR', 'bresil': 'BR', 'japan': 'JP', 'japon': 'JP',
  'australia': 'AU', 'australie': 'AU', 'canada': 'CA', 'mexico': 'MX', 'mexique': 'MX',
  'nigeria': 'NG', 'nigéria': 'NG', 'egypt': 'EG', 'égypte': 'EG', 'egypte': 'EG',
  'iran': 'IR', 'iraq': 'IQ', 'irak': 'IQ', 'israel': 'IL', 'israël': 'IL',
  'poland': 'PL', 'pologne': 'PL', 'turkey': 'TR', 'turquie': 'TR',
  'pakistan': 'PK', 'afghanistan': 'AF', 'syria': 'SY', 'syrie': 'SY',
  'libya': 'LY', 'libye': 'LY', 'sudan': 'SD', 'soudan': 'SD',
  'chile': 'CL', 'chili': 'CL', 'spain': 'ES', 'espagne': 'ES',
  'italy': 'IT', 'italie': 'IT', 'sweden': 'SE', 'suède': 'SE', 'suede': 'SE',
  'norway': 'NO', 'norvège': 'NO', 'norvege': 'NO', 'switzerland': 'CH', 'suisse': 'CH',
  'vietnam': 'VN', 'ghana': 'GH', 'kenya': 'KE', 'morocco': 'MA', 'maroc': 'MA',
  'algeria': 'DZ', 'algérie': 'DZ', 'algerie': 'DZ', 'angola': 'AO',
  'somalia': 'SO', 'somalie': 'SO', 'yemen': 'YE', 'yémen': 'YE',
  'lebanon': 'LB', 'liban': 'LB', 'palestine': 'PS', 'gaza': 'PS',
  'greece': 'GR', 'grèce': 'GR', 'grece': 'GR', 'romania': 'RO', 'roumanie': 'RO',
  'hungary': 'HU', 'hongrie': 'HU', 'belgium': 'BE', 'belgique': 'BE',
  'mali': 'ML', 'haiti': 'HT', 'haïti': 'HT', 'portugal': 'PT', 'austria': 'AT', 'autriche': 'AT',
  'congo': 'CD', 'britain': 'GB', 'england': 'GB', 'angleterre': 'GB',
  'america': 'US', 'amérique': 'US', 'usa': 'US',
};

const SORTED_COUNTRY_NAMES = Object.keys(COUNTRY_NAME_TO_ISO).sort((a, b) => b.length - a.length);

const IMPACT_BY_CATEGORY: Record<EventCategory, string[]> = {
  conflict:   ['Déplacements civils +15%', 'Cours du pétrole +3.2%', 'Indice de risque régional ↑', 'Aide humanitaire mobilisée'],
  economy:    ['Marchés en baisse -1.8%', 'Dollar en hausse vs euro', 'Taux d\'intérêt ajustés', 'PIB révisé à la baisse'],
  innovation: ['Valorisation sectorielle +4%', 'Investissements tech +12%', 'Emploi qualifié en hausse', 'Brevet déposé dans 30 pays'],
  politics:   ['Indice de stabilité en baisse', 'Sondages reconfigurés', 'Réformes législatives attendues', 'Marchés en attente'],
  climate:    ['Coûts assurance +8%', 'Production agricole -5%', 'Migration climatique +2%', 'Énergies renouvelables +3%'],
  disaster:   ['Aide d\'urgence déployée', 'Infrastructures endommagées', 'Évacuations en cours', 'Bilan encore provisoire'],
  health:     ['Système de santé sous tension', 'Stocks vaccins mobilisés', 'Alertes OMS activées', 'Mesures préventives en place'],
  diplomatic: ['Relations bilatérales renforcées', 'Sanctions levées partiellement', 'Accord commercial en vue', 'Dialogue reprend'],
};

function detectCategory(title: string): EventCategory {
  const lower = title.toLowerCase();
  const scores: Record<EventCategory, number> = {
    conflict: 0, economy: 0, innovation: 0, politics: 0,
    climate: 0, disaster: 0, health: 0, diplomatic: 0,
  };
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const kw of keywords) {
      if (lower.includes(kw.toLowerCase())) scores[cat as EventCategory]++;
    }
  }
  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  return best[1] > 0 ? (best[0] as EventCategory) : 'politics';
}

function jitter(n: number, range = 0.3): number {
  return n + (Math.random() - 0.5) * range;
}

// Cherche le pays dans le titre avant de tomber sur le pays source
function resolveLocation(title: string, sourcecountry: string): {
  lat: number; lng: number; country: string; label: string;
} {
  const lower = title.toLowerCase();

  for (const name of SORTED_COUNTRY_NAMES) {
    if (lower.includes(name)) {
      const iso = COUNTRY_NAME_TO_ISO[name];
      const coords = COUNTRY_COORDS[iso];
      if (coords) return { lat: jitter(coords.lat), lng: jitter(coords.lng), country: iso, label: coords.label };
    }
  }

  // Fallback : pays de la source
  const isoCode = COUNTRY_NAME_TO_ISO[sourcecountry.toLowerCase()] ?? sourcecountry;
  const coords = COUNTRY_COORDS[isoCode];
  if (coords) return { lat: jitter(coords.lat), lng: jitter(coords.lng), country: isoCode, label: coords.label };

  // Dernier recours : centre de continent (jamais l'océan)
  const FALLBACKS = [
    { lat: 20, lng: 10 }, { lat: 50, lng: 15 }, { lat: 35, lng: 100 },
    { lat: 40, lng: -95 }, { lat: -15, lng: -55 },
  ];
  const fb = FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)];
  return { lat: jitter(fb.lat, 10), lng: jitter(fb.lng, 20), country: 'XX', label: sourcecountry };
}

function parseGDELTDate(seendate: string): string {
  const m = seendate.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
  if (!m) return new Date().toISOString();
  return `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z`;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function fetchFromGDELT(query: string, maxrecords: number): Promise<WorldEvent[]> {
  const url =
    'https://api.gdeltproject.org/api/v2/doc/doc' +
    `?query=${query}&mode=artlist&maxrecords=${maxrecords}&format=json&timespan=1d`;

  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`GDELT responded ${res.status}`);

  const json = (await res.json()) as GDELTResponse;
  return (json.articles ?? [])
    .filter((a) => a.title && a.sourcecountry)
    .map((a, i): WorldEvent => {
      const category = detectCategory(a.title);
      return {
        id: `gdelt-${i}-${a.seendate}`,
        title: a.title.slice(0, 100),
        summary: a.title.slice(0, 120),
        category,
        location: resolveLocation(a.title, a.sourcecountry),
        impact: pickRandom(IMPACT_BY_CATEGORY[category]),
        source: 'GDELT',
        url: a.url,
        publishedAt: parseGDELTDate(a.seendate),
      };
    });
}

export async function fetchGDELTEvents(): Promise<WorldEvent[]> {
  const queryEN = '%28economy+OR+conflict+OR+war+OR+sanctions+OR+election+OR+climate+OR+disaster+OR+health+OR+protest+OR+technology+OR+diplomacy%29';
  const queryFR = '%28economie+OR+conflit+OR+guerre+OR+election+OR+climat+OR+catastrophe+OR+sante+OR+technologie+OR+diplomatie+OR+crise+OR+accord+OR+sommet%29+sourcelang%3Afrench';

  const [enResult, frResult] = await Promise.allSettled([
    fetchFromGDELT(queryEN, 150),
    fetchFromGDELT(queryFR, 100),
  ]);

  const en = enResult.status === 'fulfilled' ? enResult.value : [];
  const fr = frResult.status === 'fulfilled' ? frResult.value : [];

  // Déduplique par URL
  const seen = new Set<string>();
  return [...en, ...fr].filter((e) => {
    if (!e.url || seen.has(e.url)) return false;
    seen.add(e.url);
    return true;
  });
}
