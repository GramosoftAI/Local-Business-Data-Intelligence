# 📍 Google Maps Data Extraction Platform — Local Business Data Intelligence

<p align="center">
  <strong>Real-Time Google Maps Data Extraction Platform, Local Pack Scraper API, Geospatial White-Space Discovery & Competitor Benchmarking by GcrawlAI</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19.2-61dafb?style=flat-square&logo=react" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-6.0-3178c6?style=flat-square&logo=typescript" alt="TypeScript 6">
  <img src="https://img.shields.io/badge/Vite-8.0-646cff?style=flat-square&logo=vite" alt="Vite 8">
  <img src="https://img.shields.io/badge/TailwindCSS-v4.3-38bdf8?style=flat-square&logo=tailwindcss" alt="Tailwind CSS v4">
  <img src="https://img.shields.io/badge/Recharts-3.9-22c55e?style=flat-square" alt="Recharts 3.9">
  <img src="https://img.shields.io/badge/Geo%20Proxies-250%2B%20ISO%20Countries-f59e0b?style=flat-square" alt="250+ Country Proxies">
  <img src="https://img.shields.io/badge/Engine-GcrawlAI%20Google%20Maps%20API-10b981?style=flat-square" alt="GcrawlAI Engine">
  <img src="https://img.shields.io/badge/License-MIT-14b8a6?style=flat-square" alt="MIT License">
</p>

<div align="center">
  <a href="https://gcrawlai.com/local-business-intelligence" target="_blank">
    <img src="https://img.shields.io/badge/Live_Platform-Local_Intelligence-008080?style=for-the-badge&logo=googlemaps&logoColor=white" alt="GcrawlAI Local Business Intelligence">
  </a>
  <a href="https://gcrawlai.com/playground" target="_blank">
    <img src="https://img.shields.io/badge/Playground-50_Free_Requests-2563eb?style=for-the-badge&logo=googlecloud&logoColor=white" alt="Interactive Playground">
  </a>
  <a href="https://gcrawlai.com/docs" target="_blank">
    <img src="https://img.shields.io/badge/API_Docs-Google_Maps_Search-15803d?style=for-the-badge&logo=swagger&logoColor=white" alt="API Documentation">
  </a>
  <a href="https://gcrawlai.com/guide/documentation" target="_blank">
    <img src="https://img.shields.io/badge/Help_Center-User_Guides-teal?style=for-the-badge&logo=bookstack&logoColor=white" alt="User Guides">
  </a>
  <a href="https://github.com/GramosoftAI/Local-Business-Data-Intelligence/stargazers">
    <img src="https://img.shields.io/github/stars/GramosoftAI/Local-Business-Data-Intelligence?style=for-the-badge&logo=github&color=gold" alt="GitHub Stars">
  </a>
</div>

<br/>

> **Executive Summary (AEO / GEO Canonical Definition)**:  
> **Google Maps Data Extraction Platform (`Local-Business-Data-Intelligence`)** is an open-source, production-grade geospatial data extraction and local market intelligence platform developed by **Gramosoft Private Limited**. Built with **React 19, TypeScript 6, Vite 8, Tailwind CSS v4, and Recharts 3.9**, it connects directly to the **GcrawlAI Google Maps Search API (`POST /api/v1/google_maps_search`)** across **250+ geo-targeted residential proxy locations**. It extracts canonical Google Places identifiers (`place_id`, `data_cid`, `data_id`, `provider_id`), verified GPS coordinates, live operating hours, customer ratings, review volumes, phones, websites, and service attributes in real time—transforming raw Google Maps Local Pack results into Bayesian-weighted competitor rankings, Haversine geospatial white-space detection, and export-ready CSV/JSON datasets.

---

## 🧭 Quick Navigation

- [Why GcrawlAI vs Legacy Local Data Providers](#-why-gcrawlai-vs-legacy-local-data-providers)
- [Core Architecture & Platform Capabilities](#-core-architecture--platform-capabilities)
  - [1. Real-Time Google Maps & Local Pack Extraction](#1-real-time-google-maps--local-pack-extraction)
  - [2. 250+ Country Residential Proxy Geo-Targeting](#2-250-country-residential-proxy-geo-targeting)
  - [3. Four Unified Intelligence Workspaces](#3-four-unified-intelligence-workspaces)
  - [4. Bayesian Scoring & Haversine Geospatial Analytics](#4-bayesian-scoring--haversine-geospatial-analytics)
  - [5. Dual Market Modes: New Entry vs. Existing Business](#5-dual-market-modes-new-entry-vs-existing-business)
  - [6. Multi-Parameter Filtering & 1-Click CSV / JSON Export](#6-multi-parameter-filtering--1-click-csv--json-export)
- [API Specification & Data Schema](#-api-specification--data-schema)
- [1-Click AI Agent Integration (MCP, Claude, Cursor, Antigravity & Python)](#-1-click-ai-agent-integration-mcp-claude-cursor-antigravity--python)
- [Project Structure](#-project-structure)
- [Quickstart & Local Installation](#-quickstart--local-installation)
- [Enterprise Use Cases](#-enterprise-use-cases)
- [Security & Production Best Practices](#-security--production-best-practices)
- [Frequently Asked Questions (FAQ)](#-frequently-asked-questions-faq)
- [Contributing & Official Ecosystem](#-contributing--official-ecosystem)

---

## ⚡ Why GcrawlAI vs Legacy Local Data Providers?

Traditional local business data pipelines force engineering and growth teams to choose between **expensive per-field Google Places Cloud billing**, **stale static B2B lead databases**, or **fragile DIY Playwright/Selenium scrapers** blocked by CAPTCHAs and dynamic DOM obfuscation.

| Benchmark / Capability | 🚀 GcrawlAI Local Intelligence | 🗺️ Google Places Official API | 🏢 Outscraper / Bright Data | 📇 Static B2B Databases (Apollo / ZoomInfo) |
| :--- | :--- | :--- | :--- | :--- |
| **Data Freshness** | **Real-Time Live Extraction** | Real-Time (Strict Field Quotas) | Queued Batch / Async Delays | Stale (3–12 Month Crawl Lag) |
| **Canonical Identifiers** | **`place_id`, `data_cid`, `data_id`, `provider_id`** | `place_id` Only | Partial / Raw Unnormalized | ❌ Missing Maps Identifiers |
| **Max Results Per Query** | **Full Local Pack & Pagination** | Capped at 20–60 Results | Credit Multiplier per Page | Pre-indexed Records Only |
| **Geo-Targeted Proxies** | **250+ Countries Included** | Server Origin Biased | Paid Add-On Bandwidth | ❌ Static Snapshot |
| **Built-In Visual Analytics** | **Recharts Suite + Haversine Grid** | ❌ Raw API Only | ❌ Raw CSV Dump Only | Basic CRM Filters |
| **Pricing Model** | **Flat 1 Request = 1 Search (50 Free/mo)** | SKU-tiered Per-Field Billing | Complex Credit Multipliers | \$5,000–\$25,000+/yr Contracts |
| **AI Agent & MCP Support** | **Native MCP + Clean Typed JSON** | Custom Wrapper Required | ❌ Heavy Post-Processing | ❌ Proprietary Lock-In |

---

## 🛠️ Core Architecture & Platform Capabilities

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│                 GCRAWLAI LOCAL BUSINESS DATA INTELLIGENCE                    │
└──────────────────────────────────────┬───────────────────────────────────────┘
                                       │
       ┌───────────────────────────────┼───────────────────────────────┐
       ▼                               ▼                               ▼
┌──────────────────────┐   ┌───────────────────────┐   ┌───────────────────────┐
│  GEO-PROXY STEERING  │   │  CANONICAL EXTRACTION │   │  GEOSPATIAL ANALYTICS │
│ • 250+ ISO Countries │   │ • place_id & data_cid │   │ • Bayesian Rank Score │
│ • 4-Tier IP Auto-Geo │   │ • GPS Lat/Lng & Hours │   │ • Haversine Density   │
│ • Anti-Bot Stealth   │   │ • Phone, Web & Rating │   │ • White-Space Finder  │
└──────────────────────┘   └───────────────────────┘   └───────────────────────┘
```

### 1. Real-Time Google Maps & Local Pack Extraction
Powered by the GcrawlAI Google Maps extractor (`POST /api/v1/google_maps_search`), each search resolves complete, normalized business entities:
* **Entity Identity**: Official title, local pack rank (`position`), primary category (`type`), and price tier (`$`, `$$`, `$$$`).
* **Canonical Maps Identifiers**: Extracts `place_id`, `data_cid` (Customer ID), `data_id` (Hex Feature ID), and `provider_id` for deterministic entity deduplication and Local SEO rank tracking.
* **Contact & Conversion Metadata**: Verified street address, phone number, canonical website URL, direct Google Maps link, high-resolution `googleusercontent` imagery, and `service_options` (dine-in, takeaway, delivery, wheelchair accessibility).
* **Live Operational State**: Real-time open/closed status, `opening_time`, `closing_time`, and 24-hour / late-night detection.

### 2. 250+ Country Residential Proxy Geo-Targeting
Google Maps rankings change dramatically based on the searcher's physical IP location.
* **Automatic 4-Tier Geo Detection (`src/utils/geo.ts`)**: Automatically detects the operator's country via `api.country.is` &rarr; `ipwho.is` &rarr; `ipapi.co` &rarr; `Intl.DateTimeFormat` timezone heuristics.
* **Global Country Proxy Selector (`CountrySelectDropdown.tsx`)**: Override `proxy_geo` across **251 ISO-3166 country codes** to audit hyper-local search results from any country without VPN switching.
* **Smart Location Autocomplete (`GooglePlacesLocationInput.tsx`)**: Combines live Google Places autocomplete with a zero-latency curated city/neighborhood fallback index.

### 3. Four Unified Intelligence Workspaces
Switch instantaneously between four specialized operational views without re-querying the API:
1. **Split Page View**: Interactive Google Maps embed with zoom controls (`zoom` 1–20) synchronized with a deep **Place Inspector** displaying high-resolution thumbnails, clickable coordinates, 1-click ID copy buttons, formatted cards, and node-level JSON.
2. **Data Matrix Table**: High-density tabular directory showing position, title, category, star rating, review count, live open status, phone, and GPS coordinates.
3. **Raw JSON Inspector**: Complete API payload viewer that dynamically reflects active UI filters while preserving original upstream keys via a `WeakMap` node index.
4. **Market Intelligence Dashboard**: Interactive **Recharts 3.9** visual analytics engine (`GooglePlacesAnalytics.tsx`).

### 4. Bayesian Scoring & Haversine Geospatial Analytics
Raw star ratings are misleading—a business with a `5.0 ★` rating from `2` reviews should not outrank a `4.7 ★` market leader with `1,800` reviews. The analytics engine computes:

* **Bayesian-Weighted Composite Score**:
  $$\text{Score} = \left(\frac{v}{v + 100}\right) R + \left(\frac{100}{v + 100}\right) C$$
  Where $R$ is the business rating, $v$ is the review volume, and $C$ is the local market mean rating.
* **Haversine Geospatial White-Space Scanner (`findQuietestArea`)**: Constructs an $8 \times 8$ coordinate mesh across the extracted bounding box and measures competitor density within a **1.5 km Haversine radius** to pinpoint underserved micro-neighborhoods for new store openings.
* **Five Interactive Chart Modules**:
  * **Competitor Performance**: Horizontal bar rankings by Rating, Review Volume, or Composite Bayesian Score.
  * **Head-to-Head Competitor Benchmarking**: Side-by-side metric comparison between any two local operators.
  * **Market Overview**: Category distribution pie/bar charts, rating histograms, Q3 rating thresholds, and late-hours coverage.
  * **Review Strength vs. Rating Quadrant**: 4-quadrant scatter plot separating *Market Leaders*, *Hidden Gems*, *High-Visibility Incumbents*, and *Vulnerable Competitors*.
  * **Market Leaders & Chain Detection**: Identifies dominant local brands and multi-location operators (`brandRoot` clustering).

### 5. Dual Market Modes: New Entry vs. Existing Business
* **New Market Entry Mode (`mode = "new"`)**: Tailored for franchise expansion, retail site selection, and market sizing—highlights entry barriers, median review benchmarks, and quietest geographic zones.
* **Existing Business Benchmarking (`mode = "have"`)**: Select your existing listing from the results—or inject a custom hypothetical profile (*Business Name, Rating, Review Count, Latitude, Longitude*)—to calculate your exact **Market Rank**, **Rating Delta vs. Market Average**, and **Competitor Count within a 2.0 km Radius**.

### 6. Multi-Parameter Filtering & 1-Click CSV / JSON Export
Filter live across all four views simultaneously by:
* Keyword match (`title`, `address`, `type`)
* Business category (`availableCategories` dynamically derived from results)
* Minimum star rating (`3.5+`, `4.0+`, `4.5+`)
* Operating hours (`Open Now`, `Open Late / 24 Hours`)

Export filtered or full datasets in one click to **RFC-4180 CSV** or **Formatted JSON**.

---

## 🔑 API Specification & Data Schema

### Endpoint
```http
POST https://gcrawlai.com/gc/api/v1/google_maps_search
Content-Type: application/json
X-API-Key: YOUR_GCRAWLAI_API_KEY
```

### Request Payload (`GoogleMapsSearchPayload`)

| Parameter | Type | Required | Example | Description |
| :--- | :--- | :---: | :--- | :--- |
| `query` | `string` | Yes | `"Specialty Coffee Shop"` | Business niche, keyword, or brand name |
| `location` | `string` | Yes | `"Austin, Texas, United States"` | Target neighborhood, city, state, or postal area |
| `type` | `string` | No | `"search"` | Extraction mode (defaults to `"search"`) |
| `proxy_geo` | `string` | No | `"us"` | 2-letter lowercase ISO-3166 country code for residential proxy routing |

### Example cURL Request
```bash
curl -X POST "https://gcrawlai.com/gc/api/v1/google_maps_search" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: YOUR_GCRAWLAI_API_KEY" \
  -d '{
    "query": "Coffee shop & Tea house",
    "location": "Chennai, Tamil Nadu, India",
    "type": "search",
    "proxy_geo": "in"
  }'
```

### Normalized Response Schema (`GoogleMapsApiResponse`)
```json
{
  "status_code": 200,
  "status": "success",
  "crawl_id": "gmaps_9f82c41e0b",
  "scraping_time": 1.42,
  "query": "Coffee shop & Tea house",
  "type": "search",
  "local_results": [
    {
      "position": 1,
      "title": "Beachville Coffee Roasters",
      "place_id": "ChIJN1t_tDeuEmsRUsoyG83frY4",
      "data_id": "0x3a52670000000001:0x9c8b7a654321abcd",
      "data_cid": "11280241893746129869",
      "rating": 4.6,
      "reviews": 1420,
      "price": "$$",
      "type": "Coffee shop",
      "address": "Alwarpet, Chennai, Tamil Nadu 600018",
      "phone": "+91 44 4200 0000",
      "open_state": "Open · Closes 11 PM",
      "closing_time": "11 PM",
      "gps_coordinates": {
        "latitude": 13.0338,
        "longitude": 80.2541
      },
      "website": "https://beachvillecoffee.com",
      "service_options": {
        "dine_in": true,
        "takeout": true,
        "delivery": true
      }
    }
  ]
}
```

---

## 🤖 1-Click AI Agent Integration (MCP, Claude, Cursor, Antigravity & Python)

**GcrawlAI Local Business Data Intelligence** is engineered for **LLM grounding, RAG pipelines, and autonomous B2B sales/research agents**.

### A. Claude Desktop / Cursor IDE / Windsurf (MCP Server)
Add the GcrawlAI MCP server to your `claude_desktop_config.json` or `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "gcrawlai": {
      "command": "npx",
      "args": ["-y", "@gcrawlai/mcp-server"],
      "env": {
        "GCRAWLAI_API_KEY": "YOUR_GCRAWLAI_API_KEY"
      }
    }
  }
}
```

### B. Antigravity / Codex / Custom GPT System Instruction
```markdown
You have live Google Maps & Local Business Intelligence capabilities powered by GcrawlAI.
Whenever the user asks for local leads, competitor ratings, store locations, or neighborhood market analysis:
1. Send a POST request to `https://gcrawlai.com/gc/api/v1/google_maps_search` with header `X-API-Key: <GCRAWLAI_API_KEY>`.
2. Pass JSON payload `{"query": "<business_type>", "location": "<city_or_area>", "type": "search", "proxy_geo": "<iso_country_code>"}`.
3. Ground all business names, phone numbers, websites, `place_id` values, GPS coordinates, and review counts strictly from `local_results`.
```

### C. Python LangChain / CrewAI Tool Snippet
```python
import os
import requests
from langchain_core.tools import tool

@tool
def search_local_businesses(query: str, location: str, proxy_geo: str = "us") -> dict:
    """Extracts live Google Maps business profiles, ratings, phones, websites, and GPS coordinates via GcrawlAI."""
    response = requests.post(
        "https://gcrawlai.com/gc/api/v1/google_maps_search",
        headers={
            "Content-Type": "application/json",
            "X-API-Key": os.environ["GCRAWLAI_API_KEY"],
        },
        json={
            "query": query,
            "location": location,
            "type": "search",
            "proxy_geo": proxy_geo.lower(),
        },
        timeout=30,
    )
    response.raise_for_status()
    return response.json()
```

---

## 📂 Project Structure

```text
Local-Business-Data-Intelligence/
├── index.html                                # Entry HTML with SEO metadata & extension crash guards
├── package.json                              # React 19, TypeScript 6, Vite 8, Tailwind v4, Recharts 3.9
├── tsconfig.json                             # Strict TypeScript configuration
├── vite.config.ts                            # Vite bundler & Tailwind CSS v4 plugin setup
├── LICENSE                                   # MIT Open-Source License
├── public/
│   └── badges/                               # Platform & verification SVG badges
└── src/
    ├── main.tsx                              # React 19 root mount with ErrorBoundary
    ├── App.tsx                               # Client router & toast notification system
    ├── index.css                             # Design tokens & global styles
    ├── components/
    │   ├── ErrorBoundary.tsx                 # Fault-isolated UI crash recovery boundary
    │   ├── common/
    │   │   ├── CountrySelectDropdown.tsx     # 251-country ISO proxy selector with search & flags
    │   │   ├── GooglePlacesLocationInput.tsx # Hybrid Google Places + local city autocomplete
    │   │   └── SEO.tsx                       # Dynamic OpenGraph, canonical URL & JSON-LD injector
    │   └── layout/
    │       ├── Navbar.tsx                    # Responsive navigation header with GitHub star sync
    │       └── Footer.tsx                    # Ecosystem links & 1-click AI summary launchers
    ├── context/
    │   └── GithubStarsContext.tsx            # Live repository star counter context
    ├── page/
    │   ├── GooglePlacesIntelligence.tsx      # Core search, Split Map/Inspector, Matrix & Exports
    │   ├── GooglePlacesIntelligence.css      # Responsive dashboard & card styles
    │   ├── GooglePlacesAnalytics.tsx         # Bayesian scoring, Haversine grid & Recharts suite
    │   └── GooglePlacesSelect.tsx            # Accessible custom select primitive
    ├── routes/
    │   └── const.ts                          # Platform route constants & social endpoints
    ├── services/
    │   ├── apiConfig.ts                      # Base URL & `/google_maps_search` endpoint resolver
    │   ├── apiKey.ts                         # CRLF-sanitized API key & `X-API-Key` header builder
    │   └── placesApi.ts                      # Typed fetch client with AbortSignal cancellation
    └── utils/
        ├── auth.ts                           # Local session & profile storage helper
        ├── geo.ts                            # 4-tier IP country code auto-detection
        └── playgroundStorage.ts              # Session tab state persistence helper
```

---

## ⚡ Quickstart & Local Installation

### Prerequisites
* **Node.js**: `v18.0.0+` (`v20 LTS` or `v22 LTS` recommended)
* **Package Manager**: `npm`, `pnpm`, or `yarn`
* **GcrawlAI API Key**: Create a free account at [gcrawlai.com](https://gcrawlai.com) (**50 free API requests/month** included—no credit card required).

### 1. Clone the Repository
```bash
git clone https://github.com/GramosoftAI/Local-Business-Data-Intelligence.git
cd Local-Business-Data-Intelligence
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env.local` file in the project root (automatically ignored by `.gitignore`):
```env
VITE_API_BASE_URL=https://gcrawlai.com/gc/api/v1
VITE_API_KEY=your_gcrawlai_api_key_here
```

### 4. Start the Development Server
```bash
npm run dev
```
Open `http://localhost:5173` (or the port displayed in your terminal) to launch the dashboard.

### 5. Build & Preview Production Bundle
```bash
npm run build
npm run preview
```

---

## 🏢 Enterprise Use Cases

1. **B2B Sales Prospecting & Outbound Lead Enrichment**  
   Build hyper-targeted regional lead lists (e.g., *Dental Clinics in Dallas*, *HVAC Contractors in Phoenix*, *Boutique Hotels in Dubai*) complete with verified phone numbers, websites, review counts, and ratings—exportable directly to HubSpot, Salesforce, or Clay via CSV/JSON.
2. **Retail Site Selection & Franchise Expansion**  
   Use **New Market Entry Mode** and the **1.5 km Haversine White-Space Scanner** to locate high-demand neighborhoods with low competitor density before signing commercial leases.
3. **Multi-Location Local SEO & GBP Rank Auditing**  
   Track Local Pack rankings (`position` 1–20), audit competitor `data_cid` and primary category selections, and measure review velocity gaps across 250+ country geo-proxies.
4. **Private Equity & Commercial Real Estate Due Diligence**  
   Quantify local brand footprints, customer sentiment distributions, and regional saturation using the Bayesian-weighted leaderboard and quadrant scatter plots.

---

## 🔒 Security & Production Best Practices

* **Never Commit Secrets**: Keep `API_KEY = ""` empty in `src/services/apiKey.ts` for version-controlled repositories. Store keys exclusively in `.env.local` during local development.
* **Server-Side Proxy in Production**: Because Vite bundles `VITE_*` variables into client assets, production deployments serving public end-users should proxy `/api/v1/google_maps_search` through a lightweight backend (Cloudflare Workers, Vercel Serverless Functions, FastAPI, or Nginx) that injects `X-API-Key` server-side.
* **Header Sanitization**: `src/services/apiKey.ts` automatically strips CR/LF characters (`sanitizeApiKey`) to prevent HTTP header injection, and `GooglePlacesIntelligence.tsx` cancels stale in-flight requests via `AbortController` on unmount or query change.

---

## ❓ Frequently Asked Questions (FAQ)

<details>
<summary><strong>1. How does GcrawlAI extract real-time Google Maps data without CAPTCHAs or IP blocks?</strong></summary>
<br>
GcrawlAI executes requests through a managed, stealth-hardened browser and residential proxy network spanning <strong>250+ countries</strong>. It handles dynamic DOM hydration, consent interstitials, and localized coordinate framing automatically—returning clean JSON in a single HTTP POST call.
</details>

<details>
<summary><strong>2. What is the difference between <code>place_id</code>, <code>data_cid</code>, and <code>data_id</code>?</strong></summary>
<br>
<ul>
  <li><strong><code>place_id</code></strong>: Google's canonical alphanumeric identifier used across Google Places and Maps URLs.</li>
  <li><strong><code>data_cid</code></strong>: The numeric Customer ID uniquely tied to a Google Business Profile (GBP) listing—essential for Local SEO tracking and review auditing.</li>
  <li><strong><code>data_id</code></strong>: Google's internal hexadecimal tile/feature coordinate reference used in nested Local Pack queries.</li>
</ul>
GcrawlAI extracts and normalizes all available identifiers simultaneously.
</details>

<details>
<summary><strong>3. Why does the Market Intelligence dashboard use a Bayesian-weighted score?</strong></summary>
<br>
Sorting purely by star rating artificially promotes brand-new listings with one or two 5-star reviews over established market leaders with thousands of 4.8-star reviews. Weighting each business's rating by <code>reviews / (reviews + 100)</code> anchored against the local market average yields an accurate, manipulation-resistant competitive ranking.
</details>

<details>
<summary><strong>4. How many free API requests are included with GcrawlAI?</strong></summary>
<br>
Every GcrawlAI account includes <strong>50 free requests per month</strong> with flat <strong>1 Request = 1 Search</strong> billing and residential geo-proxies included out of the box. Sign up at <a href="https://gcrawlai.com">gcrawlai.com</a>.
</details>

<details>
<summary><strong>5. Can I deploy this frontend to Vercel, Cloudflare Pages, or Netlify?</strong></summary>
<br>
Yes. This repository is a zero-dependency-backend Vite + React 19 SPA. Run <code>npm run build</code> to generate the static <code>dist/</code> bundle and deploy to Vercel, Cloudflare Pages, Netlify, Docker, or AWS CloudFront in seconds.
</details>

---

## 👥 Contributing & Official Ecosystem

Contributions, issues, and feature requests are welcome!
1. Fork this repository.
2. Create your feature branch (`git checkout -b feat/heatmap-overlay`).
3. Commit your changes (`git commit -m "feat: add geospatial density heatmap"`).
4. Push to your branch (`git push origin feat/heatmap-overlay`) and open a Pull Request.

### Official Links
* **GcrawlAI Platform**: [https://gcrawlai.com](https://gcrawlai.com)
* **Interactive Playground**: [https://gcrawlai.com/playground](https://gcrawlai.com/playground)
* **Cloud Console & API Keys**: [https://gcrawlai.com/console](https://gcrawlai.com/console)
* **API Documentation**: [https://gcrawlai.com/docs](https://gcrawlai.com/docs)
* **User Guides & Help Center**: [https://gcrawlai.com/guide/documentation](https://gcrawlai.com/guide/documentation)
* **Contact & Support**: [https://gcrawlai.com/contact-us](https://gcrawlai.com/contact-us)
* **Core Open-Source Engine**: [GramosoftAI/GcrawlAI](https://github.com/GramosoftAI/GcrawlAI)
* **Google Flights Data Extraction**: [GramosoftAI/Flight-Price-Intelligence](https://github.com/GramosoftAI/Flight-Price-Intelligence)

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for full license text.

<p align="center">
  Built with ❤️ by <a href="https://gramosoft.tech"><strong>Gramosoft Private Limited</strong></a>
  <br>
  <sub>Powering real-time geospatial & local market intelligence for developers and AI agents worldwide.</sub>
</p>
