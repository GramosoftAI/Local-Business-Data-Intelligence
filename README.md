# 📍 Google Maps Lead Generation — Lead Gen & Competitor Analysis

<p align="center">
  <strong>Turn Google Maps into a lead engine: generate B2B leads, benchmark local competitors, and discover white-space markets in any niche and city. Powered by GcrawlAI.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19.2-61dafb?style=flat-square&logo=react" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-6.0-3178c6?style=flat-square&logo=typescript" alt="TypeScript 6">
  <img src="https://img.shields.io/badge/Vite-8.0-646cff?style=flat-square&logo=vite" alt="Vite 8">
  <img src="https://img.shields.io/badge/TailwindCSS-v4.3-38bdf8?style=flat-square&logo=tailwindcss" alt="Tailwind CSS v4">
  <img src="https://img.shields.io/badge/Recharts-3.9-22c55e?style=flat-square" alt="Recharts 3.9">
  <img src="https://img.shields.io/badge/Geo%20Proxies-250%2B%20Countries-f59e0b?style=flat-square" alt="250+ Country Proxies">
  <img src="https://img.shields.io/badge/Engine-GcrawlAI%20Google%20Maps%20API-10b981?style=flat-square" alt="GcrawlAI Engine">
  <img src="https://img.shields.io/badge/License-MIT-14b8a6?style=flat-square" alt="MIT License">
</p>

<div align="center">
  <a href="https://gcrawlai.com/local-business-intelligence" target="_blank">
    <img src="https://img.shields.io/badge/Live_Platform-Lead_Generation-008080?style=for-the-badge&logo=googlemaps&logoColor=white" alt="Live Platform">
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
  <a href="https://github.com/GramosoftAI/Google-Maps-Lead-Generation/stargazers">
    <img src="https://img.shields.io/github/stars/GramosoftAI/Google-Maps-Lead-Generation?style=for-the-badge&logo=github&color=gold" alt="GitHub Stars">
  </a>
</div>

<br/>

> **What is Google Maps Lead Generation?**
> An open-source lead generation and competitor analysis dashboard built by **Gramosoft Private Limited**. Search any business niche in any location and instantly get a clean list of local leads (business name, phone, website, address, rating, reviews, GPS coordinates, opening hours) plus competitor rankings, head-to-head benchmarks, and a geospatial white-space scanner that shows where competition is thin. Built with **React 19, TypeScript 6, Vite 8, Tailwind CSS v4 and Recharts 3.9**, and powered by the **GcrawlAI Google Maps Search API** (`POST /api/v1/google_maps_search`) with geo-targeted proxies across 250+ countries.

---

## 🧭 Quick Navigation

- [What You Can Do](#-what-you-can-do)
- [Lead Generation Workflow](#-lead-generation-workflow)
- [Competitor Analysis Toolkit](#-competitor-analysis-toolkit)
- [Platform Capabilities](#-platform-capabilities)
- [API Specification & Data Schema](#-api-specification--data-schema)
- [AI Agent Integration (MCP, Claude, Cursor & Python)](#-ai-agent-integration-mcp-claude-cursor--python)
- [Project Structure](#-project-structure)
- [Quickstart & Local Installation](#-quickstart--local-installation)
- [Use Cases](#-use-cases)
- [Security & Production Best Practices](#-security--production-best-practices)
- [Responsible Use & Compliance](#-responsible-use--compliance)
- [FAQ](#-frequently-asked-questions-faq)
- [Contributing & Official Links](#-contributing--official-links)

---

## 🎯 What You Can Do

| Goal | How Google Maps Lead Generation helps |
| :--- | :--- |
| **Generate leads** | Search `niche + location` (e.g. *Dental Clinics in Dallas*) and get business names, phones, websites, addresses, ratings and review counts in seconds. |
| **Qualify leads** | Filter by minimum rating, category, open hours and keyword to focus on the businesses that fit your ideal customer profile. |
| **Export to your CRM** | One-click **CSV** or **JSON** export, ready for HubSpot, Salesforce, Clay, Google Sheets or your own pipeline. |
| **Benchmark competitors** | Rank local businesses with a Bayesian-weighted score, compare any two head-to-head, and spot market leaders and vulnerable rivals. |
| **Find white space** | Scan a city for low-competition micro-areas using a Haversine density grid, before you open a store or target a territory. |
| **Track your own position** | Pick your listing (or enter a custom profile) to see your market rank, rating gap and nearby competitor count. |

---

## 🔁 Lead Generation Workflow

1. **Search**: enter a business niche (e.g. `HVAC contractors`) and a location (e.g. `Phoenix, Arizona, United States`). Choose a proxy country or let it auto-detect.
2. **Review**: browse results in the split map and inspector view or the high-density data table.
3. **Filter**: narrow by keyword, category, minimum rating (`3.5+`, `4.0+`, `4.5+`) or hours (`Open Now`, `Open Late / 24 Hours`).
4. **Export**: download the filtered list as RFC-4180 **CSV** or formatted **JSON**.
5. **Analyze**: open the Market Intelligence dashboard to see who dominates the market and where the gaps are.

Each lead record includes:

* **Identity**: business title, local pack rank (`position`), category (`type`), price tier
* **Contact**: address, phone number, website, direct Google Maps link
* **Signals**: star rating, review count, open/closed state, service options (dine-in, takeout, delivery)
* **Location**: GPS latitude/longitude
* **Canonical IDs**: `place_id`, `data_cid`, `data_id`, `provider_id` for deduplication across searches

---

## 📊 Competitor Analysis Toolkit

Raw star ratings are misleading: a `5.0 ★` business with `2` reviews should not outrank a `4.7 ★` leader with `1,800` reviews. The analytics engine fixes this.

* **Bayesian-Weighted Composite Score**

  $$\text{Score} = \left(\frac{v}{v + 100}\right) R + \left(\frac{100}{v + 100}\right) C$$

  Where $R$ is the business rating, $v$ is the review count, and $C$ is the local market mean rating.

* **Haversine White-Space Scanner (`findQuietestArea`)**: builds an $8 \times 8$ coordinate grid across the result area and measures competitor density within a **1.5 km** radius to highlight underserved neighborhoods.

* **Five interactive chart modules**
  * **Competitor Performance**: ranked bars by rating, review volume or composite score
  * **Head-to-Head Benchmarking**: side-by-side comparison of any two businesses
  * **Market Overview**: category distribution, rating histogram, Q3 rating threshold, late-hours coverage
  * **Review Strength vs. Rating Quadrant**: separates *Market Leaders*, *Hidden Gems*, *High-Visibility Incumbents* and *Vulnerable Competitors*
  * **Market Leaders & Chain Detection**: identifies dominant brands and multi-location operators (`brandRoot` clustering)

### Two market modes

* **New Market Entry (`mode = "new"`)**: for expansion and site selection. Shows entry barriers, median review benchmarks and the quietest zones.
* **Existing Business (`mode = "have"`)**: select your listing, or enter a custom profile (*name, rating, reviews, latitude, longitude*), to get your **market rank**, **rating delta vs. market average** and **competitor count within 2.0 km**.

---

## 🛠️ Platform Capabilities

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│                    GOOGLE MAPS LEAD GENERATION (GcrawlAI)                    │
└──────────────────────────────────────┬───────────────────────────────────────┘
                                       │
       ┌───────────────────────────────┼───────────────────────────────┐
       ▼                               ▼                               ▼
┌──────────────────────┐   ┌───────────────────────┐   ┌───────────────────────┐
│    LEAD EXTRACTION   │   │  COMPETITOR ANALYSIS  │   │  WHITE-SPACE FINDER   │
│ • Name, phone, web   │   │ • Bayesian ranking    │   │ • Haversine grid      │
│ • Rating & reviews   │   │ • Head-to-head        │   │ • Density per 1.5 km  │
│ • CSV / JSON export  │   │ • Quadrant & chains   │   │ • New-entry insights  │
└──────────────────────┘   └───────────────────────┘   └───────────────────────┘
```

### Geo-targeted proxies (250+ countries)
Google Maps results change with the searcher's location. Override `proxy_geo` across **251 ISO-3166 country codes** to see local results from any country without a VPN. The app auto-detects your country through a 4-tier fallback (`api.country.is` → `ipwho.is` → `ipapi.co` → timezone heuristics) in `src/utils/geo.ts`.

### Smart location input
`GooglePlacesLocationInput.tsx` combines live Google Places autocomplete with a curated city and neighborhood fallback index.

### Four workspaces, one search
1. **Split Page View**: map embed with zoom controls plus a Place Inspector (thumbnails, coordinates, ID copy buttons, node-level JSON)
2. **Data Matrix Table**: position, title, category, rating, reviews, open status, phone and coordinates
3. **Raw JSON Inspector**: the full API payload, reflecting active filters
4. **Market Intelligence Dashboard**: the Recharts analytics suite

---

## 🔑 API Specification & Data Schema

### Endpoint
```http
POST https://gcrawlai.com/gc/api/v1/google_maps_search
Content-Type: application/json
X-API-Key: YOUR_GCRAWLAI_API_KEY
```

### Request payload

| Parameter | Type | Required | Example | Description |
| :--- | :--- | :---: | :--- | :--- |
| `query` | `string` | Yes | `"Dental Clinic"` | Business niche, keyword or brand name |
| `location` | `string` | Yes | `"Dallas, Texas, United States"` | Neighborhood, city, state or postal area |
| `type` | `string` | No | `"search"` | Extraction mode (defaults to `"search"`) |
| `proxy_geo` | `string` | No | `"us"` | 2-letter lowercase ISO-3166 country code for proxy routing |

### Example: generate leads with cURL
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

### Response schema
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

## 🤖 AI Agent Integration (MCP, Claude, Cursor & Python)

Use the same data for AI-powered prospecting and research agents.

### A. Claude Desktop / Cursor / Windsurf (MCP server)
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

### B. Custom GPT / agent system instruction
```markdown
You can find local business leads and analyze competitors using GcrawlAI Google Maps data.
When the user asks for leads, competitor ratings, store locations or neighborhood market analysis:
1. Send a POST request to `https://gcrawlai.com/gc/api/v1/google_maps_search` with header `X-API-Key: <GCRAWLAI_API_KEY>`.
2. Pass JSON `{"query": "<business_type>", "location": "<city_or_area>", "type": "search", "proxy_geo": "<iso_country_code>"}`.
3. Ground all business names, phone numbers, websites, `place_id` values, GPS coordinates and review counts strictly in `local_results`.
```

### C. Python lead-search tool (LangChain / CrewAI)
```python
import os
import requests
from langchain_core.tools import tool

@tool
def find_local_leads(query: str, location: str, proxy_geo: str = "us") -> dict:
    """Finds local business leads (name, phone, website, rating, reviews, GPS) from Google Maps via GcrawlAI."""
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
Google-Maps-Lead-Generation/
├── index.html                                # Entry HTML with SEO metadata
├── package.json                              # React 19, TypeScript 6, Vite 8, Tailwind v4, Recharts 3.9
├── tsconfig.json                             # Strict TypeScript configuration
├── vite.config.ts                            # Vite bundler & Tailwind CSS v4 plugin
├── LICENSE                                   # MIT License
├── public/
│   └── badges/                               # Platform badges
└── src/
    ├── main.tsx                              # React root mount with ErrorBoundary
    ├── App.tsx                               # Client router & toast notifications
    ├── index.css                             # Design tokens & global styles
    ├── components/
    │   ├── ErrorBoundary.tsx                 # UI crash recovery boundary
    │   ├── common/
    │   │   ├── CountrySelectDropdown.tsx     # 251-country proxy selector
    │   │   ├── GooglePlacesLocationInput.tsx # Google Places + city autocomplete
    │   │   └── SEO.tsx                       # OpenGraph, canonical URL & JSON-LD
    │   └── layout/
    │       ├── Navbar.tsx                    # Navigation header with GitHub star sync
    │       └── Footer.tsx                    # Ecosystem links
    ├── context/
    │   └── GithubStarsContext.tsx            # Live star counter context
    ├── page/
    │   ├── GooglePlacesIntelligence.tsx      # Search, map/inspector, table, filters & exports
    │   ├── GooglePlacesIntelligence.css      # Dashboard styles
    │   ├── GooglePlacesAnalytics.tsx         # Bayesian scoring, Haversine grid & charts
    │   └── GooglePlacesSelect.tsx            # Accessible select primitive
    ├── routes/
    │   └── const.ts                          # Route constants & social endpoints
    ├── services/
    │   ├── apiConfig.ts                      # Base URL & endpoint resolver
    │   ├── apiKey.ts                         # Sanitized API key & X-API-Key header builder
    │   └── placesApi.ts                      # Typed fetch client with AbortSignal
    └── utils/
        ├── auth.ts                           # Local session helper
        ├── geo.ts                            # 4-tier country auto-detection
        └── playgroundStorage.ts              # Session tab state helper
```

---

## ⚡ Quickstart & Local Installation

### Prerequisites
* **Node.js** `v18+` (`v20 LTS` or `v22 LTS` recommended)
* **Package manager**: `npm`, `pnpm` or `yarn`
* **GcrawlAI API key**: create a free account at [gcrawlai.com](https://gcrawlai.com) (**50 free requests/month**, no credit card required)

### 1. Clone the repository
```bash
git clone https://github.com/GramosoftAI/Google-Maps-Lead-Generation.git
cd Google-Maps-Lead-Generation
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create `.env.local` in the project root (ignored by `.gitignore`):
```env
VITE_API_BASE_URL=https://gcrawlai.com/gc/api/v1
VITE_API_KEY=your_gcrawlai_api_key_here
```

### 4. Start the dev server
```bash
npm run dev
```
Open `http://localhost:5173` to launch the dashboard.

### 5. Build for production
```bash
npm run build
npm run preview
```

---

## 🏢 Use Cases

1. **B2B sales prospecting and outbound lead lists**
   Build targeted regional lists (*Dental Clinics in Dallas*, *HVAC Contractors in Phoenix*, *Boutique Hotels in Dubai*) with phones, websites, ratings and review counts, then export to HubSpot, Salesforce or Clay.
2. **Agency and freelancer prospecting**
   Find local businesses with low ratings, few reviews or weak online presence, and pitch reputation, SEO or marketing services with data to back it up.
3. **Competitor benchmarking for local businesses**
   See how your listing ranks against nearby competitors, how far your rating is from the market average, and who the real market leaders are.
4. **Retail site selection and franchise expansion**
   Use New Market Entry mode and the white-space scanner to find neighborhoods with strong demand and low competitor density before signing a lease.
5. **Local SEO and Google Business Profile audits**
   Track Local Pack positions (1–20), compare competitor categories and `data_cid` values, and measure review gaps across countries with geo-proxies.
6. **Market research and due diligence**
   Quantify brand footprints, rating distributions and regional saturation with the leaderboard and quadrant charts.

---

## 🔒 Security & Production Best Practices

* **Never commit secrets**: keep `API_KEY = ""` empty in `src/services/apiKey.ts` for version-controlled code. Store keys in `.env.local` only.
* **Use a server-side proxy in production**: Vite bundles `VITE_*` variables into client assets, so public deployments should route `/api/v1/google_maps_search` through a small backend (Cloudflare Workers, Vercel Functions, FastAPI or Nginx) that injects `X-API-Key` server-side.
* **Header sanitization**: `src/services/apiKey.ts` strips CR/LF characters to prevent header injection, and `GooglePlacesIntelligence.tsx` cancels stale requests with `AbortController`.

---

## ⚖️ Responsible Use & Compliance

Business contact data is useful, and it comes with responsibilities. When you use exported leads:

* Follow the laws that apply to your outreach, such as **GDPR**, **CAN-SPAM**, **CASL** and **TCPA**, and honor opt-outs.
* Prefer business-level contact details and avoid collecting or misusing personal data.
* Review and comply with the terms of the data sources and services you use, including Google's terms.
* Do not use the data for spam, harassment or deceptive practices.

This section is general information, not legal advice.

---

## ❓ Frequently Asked Questions (FAQ)

<details>
<summary><strong>1. What lead data can I get from Google Maps?</strong></summary>
<br>
For each business: name, category, address, phone number, website, rating, review count, open/closed state, service options, GPS coordinates and Google identifiers (<code>place_id</code>, <code>data_cid</code>, <code>data_id</code>). Export everything as CSV or JSON.
</details>

<details>
<summary><strong>2. How do I build a lead list for a specific niche and city?</strong></summary>
<br>
Enter the niche as the <code>query</code> (for example <code>"Dentist"</code>) and the city as the <code>location</code> (for example <code>"Dallas, Texas, United States"</code>), run the search, filter the results, and click export.
</details>

<details>
<summary><strong>3. What is the difference between <code>place_id</code>, <code>data_cid</code> and <code>data_id</code>?</strong></summary>
<br>
<ul>
  <li><strong><code>place_id</code></strong>: Google's canonical identifier used across Places and Maps URLs.</li>
  <li><strong><code>data_cid</code></strong>: the numeric ID tied to a Google Business Profile listing, useful for Local SEO tracking and review audits.</li>
  <li><strong><code>data_id</code></strong>: Google's internal hexadecimal feature reference used in nested Local Pack queries.</li>
</ul>
Use any of them to deduplicate leads across multiple searches.
</details>

<details>
<summary><strong>4. Why use a Bayesian-weighted score for competitor ranking?</strong></summary>
<br>
Sorting by stars alone promotes new listings with one or two 5-star reviews over established leaders with thousands of reviews. Weighting each rating by <code>reviews / (reviews + 100)</code> and anchoring it to the local market average gives a fairer, harder-to-game ranking.
</details>

<details>
<summary><strong>5. How does the white-space finder work?</strong></summary>
<br>
It lays an 8 × 8 grid over the area covered by the results and counts competitors within 1.5 km of each grid point using the Haversine formula. Cells with the fewest competitors are highlighted as potential underserved areas. Treat it as a starting signal and validate with foot traffic, rent and local demand.
</details>

<details>
<summary><strong>6. How many free requests do I get?</strong></summary>
<br>
Every GcrawlAI account includes <strong>50 free requests per month</strong>, with <strong>1 request = 1 search</strong> and geo-proxies included. Sign up at <a href="https://gcrawlai.com">gcrawlai.com</a>.
</details>

<details>
<summary><strong>7. Can I deploy this to Vercel, Cloudflare Pages or Netlify?</strong></summary>
<br>
Yes. It is a Vite + React 19 single-page app. Run <code>npm run build</code> and deploy the static <code>dist/</code> folder. For public deployments, proxy the API through a backend so your key stays private.
</details>

---

## 👥 Contributing & Official Links

Contributions, issues and feature requests are welcome.

1. Fork this repository.
2. Create a feature branch (`git checkout -b feat/lead-scoring`).
3. Commit your changes (`git commit -m "feat: add lead scoring"`).
4. Push the branch (`git push origin feat/lead-scoring`) and open a Pull Request.

### Official links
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

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for details.

<p align="center">
  Built with ❤️ by <a href="https://gramosoft.tech"><strong>Gramosoft Private Limited</strong></a>
  <br>
  <sub>Google Maps lead generation and competitor intelligence for sales teams, agencies, and AI agents.</sub>
</p>
