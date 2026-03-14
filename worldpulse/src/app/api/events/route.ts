import { NextResponse } from 'next/server';
import { getCached, setCached } from '@/lib/cache';
import { fetchGDELTEvents } from '@/lib/apis/gdelt';
import { WorldEvent } from '@/lib/types';
import { CACHE_TTL, GDELT_CACHE_KEY } from '@/lib/constants';

const FALLBACK_EVENTS: WorldEvent[] = [
  {
    id: 'fallback-1',
    title: 'Tensions persistantes en mer Rouge affectent le commerce mondial',
    summary: 'Les perturbations du trafic maritime en mer Rouge continuent d\'impacter les chaînes d\'approvisionnement mondiales.',
    category: 'conflict',
    location: { lat: 15.0, lng: 42.5, country: 'YE', label: 'Mer Rouge · Yémen' },
    impact: 'Cours du pétrole +2.3%',
    source: 'GDELT',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'fallback-2',
    title: 'La Fed maintient ses taux directeurs face à l\'inflation persistante',
    summary: 'La Réserve fédérale américaine a décidé de maintenir ses taux face à une inflation encore élevée.',
    category: 'economy',
    location: { lat: 38.9, lng: -77.0, country: 'US', label: 'Washington · États-Unis' },
    impact: 'Marchés en baisse -1.2%',
    source: 'GDELT',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'fallback-3',
    title: 'Élections générales en Inde : l\'opposition progresse dans les sondages',
    summary: 'Les derniers sondages avant les élections indiennes montrent une progression de l\'opposition.',
    category: 'politics',
    location: { lat: 28.6, lng: 77.2, country: 'IN', label: 'New Delhi · Inde' },
    impact: 'Roupie en légère baisse',
    source: 'GDELT',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'fallback-4',
    title: 'Sécheresse record en Europe du Sud : alerte niveau rouge',
    summary: 'La péninsule ibérique et l\'Italie du sud subissent une sécheresse historique selon Copernicus.',
    category: 'climate',
    location: { lat: 40.4, lng: -3.7, country: 'ES', label: 'Madrid · Espagne' },
    impact: 'Production agricole -8%',
    source: 'GDELT',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'fallback-5',
    title: 'OpenAI dévoile son nouveau modèle, valorisation record',
    summary: 'OpenAI annonce une nouvelle version de son modèle phare avec des capacités multimodales avancées.',
    category: 'innovation',
    location: { lat: 37.8, lng: -122.4, country: 'US', label: 'San Francisco · États-Unis' },
    impact: 'Secteur tech +4.1%',
    source: 'GDELT',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'fallback-6',
    title: 'Sommet ONU : accord historique sur la réduction des émissions',
    summary: 'Les Nations Unies annoncent un accord entre 120 pays pour accélérer la réduction des émissions de CO2.',
    category: 'diplomatic',
    location: { lat: 40.7, lng: -74.0, country: 'US', label: 'New York · États-Unis' },
    impact: 'Énergies renouvelables +6%',
    source: 'GDELT',
    publishedAt: new Date().toISOString(),
  },
];

export async function GET() {
  // 1. Chercher en cache
  const cached = await getCached<WorldEvent[]>(GDELT_CACHE_KEY);
  if (cached && Array.isArray(cached) && cached.length > 0) {
    return NextResponse.json(cached, {
      headers: { 'X-Cache': 'HIT' },
    });
  }

  // 2. Fetcher GDELT
  try {
    const events = await fetchGDELTEvents();
    if (events.length > 0) {
      await setCached(GDELT_CACHE_KEY, events, CACHE_TTL.GDELT_EVENTS);
      return NextResponse.json(events, {
        headers: { 'X-Cache': 'MISS' },
      });
    }
  } catch {
    // GDELT down — utiliser les données de fallback
  }

  // 3. Fallback
  return NextResponse.json(FALLBACK_EVENTS, {
    headers: { 'X-Cache': 'FALLBACK' },
  });
}
