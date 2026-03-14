export type EventCategory =
  | 'conflict'
  | 'economy'
  | 'innovation'
  | 'politics'
  | 'climate'
  | 'disaster'
  | 'health'
  | 'diplomatic';

export interface WorldEvent {
  id: string;
  title: string;
  summary: string;
  category: EventCategory;
  location: {
    lat: number;
    lng: number;
    country: string;      // code ISO alpha-2, ex: "FR"
    label: string;        // ex: "Paris · France"
  };
  impact: string;         // phrase courte, ex: "Prix du pétrole +2.3%"
  source: string;         // nom source, ex: "GDELT"
  url?: string;           // lien article original si disponible
  publishedAt: string;    // ISO 8601
}

export interface MapState {
  events: WorldEvent[];
  selectedEvent: WorldEvent | null;
  hoveredEvent: WorldEvent | null;
  activeCategory: EventCategory | 'all';
  isLoading: boolean;
  lastUpdated: string | null;
}
