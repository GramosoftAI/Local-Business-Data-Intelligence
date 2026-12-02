# Local Business Intelligence (Standalone)

An independent, production-ready React + TypeScript + Vite project focused exclusively on real-time Google Maps & Local Business Intelligence, competitor benchmarking, interactive map tracking, structured exports, and Recharts-powered market analytics.

---

## Key Features

- **Real-Time Google Maps Extraction**: Powered by Google Places Search API (`POST /google_maps_search`) with proxy geo targeting across 250+ countries.
- **Location Autocomplete & Country Proxy Selector**: Fast location/city suggestions (`GooglePlacesLocationInput`) paired with ISO country proxy selection (`CountrySelectDropdown`).
- **Four Interactive Analysis Views**:
  - **Page View**: Interactive Google Maps embed tracker, place inspector with `place_id` / `data_cid` / `data_id` / `provider_id`, formatted details, and raw node JSON.
  - **Data Table**: Structured tabular matrix with ratings, reviews, categories, hours, and GPS coordinates.
  - **Raw JSON**: Full inspectable and copyable API response payload.
  - **Market Intelligence**: Recharts analytics dashboard (`GooglePlacesAnalytics`) covering competitor performance, benchmarking, market overview, review strength vs. rating scatter plots, and market leaders.
- **Dynamic Filtering & Exports**: Filter results live by text, category, minimum rating, and opening hours; export filtered datasets to CSV or JSON.
- **Self-Contained Architecture**: Operates independently without extraneous dashboard, auth, or unrelated extractor modules.

---

## Project Structure

```text
GcrawlAI-Local-Business-Intelligence/
├── index.html                           # App entry HTML template
├── package.json                         # Dependencies & scripts
├── tsconfig.json                        # TypeScript configuration
├── vite.config.ts                       # Vite bundler configuration
├── src/
│   ├── main.tsx                         # React 19 application entry point
│   ├── App.tsx                          # Client-side router & toast notifications
│   ├── index.css                        # Tailwind CSS imports & theme variables
│   ├── vite-env.d.ts                    # Vite client types
│   ├── components/
│   │   ├── common/
│   │   │   ├── CountrySelectDropdown.tsx
│   │   │   ├── GooglePlacesLocationInput.tsx
│   │   │   └── SEO.tsx                  # Dynamic SEO tags & JSON-LD metadata
│   │   ├── layout/
│   │   │   ├── Navbar.tsx               # Dedicated header navigation
│   │   │   └── Footer.tsx               # Footer
│   │   └── ErrorBoundary.tsx            # Graceful crash handling boundary
│   ├── page/
│   │   ├── GooglePlacesIntelligence.tsx # Core Local Business Intelligence page
│   │   ├── GooglePlacesIntelligence.css # Component styling
│   │   ├── GooglePlacesAnalytics.tsx    # Recharts analytics & benchmarking
│   │   └── GooglePlacesSelect.tsx       # Custom select dropdown
│   ├── services/
│   │   ├── apiConfig.ts                 # Base API config & endpoint resolution
│   │   ├── apiKey.ts                    # Dedicated API key storage & header manager
│   │   └── placesApi.ts                 # Typed client for Google Maps search endpoint
│   └── utils/
│       └── geo.ts                       # User IP country detection
```

---

## Quickstart

### 1. Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm** (or `pnpm` / `yarn`)

### 2. Installation
```bash
npm install
```

### 3. Run Development Server
```bash
npm run dev
```

The application will be accessible at `http://localhost:5175/` (or next available port).

### 4. Build for Production
```bash
npm run build
```

### 5. Preview Production Build
```bash
npm run preview
```

---

## Configuration & API Key Authentication

By default, the application connects to `https://gcrawlai.com/gc/api/v1/google_maps_search` (configurable via `VITE_API_BASE_URL`).

### API Key (`X-API-Key`)
Set your API key either in `src/services/apiKey.ts`:
```typescript
export const API_KEY: string = "YOUR_API_KEY";
```
or via `.env`:
```env
VITE_API_BASE_URL=https://gcrawlai.com/gc/api/v1
VITE_API_KEY=YOUR_API_KEY
```
