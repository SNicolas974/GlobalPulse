import { EventCategory, WorldEvent } from '@/lib/types';

interface GDELTArticle {
  url: string;
  title: string;
  seendate: string;
  socialimage?: string;
  domain: string;
  language: string;
  sourcecountry: string;
}

interface GDELTResponse {
  articles: GDELTArticle[];
}

const CATEGORY_KEYWORDS: Record<EventCategory, string[]> = {
  conflict:   ['war', 'attack', 'military', 'bomb', 'troops', 'missile', 'conflict', 'fighting', 'killed', 'ceasefire', 'airstrike', 'offensive'],
  economy:    ['economy', 'GDP', 'inflation', 'market', 'trade', 'tariff', 'recession', 'bank', 'rate', 'dollar', 'oil', 'gas', 'prices', 'stocks', 'fed'],
  innovation: ['AI', 'technology', 'startup', 'innovation', 'tech', 'digital', 'crypto', 'space', 'robot', 'silicon'],
  politics:   ['election', 'president', 'government', 'parliament', 'vote', 'minister', 'political', 'party', 'congress', 'senate', 'law'],
  climate:    ['climate', 'flood', 'drought', 'wildfire', 'hurricane', 'temperature', 'emissions', 'renewable', 'carbon', 'storm'],
  disaster:   ['earthquake', 'tsunami', 'volcano', 'cyclone', 'explosion', 'accident', 'disaster', 'fire', 'crash'],
  health:     ['pandemic', 'virus', 'vaccine', 'hospital', 'disease', 'outbreak', 'health', 'WHO', 'epidemic'],
  diplomatic: ['sanction', 'diplomat', 'treaty', 'agreement', 'summit', 'UN', 'NATO', 'alliance', 'talks', 'bilateral'],
};

// Coordonnées des capitales pour les 60 pays les plus présents dans les news
const COUNTRY_COORDS: Record<string, { lat: number; lng: number; label: string }> = {
  US: { lat: 38.9, lng: -77.0, label: 'Washington · États-Unis' },
  CN: { lat: 39.9, lng: 116.4, label: 'Pékin · Chine' },
  RU: { lat: 55.7, lng: 37.6, label: 'Moscou · Russie' },
  GB: { lat: 51.5, lng: -0.1, label: 'Londres · Royaume-Uni' },
  FR: { lat: 48.9, lng: 2.3, label: 'Paris · France' },
  DE: { lat: 52.5, lng: 13.4, label: 'Berlin · Allemagne' },
  IN: { lat: 28.6, lng: 77.2, label: 'New Delhi · Inde' },
  BR: { lat: -15.8, lng: -47.9, label: 'Brasília · Brésil' },
  JP: { lat: 35.7, lng: 139.7, label: 'Tokyo · Japon' },
  KR: { lat: 37.6, lng: 127.0, label: 'Séoul · Corée du Sud' },
  AU: { lat: -35.3, lng: 149.1, label: 'Canberra · Australie' },
  CA: { lat: 45.4, lng: -75.7, label: 'Ottawa · Canada' },
  MX: { lat: 19.4, lng: -99.1, label: 'Mexico · Mexique' },
  ZA: { lat: -25.7, lng: 28.2, label: 'Pretoria · Afrique du Sud' },
  NG: { lat: 9.1, lng: 7.2, label: 'Abuja · Nigéria' },
  EG: { lat: 30.0, lng: 31.2, label: 'Le Caire · Égypte' },
  SA: { lat: 24.7, lng: 46.7, label: 'Riyad · Arabie Saoudite' },
  IR: { lat: 35.7, lng: 51.4, label: 'Téhéran · Iran' },
  IQ: { lat: 33.3, lng: 44.4, label: 'Bagdad · Irak' },
  IL: { lat: 31.8, lng: 35.2, label: 'Jérusalem · Israël' },
  UA: { lat: 50.4, lng: 30.5, label: 'Kyiv · Ukraine' },
  PL: { lat: 52.2, lng: 21.0, label: 'Varsovie · Pologne' },
  TR: { lat: 39.9, lng: 32.9, label: 'Ankara · Turquie' },
  PK: { lat: 33.7, lng: 73.1, label: 'Islamabad · Pakistan' },
  AF: { lat: 34.5, lng: 69.2, label: 'Kaboul · Afghanistan' },
  SY: { lat: 33.5, lng: 36.3, label: 'Damas · Syrie' },
  LY: { lat: 32.9, lng: 13.2, label: 'Tripoli · Libye' },
  ET: { lat: 9.0, lng: 38.7, label: 'Addis-Abeba · Éthiopie' },
  SD: { lat: 15.6, lng: 32.5, label: 'Khartoum · Soudan' },
  VE: { lat: 10.5, lng: -66.9, label: 'Caracas · Venezuela' },
  CO: { lat: 4.7, lng: -74.1, label: 'Bogotá · Colombie' },
  AR: { lat: -34.6, lng: -58.4, label: 'Buenos Aires · Argentine' },
  CL: { lat: -33.5, lng: -70.7, label: 'Santiago · Chili' },
  ES: { lat: 40.4, lng: -3.7, label: 'Madrid · Espagne' },
  IT: { lat: 41.9, lng: 12.5, label: 'Rome · Italie' },
  NL: { lat: 52.4, lng: 4.9, label: 'Amsterdam · Pays-Bas' },
  SE: { lat: 59.3, lng: 18.1, label: 'Stockholm · Suède' },
  NO: { lat: 59.9, lng: 10.7, label: 'Oslo · Norvège' },
  CH: { lat: 46.9, lng: 7.4, label: 'Berne · Suisse' },
  ID: { lat: -6.2, lng: 106.8, label: 'Jakarta · Indonésie' },
  MY: { lat: 3.1, lng: 101.7, label: 'Kuala Lumpur · Malaisie' },
  TH: { lat: 13.8, lng: 100.5, label: 'Bangkok · Thaïlande' },
  VN: { lat: 21.0, lng: 105.8, label: 'Hanoï · Vietnam' },
  PH: { lat: 14.6, lng: 121.0, label: 'Manille · Philippines' },
  BD: { lat: 23.7, lng: 90.4, label: 'Dacca · Bangladesh' },
  MM: { lat: 19.7, lng: 96.2, label: 'Naypyidaw · Myanmar' },
  KP: { lat: 39.0, lng: 125.8, label: 'Pyongyang · Corée du Nord' },
  TW: { lat: 25.0, lng: 121.5, label: 'Taipei · Taïwan' },
  GH: { lat: 5.6, lng: -0.2, label: 'Accra · Ghana' },
  KE: { lat: -1.3, lng: 36.8, label: 'Nairobi · Kenya' },
  MA: { lat: 34.0, lng: -6.8, label: 'Rabat · Maroc' },
  DZ: { lat: 36.7, lng: 3.1, label: 'Alger · Algérie' },
  AO: { lat: -8.8, lng: 13.2, label: 'Luanda · Angola' },
  CD: { lat: -4.3, lng: 15.3, label: 'Kinshasa · RD Congo' },
  SO: { lat: 2.0, lng: 45.3, label: 'Mogadiscio · Somalie' },
  YE: { lat: 15.4, lng: 44.2, label: 'Sanaa · Yémen' },
  LB: { lat: 33.9, lng: 35.5, label: 'Beyrouth · Liban' },
  PS: { lat: 31.9, lng: 35.2, label: 'Gaza · Palestine' },
  GR: { lat: 38.0, lng: 23.7, label: 'Athènes · Grèce' },
  RO: { lat: 44.4, lng: 26.1, label: 'Bucarest · Roumanie' },
  HU: { lat: 47.5, lng: 19.0, label: 'Budapest · Hongrie' },
  BE: { lat: 50.8, lng: 4.4, label: 'Bruxelles · Belgique' },
};

// Mapping des codes pays GDELT (souvent le nom complet ou code non-standard) vers ISO alpha-2
const GDELT_COUNTRY_MAP: Record<string, string> = {
  'United States': 'US', 'China': 'CN', 'Russia': 'RU', 'United Kingdom': 'GB',
  'France': 'FR', 'Germany': 'DE', 'India': 'IN', 'Brazil': 'BR', 'Japan': 'JP',
  'South Korea': 'KR', 'Australia': 'AU', 'Canada': 'CA', 'Mexico': 'MX',
  'South Africa': 'ZA', 'Nigeria': 'NG', 'Egypt': 'EG', 'Saudi Arabia': 'SA',
  'Iran': 'IR', 'Iraq': 'IQ', 'Israel': 'IL', 'Ukraine': 'UA', 'Poland': 'PL',
  'Turkey': 'TR', 'Pakistan': 'PK', 'Afghanistan': 'AF', 'Syria': 'SY',
  'Libya': 'LY', 'Ethiopia': 'ET', 'Sudan': 'SD', 'Venezuela': 'VE',
  'Colombia': 'CO', 'Argentina': 'AR', 'Chile': 'CL', 'Spain': 'ES',
  'Italy': 'IT', 'Netherlands': 'NL', 'Sweden': 'SE', 'Norway': 'NO',
  'Switzerland': 'CH', 'Indonesia': 'ID', 'Malaysia': 'MY', 'Thailand': 'TH',
  'Vietnam': 'VN', 'Philippines': 'PH', 'Bangladesh': 'BD', 'Myanmar': 'MM',
  'North Korea': 'KP', 'Taiwan': 'TW', 'Ghana': 'GH', 'Kenya': 'KE',
  'Morocco': 'MA', 'Algeria': 'DZ', 'Angola': 'AO', 'Lebanon': 'LB',
  'Palestine': 'PS', 'Yemen': 'YE', 'Greece': 'GR', 'Romania': 'RO',
  'Hungary': 'HU', 'Belgium': 'BE',
};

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
      if (lower.includes(kw.toLowerCase())) {
        scores[cat as EventCategory]++;
      }
    }
  }
  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  return best[1] > 0 ? (best[0] as EventCategory) : 'politics';
}

function resolveLocation(sourcecountry: string): {
  lat: number; lng: number; country: string; label: string;
} {
  const isoCode = GDELT_COUNTRY_MAP[sourcecountry] ?? sourcecountry;
  const coords = COUNTRY_COORDS[isoCode];
  if (coords) {
    return {
      lat: coords.lat + (Math.random() - 0.5) * 2,
      lng: coords.lng + (Math.random() - 0.5) * 2,
      country: isoCode,
      label: coords.label,
    };
  }
  // Fallback : position aléatoire sur le globe habité
  return {
    lat: (Math.random() - 0.5) * 120,
    lng: (Math.random() - 0.5) * 340,
    country: sourcecountry.slice(0, 2).toUpperCase(),
    label: sourcecountry,
  };
}

function parseGDELTDate(seendate: string): string {
  // Format GDELT: "20240315T120000Z"
  const match = seendate.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
  if (!match) return new Date().toISOString();
  const [, y, mo, d, h, mi, s] = match;
  return `${y}-${mo}-${d}T${h}:${mi}:${s}Z`;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function fetchGDELTEvents(): Promise<WorldEvent[]> {
  const url =
    'https://api.gdeltproject.org/api/v2/doc/doc' +
    '?query=economy+OR+conflict+OR+war+OR+sanctions+OR+election+OR+climate+OR+disaster+OR+health' +
    '&mode=artlist&maxrecords=50&format=json&timespan=6h';

  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`GDELT responded ${res.status}`);

  const json = (await res.json()) as GDELTResponse;
  const articles = json.articles ?? [];

  return articles
    .filter((a) => a.title && a.sourcecountry)
    .map((a, i): WorldEvent => {
      const category = detectCategory(a.title);
      const location = resolveLocation(a.sourcecountry);
      return {
        id: `gdelt-${i}-${a.seendate}`,
        title: a.title.slice(0, 100),
        summary: a.title.slice(0, 120),
        category,
        location,
        impact: pickRandom(IMPACT_BY_CATEGORY[category]),
        source: 'GDELT',
        url: a.url,
        publishedAt: parseGDELTDate(a.seendate),
      };
    });
}
