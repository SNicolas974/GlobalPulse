import { EventCategory } from './types';

export const CATEGORY_CONFIG: Record<EventCategory, {
  label: string;
  dotColor: string;
  badgeBg: string;
  badgeText: string;
}> = {
  conflict:   { label: 'Conflit',      dotColor: '#E07A5F', badgeBg: '#3D1515', badgeText: '#E07A5F' },
  economy:    { label: 'Économie',     dotColor: '#F2CC8F', badgeBg: '#3D2C00', badgeText: '#F2CC8F' },
  innovation: { label: 'Innovation',   dotColor: '#52B788', badgeBg: '#0D2B1F', badgeText: '#52B788' },
  politics:   { label: 'Politique',    dotColor: '#B5A1E0', badgeBg: '#25184A', badgeText: '#B5A1E0' },
  climate:    { label: 'Climatique',   dotColor: '#52B788', badgeBg: '#0D2B1F', badgeText: '#52B788' },
  disaster:   { label: 'Catastrophe',  dotColor: '#E07A5F', badgeBg: '#3D1515', badgeText: '#E07A5F' },
  health:     { label: 'Santé',        dotColor: '#A9C4E0', badgeBg: '#0D1F2B', badgeText: '#A9C4E0' },
  diplomatic: { label: 'Diplomatique', dotColor: '#B5A1E0', badgeBg: '#25184A', badgeText: '#B5A1E0' },
};

export const CACHE_TTL = {
  GDELT_EVENTS: 900,   // 15 minutes
  COUNTRY_DATA: 86400, // 24 heures
};

export const MAPBOX_STYLE = 'mapbox://styles/mapbox/dark-v11';

export const MAP_INITIAL_VIEW = {
  center: [15, 20] as [number, number],
  zoom: 2,
  minZoom: 1.5,
  maxZoom: 10,
};

export const GDELT_CACHE_KEY = 'worldpulse:events';
