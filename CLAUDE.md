# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> Carte mondiale interactive en temps réel des événements à impact économique.

---

## 1. Vision du projet

**WorldPulse** est un SaaS freemium qui permet à n'importe qui de comprendre ce qui se passe dans le monde et comment ça impacte l'économie mondiale — via une carte interactive, pédagogique, et en quasi temps réel.

- **Cible** : Grand public (pas des traders professionnels)
- **Promesse** : "Comprends le monde en 30 secondes"
- **Modèle** : Freemium — Free (carte + événements) / Pro (scores, alertes, flux d'argent)

---

## 2. Stack technique

### Frontend
- **Framework** : Next.js 14 (App Router)
- **Langage** : TypeScript strict
- **Carte** : Mapbox GL JS (gratuit jusqu'à 50k vues/mois)
- **Styles** : Tailwind CSS
- **Fonts** : Lora (titres) + DM Sans (corps) via Google Fonts
- **State** : Zustand
- **Requêtes** : TanStack Query (React Query)

### Backend
- **Runtime** : Node.js avec Next.js API Routes
- **Cache** : Redis (Upstash — tier gratuit)
- **Base de données** : PostgreSQL via Supabase (tier gratuit)
- **Auth** : Supabase Auth
- **Déploiement** : Vercel

### APIs de données (toutes gratuites)
- **GDELT** : événements géopolitiques mondiaux (mise à jour toutes les 15 min)
- **World Bank API** : PIB, inflation, données pays
- **REST Countries** : données géographiques et info pays
- **Open Exchange Rates** : taux de change (1000 req/mois gratuit)
- **Alpha Vantage** : indices boursiers (25 req/jour gratuit)
- **ACLED** : données conflits armés (gratuit pour usage non commercial)
- **USGS** : séismes et catastrophes naturelles (totalement gratuit)
- **NewsAPI** : actualités — ATTENTION: délai 24h en tier gratuit, utiliser en fallback

---

## 3. Architecture clé

```
app/
├── (public)/page.tsx          # Page principale avec la carte
├── (auth)/                    # Login / Signup
├── (pro)/                     # Routes protégées Pro
└── api/
    ├── events/route.ts        # Endpoint principal événements
    ├── country/[code]/route.ts
    └── cron/                  # Jobs Vercel Cron (gdelt, markets)
components/map/                # WorldMap, EventDot, EventTooltip
components/sidebar/            # EventList, EventCard
components/country/            # CountryPanel
lib/apis/                      # Wrappers GDELT, World Bank, ACLED, Alpha Vantage
lib/cache.ts                   # Redis via Upstash
lib/db.ts                      # Supabase client
lib/types.ts                   # Types globaux (WorldEvent, Country, EventCategory)
store/useMapStore.ts            # Zustand — état de la carte
docs/                          # Référencer avec @docs/ (api-contracts, data-schema, color-system, roadmap)
```

---

## 4. Charte graphique (règles absolues)

```
--color-bg-dark:       #1C1C1A   /* fond principal sombre */
--color-bg-card:       #141412   /* cartes et sidebar */
--color-bg-surface:    #1E1E1B   /* surfaces secondaires */
--color-bg-light:      #F7F5F0   /* fond clair (mode jour) */
--color-brand-forest:  #2D6A4F   /* vert principal / CTA */
--color-brand-jade:    #52B788   /* vert accent / live */
--color-event-conflict: #E07A5F  /* rouge terre cuite */
--color-event-economy:  #F2CC8F  /* ambre sable */
--color-event-green:    #52B788  /* jade — innovation/climat */
--color-event-politics: #B5A1E0  /* violet */
--color-border:        #2A2A27
--color-text-primary:  #F7F5F0
--color-text-muted:    #6B6B67
--color-text-hint:     #9B9B97
```

**Typographie** : Lora (titres, poids 400/600) + DM Sans (UI, poids 300/400/500). Ne jamais utiliser Inter, Roboto, ou system-ui.

| Catégorie    | Dot color | Badge bg  | Badge text |
|-------------|-----------|-----------|------------|
| Conflit     | `#E07A5F` | `#3D1515` | `#E07A5F`  |
| Économie    | `#F2CC8F` | `#3D2C00` | `#F2CC8F`  |
| Innovation  | `#52B788` | `#0D2B1F` | `#52B788`  |
| Politique   | `#B5A1E0` | `#25184A` | `#B5A1E0`  |
| Climatique  | `#52B788` | `#0D2B1F` | `#52B788`  |
| Catastrophe | `#E07A5F` | `#3D1515` | `#E07A5F`  |
| Santé       | `#A9C4E0` | `#0D1F2B` | `#A9C4E0`  |
| Diplomatique| `#B5A1E0` | `#25184A` | `#B5A1E0`  |

---

## 5. Types TypeScript principaux

```typescript
// Toujours importer depuis @/lib/types — ne pas redéfinir ailleurs
type EventCategory =
  | 'conflict' | 'economy' | 'innovation'
  | 'politics' | 'climate' | 'disaster'
  | 'health'   | 'diplomatic';

interface WorldEvent {
  id: string;
  title: string;
  summary: string;          // max 2 phrases, langage simple
  category: EventCategory;
  location: { lat: number; lng: number; country: string; label: string; };
  impact?: string;          // Free tier
  impactScore?: number;     // 0-100 — Pro tier uniquement
  affectedSectors?: string[]; // Pro tier uniquement
  source: string;
  publishedAt: string;      // ISO 8601
  updatedAt: string;
}

interface Country {
  code: string;             // ISO 3166-1 alpha-2
  name: string;
  gdp?: number;
  inflation?: number;
  currency: string;
  exchangeRate?: number;    // vs USD
  riskScore?: number;       // 0-100, Pro tier
}
```

---

## 6. Stratégie de cache (critique pour les APIs gratuites)

**Règle absolue** : ne jamais appeler une API externe directement depuis le client. Toujours passer par les API Routes Next.js avec cache Redis.

```
GDELT events       → 15 min   (Vercel Cron toutes les 15 min)
World Bank data    → 24h      (données stables)
Alpha Vantage      → 30 min   (limité à 25 req/jour)
Open Exchange      → 1h
ACLED conflicts    → 6h
USGS earthquakes   → 10 min
REST Countries     → 7 jours  (quasi statique)
```

```typescript
// Pattern standard dans toutes les API routes
const cached = await redis.get(cacheKey);
if (cached) return NextResponse.json(JSON.parse(cached));
const data = await fetchFromExternalApi();
await redis.setex(cacheKey, TTL_SECONDS, JSON.stringify(data));
return NextResponse.json(data);
```

---

## 7. Règles de code

- TypeScript strict — pas de `any`, pas de `as unknown`
- Chaque composant dans son propre fichier, max 150 lignes
- Props typées avec une interface `{ComponentName}Props`
- Nommage : composants PascalCase, hooks `use`-préfixés, routes kebab-case, constantes SCREAMING_SNAKE_CASE
- Ne pas utiliser `useEffect` pour fetcher des données — utiliser React Query

**Commits** :
```
feat: description courte en français
fix: description courte en français
refactor: description courte en français
```

---

## 8. Variables d'environnement requises

```bash
NEXT_PUBLIC_MAPBOX_TOKEN=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
ALPHA_VANTAGE_API_KEY=
OPEN_EXCHANGE_RATES_APP_ID=
NEWSAPI_KEY=
ACLED_ACCESS_KEY=
# GDELT, World Bank, USGS, REST Countries = pas de clé requise
```

---

## 9. Commandes

```bash
npm run dev          # Démarrer en développement
npm run build        # Build de production
npm run lint         # ESLint
npm run type-check   # tsc --noEmit
```

---

*Ce fichier est la source de vérité du projet. En cas de doute, respecter ce qui est écrit ici.*
