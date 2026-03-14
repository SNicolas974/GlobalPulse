import { create } from 'zustand';
import { EventCategory, MapState, WorldEvent } from '@/lib/types';

interface MapActions {
  setEvents: (events: WorldEvent[]) => void;
  selectEvent: (event: WorldEvent | null) => void;
  hoverEvent: (event: WorldEvent | null) => void;
  setActiveCategory: (cat: EventCategory | 'all') => void;
  setLoading: (loading: boolean) => void;
  setLastUpdated: (date: string) => void;
  filteredEvents: () => WorldEvent[];
}

type MapStore = MapState & MapActions;

export const useMapStore = create<MapStore>((set, get) => ({
  events: [],
  selectedEvent: null,
  hoveredEvent: null,
  activeCategory: 'all',
  isLoading: false,
  lastUpdated: null,

  setEvents: (events) => set({ events }),
  selectEvent: (event) => set({ selectedEvent: event }),
  hoverEvent: (event) => set({ hoveredEvent: event }),
  setActiveCategory: (cat) => set({ activeCategory: cat }),
  setLoading: (loading) => set({ isLoading: loading }),
  setLastUpdated: (date) => set({ lastUpdated: date }),

  filteredEvents: () => {
    const { events, activeCategory } = get();
    if (activeCategory === 'all') return events;
    return events.filter((e) => e.category === activeCategory);
  },
}));
