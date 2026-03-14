'use client';

import { useEffect, useRef, useCallback } from 'react';
import type mapboxgl from 'mapbox-gl';
import { CATEGORY_CONFIG, MAPBOX_STYLE, MAP_INITIAL_VIEW } from '@/lib/constants';
import { WorldEvent } from '@/lib/types';
import { useMapStore } from '@/store/useMapStore';

// Instance map exposée pour les fly-to depuis la sidebar
export let mapInstance: mapboxgl.Map | null = null;

function buildGeoJSON(events: WorldEvent[]): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: events.map((event) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [event.location.lng, event.location.lat],
      },
      properties: {
        id: event.id,
        dotColor: CATEGORY_CONFIG[event.category].dotColor,
        category: event.category,
      },
    })),
  };
}

function getTimeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `il y a ${hours}h`;
  return `il y a ${Math.floor(hours / 24)}j`;
}

export default function WorldMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const popupRef = useRef<mapboxgl.Popup | null>(null);
  const mapboxRef = useRef<typeof mapboxgl | null>(null);

  const { setEvents, selectEvent, hoverEvent, setLoading, setLastUpdated, activeCategory, selectedEvent } =
    useMapStore();

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/events');
      const data = (await res.json()) as WorldEvent[];
      setEvents(data);
      setLastUpdated(new Date().toISOString());
    } catch {
      // Garder les events existants
    } finally {
      setLoading(false);
    }
  }, [setEvents, setLoading, setLastUpdated]);

  const showPopup = useCallback(
    (map: mapboxgl.Map, event: WorldEvent, lngLat: { lng: number; lat: number }) => {
      if (popupRef.current) popupRef.current.remove();
      if (!mapboxRef.current) return;

      const config = CATEGORY_CONFIG[event.category];
      const timeAgo = getTimeAgo(event.publishedAt);
      const html = `
      <div style="padding:12px;min-width:220px;max-width:280px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
          <span style="background:${config.badgeBg};color:${config.badgeText};padding:2px 7px;border-radius:4px;font-size:10px;font-weight:500;">${config.label}</span>
          <span style="color:#6B6B67;font-size:10px;">${timeAgo}</span>
        </div>
        <p style="color:#F7F5F0;font-size:12px;font-family:'Lora',serif;font-weight:600;line-height:1.4;margin-bottom:8px;">${event.title}</p>
        <p style="color:#9B9B97;font-size:11px;margin-bottom:8px;">📍 ${event.location.label}</p>
        <div style="border-top:1px solid #2A2A27;padding-top:8px;">
          <span style="color:#52B788;font-size:11px;">${event.impact}</span>
        </div>
      </div>`;

      const popup = new mapboxRef.current.Popup({
        closeButton: false,
        closeOnClick: false,
        offset: 12,
      })
        .setLngLat([lngLat.lng, lngLat.lat])
        .setHTML(html)
        .addTo(map);

      popupRef.current = popup;
    },
    []
  );

  // Initialisation de la map
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!containerRef.current) return;
    if (mapRef.current) return;

    const initMap = async () => {
      const mb = (await import('mapbox-gl')).default;
      mapboxRef.current = mb;
      mb.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? '';

      const map = new mb.Map({
        container: containerRef.current!,
        style: MAPBOX_STYLE,
        center: MAP_INITIAL_VIEW.center,
        zoom: MAP_INITIAL_VIEW.zoom,
        minZoom: MAP_INITIAL_VIEW.minZoom,
        maxZoom: MAP_INITIAL_VIEW.maxZoom,
        attributionControl: false,
      });

      mapRef.current = map;
      mapInstance = map;

      map.on('load', () => {
        map.addSource('events-source', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });

        map.addLayer({
          id: 'events-glow',
          type: 'circle',
          source: 'events-source',
          paint: {
            'circle-radius': 16,
            'circle-color': ['get', 'dotColor'],
            'circle-opacity': 0.2,
            'circle-blur': 1,
          },
        });

        map.addLayer({
          id: 'events-dots',
          type: 'circle',
          source: 'events-source',
          paint: {
            'circle-radius': 8,
            'circle-color': ['get', 'dotColor'],
            'circle-opacity': 0.9,
            'circle-stroke-width': 1.5,
            'circle-stroke-color': 'rgba(255,255,255,0.2)',
          },
        });

        loadEvents();
      });

      map.on('mouseenter', 'events-dots', (e) => {
        map.getCanvas().style.cursor = 'pointer';
        if (!e.features?.[0]) return;
        const props = e.features[0].properties as { id: string };
        const event = useMapStore.getState().events.find((ev) => ev.id === props.id);
        if (event) {
          hoverEvent(event);
          showPopup(map, event, e.lngLat);
        }
      });

      map.on('mouseleave', 'events-dots', () => {
        map.getCanvas().style.cursor = '';
        hoverEvent(null);
        if (popupRef.current) {
          popupRef.current.remove();
          popupRef.current = null;
        }
      });

      map.on('click', 'events-dots', (e) => {
        if (!e.features?.[0]) return;
        const props = e.features[0].properties as { id: string };
        const event = useMapStore.getState().events.find((ev) => ev.id === props.id);
        if (event) {
          selectEvent(event);
          map.flyTo({ center: [event.location.lng, event.location.lat], zoom: 5, duration: 800 });
        }
      });
    };

    initMap();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        mapInstance = null;
      }
    };
  }, [hoverEvent, loadEvents, selectEvent, showPopup]);

  // Rafraîchir les points quand le filtre ou les events changent
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    const source = map.getSource('events-source') as mapboxgl.GeoJSONSource | undefined;
    if (!source) return;
    source.setData(buildGeoJSON(useMapStore.getState().filteredEvents()));
  }, [activeCategory]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    const source = map.getSource('events-source') as mapboxgl.GeoJSONSource | undefined;
    if (!source) return;
    source.setData(buildGeoJSON(useMapStore.getState().filteredEvents()));
  });

  // Refresh toutes les 5 minutes
  useEffect(() => {
    const interval = setInterval(loadEvents, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadEvents]);

  // Highlight du point sélectionné
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded() || !map.getLayer('events-dots')) return;
    map.setPaintProperty('events-dots', 'circle-radius', [
      'case',
      ['==', ['get', 'id'], selectedEvent?.id ?? ''],
      11,
      8,
    ]);
  }, [selectedEvent]);

  return <div ref={containerRef} style={{ flex: 1, height: '100%', position: 'relative' }} />;
}
