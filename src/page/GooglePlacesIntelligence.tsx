import { useState, useMemo, useEffect, useRef } from "react";
import {
  FiCompass,
  FiZap,
  FiMapPin,
  FiSearch,
  FiDownload,
  FiCopy,
  FiExternalLink,
  FiLayers,
  FiCode,
  FiBarChart2,
  FiFilter,
  FiRotateCcw,
  FiPlay,
  FiX,
} from "react-icons/fi";
import { toast } from "react-hot-toast";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import SEO from "../components/common/SEO";
import GooglePlacesLocationInput from "../components/common/GooglePlacesLocationInput";
import { CountrySelectDropdown } from "../components/common/CountrySelectDropdown";
import { searchGoogleMapsPlaces } from "../services/placesApi";
import { getUserCountryCode } from "../utils/geo";
import GooglePlacesAnalytics from "./GooglePlacesAnalytics";
import ModernSelect from "./GooglePlacesSelect";
import "./GooglePlacesIntelligence.css";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

export interface GpsCoordinates {
  latitude: number;
  longitude: number;
}

export interface GooglePlaceItem {
  position?: number;
  title: string;
  place_id: string;
  data_id?: string;
  data_cid?: string;
  provider_id?: string;
  rating?: number | null;
  reviews?: number | null;
  price?: string | null;
  type?: string;
  address?: string | null;
  phone?: string | null;
  open_state?: string | null;
  closing_time?: string | null;
  opening_time?: string | null;
  gps_coordinates?: GpsCoordinates | null;
  thumbnail?: string | null;
  service_options?: Record<string, any>;
  website?: string | null;
  link?: string;
}

export interface GoogleMapsApiResponse {
  status_code: number;
  status: string;
  crawl_id: string;
  url: string;
  scraping_time: number;
  html_url: string;
  query: string;
  type: string;
  local_results: GooglePlaceItem[];
  place_result?: GooglePlaceItem | null;
}

function formatOpenStatus(place?: GooglePlaceItem | null): string {
  if (!place) return "";
  const raw = (place.open_state || "").trim();
  if (raw) return raw;

  if (place.closing_time) {
    return `Open · Closes ${place.closing_time}`;
  }
  if (place.opening_time) {
    return `Closed · Opens ${place.opening_time}`;
  }
  return "";
}

function getHighResThumbnailUrl(url?: string | null): string {
  if (!url) return "";
  if (url.includes("googleusercontent.com")) {
    return url.replace(/=w\d+-h\d+[^&?]*$/, "=w1200-h800-k-no").replace(/=s\d+[^&?]*$/, "=s1200");
  }
  return url;
}

export default function GooglePlacesIntelligence() {
  const [query, setQuery] = useState("Coffee shop & Tea house");
  const [location, setLocation] = useState("Chennai, Tamil Nadu, India");
  const [proxyGeo, setProxyGeo] = useState("IN");
  const [viewMode, setViewMode] = useState<"split" | "matrix" | "json" | "intelligence">("split");
  const [inspectorTab, setInspectorTab] = useState<"formatted" | "raw">("formatted");
  const [zoom, setZoom] = useState(15);
  const [isLoading, setIsLoading] = useState(false);

  // Dynamic output filters (populated from API results)
  const [filterText, setFilterText] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterMinRating, setFilterMinRating] = useState("all");
  const [filterHours, setFilterHours] = useState("all");

  // Dynamic API response state (null initially - outputs only show after search)
  const [apiResponse, setApiResponse] = useState<GoogleMapsApiResponse | null>(null);
  const [rawApiResponse, setRawApiResponse] = useState<any>(null);
  const [rawNodeMap, setRawNodeMap] = useState<WeakMap<GooglePlaceItem, any>>(() => new WeakMap());
  const [selectedPlace, setSelectedPlace] = useState<GooglePlaceItem | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLowResThumb, setIsLowResThumb] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const activeRequestIdRef = useRef<number>(0);

  // Abort any in-flight extraction request when leaving/unmounting this screen
  useEffect(() => {
    return () => {
      activeRequestIdRef.current += 1;
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    setIsLowResThumb(false);
  }, [selectedPlace?.place_id, selectedPlace?.thumbnail]);

  // Auto-detect user geo for proxy default
  useEffect(() => {
    getUserCountryCode()
      .then((code) => {
        if (code && code.length === 2) {
          setProxyGeo(code.toUpperCase());
        }
      })
      .catch(() => { });
  }, []);

  // Dynamic Map coordinates & URL calculation
  const placeCoords = selectedPlace?.gps_coordinates;
  const currentLat = placeCoords?.latitude ?? null;
  const currentLng = placeCoords?.longitude ?? null;

  // External Google Maps URL
  const mapQueryParam = placeCoords
    ? `${placeCoords.latitude},${placeCoords.longitude}`
    : encodeURIComponent(selectedPlace?.address || `${selectedPlace?.title || query} ${location}`);
  const mapsExternalUrl = `https://www.google.com/maps/search/?api=1&query=${mapQueryParam}`;

  // Copy helper
  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`Copied ${label} to clipboard!`);
  };

  const resetFilters = () => {
    setFilterText("");
    setFilterCategory("all");
    setFilterMinRating("all");
    setFilterHours("all");
  };

  /** Clears the current API response, selection, and result filters. */
  const clearResultsState = () => {
    setApiResponse(null);
    setRawApiResponse(null);
    setRawNodeMap(new WeakMap());
    setSelectedPlace(null);
    setHasSearched(false);
    resetFilters();
    setIsLowResThumb(false);
  };

  const handleCancelSearch = () => {
    activeRequestIdRef.current += 1;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsLoading(false);
    toast("Extraction cancelled.");
  };

  // Search execution against extractor backend
  const executeSearch = async (targetQuery: string, targetLocation: string, geoCode: string) => {
    if (!targetQuery.trim()) {
      toast.error("Please enter a business search query.");
      return;
    }
    if (!targetLocation.trim()) {
      toast.error("Please enter a target location or city.");
      return;
    }

    // Cancel any previous in-flight request before starting a new one
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const requestId = ++activeRequestIdRef.current;

    const isStaleOrAborted = () =>
      controller.signal.aborted || requestId !== activeRequestIdRef.current;

    // Clear any previous response before starting a new extraction
    clearResultsState();
    setIsLoading(true);
    const startTime = performance.now();

    try {
      const payload = {
        query: targetQuery,
        location: targetLocation,
        type: "search",
        proxy_geo: (geoCode || "IN").toLowerCase(),
      };

      const response = await searchGoogleMapsPlaces(payload, {
        signal: controller.signal,
      });

      if (isStaleOrAborted()) return;

      const elapsed = Number(((performance.now() - startTime) / 1000).toFixed(2));

      if (response.status === 401) {
        setApiResponse(null);
        setRawApiResponse(null);
        setSelectedPlace(null);
        setHasSearched(false);
        toast.error("Unauthorized: Please log in or provide an API key to extract live Google Maps data.");
        return;
      }

      const data = await response.json().catch(() => null);
      if (isStaleOrAborted()) return;

      if (response.ok && data) {
        const rawList =
          data.local_results ||
          data.results ||
          data.places ||
          (data.data && (data.data.local_results || data.data.results || data.data.places)) ||
          [];

        const nextRawMap = new WeakMap<GooglePlaceItem, any>();
        const normalizedResults: GooglePlaceItem[] = Array.isArray(rawList)
          ? rawList.map((item: any, idx: number) => {
            const normalizedItem: GooglePlaceItem = {
              position: item.position ?? idx + 1,
              title: item.title || item.name || "",
              place_id: item.place_id || item.placeId || item.id || "",
              ...(item.data_id !== undefined || item.dataId !== undefined ? { data_id: item.data_id ?? item.dataId } : {}),
              ...(item.data_cid !== undefined || item.dataCid !== undefined || item.cid !== undefined ? { data_cid: item.data_cid ?? item.dataCid ?? item.cid } : {}),
              ...(item.provider_id !== undefined || item.providerId !== undefined ? { provider_id: item.provider_id ?? item.providerId } : {}),
              rating: item.rating !== undefined && item.rating !== null ? Number(item.rating) : null,
              reviews: item.reviews !== undefined && item.reviews !== null ? Number(item.reviews) : null,
              ...(item.price !== undefined ? { price: item.price } : {}),
              type: item.type || item.category || "",
              address: item.address ?? item.formatted_address ?? "",
              ...(item.phone !== undefined || item.phone_number !== undefined ? { phone: item.phone ?? item.phone_number } : {}),
              ...(item.open_state !== undefined || item.hours !== undefined ? { open_state: item.open_state ?? item.hours } : {}),
              ...(item.closing_time !== undefined && item.closing_time !== null ? { closing_time: item.closing_time } : {}),
              ...(item.opening_time !== undefined && item.opening_time !== null ? { opening_time: item.opening_time } : {}),
              gps_coordinates: item.gps_coordinates
                ? {
                  latitude: Number(item.gps_coordinates.latitude),
                  longitude: Number(item.gps_coordinates.longitude),
                }
                : item.latitude && item.longitude
                  ? {
                    latitude: Number(item.latitude),
                    longitude: Number(item.longitude),
                  }
                  : null,
              ...(item.thumbnail !== undefined ? { thumbnail: item.thumbnail } : {}),
              ...(item.service_options !== undefined ? { service_options: item.service_options } : {}),
              ...(item.website !== undefined || item.site !== undefined ? { website: item.website ?? item.site ?? null } : {}),
              ...(item.link !== undefined || item.google_maps_url !== undefined ? { link: item.link || item.google_maps_url } : {}),
            };
            nextRawMap.set(normalizedItem, item);
            return normalizedItem;
          })
          : [];

        const normalizedResp: GoogleMapsApiResponse = {
          status_code: data.status_code || response.status,
          status: data.status || "success",
          crawl_id: data.crawl_id || "",
          url: data.url || "",
          scraping_time: data.scraping_time !== undefined ? Number(data.scraping_time) : elapsed,
          html_url: data.html_url || "",
          query: data.query || targetQuery,
          type: data.type || "search",
          local_results: normalizedResults,
          place_result: data.place_result || null,
        };

        setRawApiResponse(data);
        setRawNodeMap(nextRawMap);
        setApiResponse(normalizedResp);
        setFilterText("");
        setFilterCategory("all");
        setFilterMinRating("all");
        setFilterHours("all");
        if (normalizedResults.length > 0) {
          setSelectedPlace(normalizedResults[0]);
        } else {
          setSelectedPlace(null);
        }
        setHasSearched(true);
        toast.success(`Successfully extracted ${normalizedResults.length} local places!`);
        return;
      }

      setApiResponse(null);
      setRawApiResponse(null);
      setSelectedPlace(null);
      setHasSearched(false);
      toast.error(data?.message || data?.error || "Failed to extract places from Google Maps.");
    } catch (err: any) {
      if (err?.name === "AbortError" || isStaleOrAborted()) {
        return;
      }
      setApiResponse(null);
      setRawApiResponse(null);
      setSelectedPlace(null);
      setHasSearched(false);
      toast.error(err?.message || "Extractor service currently unreachable.");
    } finally {
      if (requestId === activeRequestIdRef.current) {
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    }
  };

  // Unique categories from API results
  const availableCategories = useMemo(() => {
    const raw = apiResponse?.local_results ?? [];
    const set = new Set<string>();
    raw.forEach((p) => {
      if (p.type && p.type.trim()) set.add(p.type.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [apiResponse]);

  // Dynamically filtered places across all views & exports
  const filteredPlaces = useMemo(() => {
    const raw = apiResponse?.local_results ?? [];
    const q = filterText.trim().toLowerCase();
    const minR = filterMinRating === "all" ? null : parseFloat(filterMinRating);

    return raw.filter((p) => {
      if (q) {
        const hay = `${p.title || ""} ${p.address || ""} ${p.type || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filterCategory !== "all") {
        if ((p.type || "").trim().toLowerCase() !== filterCategory.toLowerCase()) return false;
      }
      if (minR !== null) {
        if (p.rating == null || p.rating < minR) return false;
      }
      if (filterHours !== "all") {
        const hrs = formatOpenStatus(p).toLowerCase();
        if (filterHours === "open_now") {
          if (!hrs.includes("open") || hrs.startsWith("closed")) return false;
        } else if (filterHours === "open_late") {
          if (!/24 hours|12\s*am|\b[1-5](?::\d+)?\s*am/i.test(hrs)) return false;
        }
      }
      return true;
    });
  }, [apiResponse, filterText, filterCategory, filterMinRating, filterHours]);

  const hasActiveFilters =
    filterText.trim() !== "" ||
    filterCategory !== "all" ||
    filterMinRating !== "all" ||
    filterHours !== "all";

  // Show clear button ONLY after response succeeds
  const showClear = !isLoading && hasSearched && apiResponse !== null;

  const handleClear = () => {
    setQuery("");
    setLocation("");
    clearResultsState();
    setViewMode("split");
    setInspectorTab("formatted");
    setZoom(15);
  };

  useEffect(() => {
    if (!filteredPlaces.length) return;
    if (!selectedPlace || !filteredPlaces.some((p) => p.place_id === selectedPlace.place_id)) {
      setSelectedPlace(filteredPlaces[0]);
    }
  }, [filteredPlaces, selectedPlace]);

  // Export CSV
  const handleExportCSV = () => {
    if (filteredPlaces.length === 0) {
      toast.error("No places to export.");
      return;
    }
    const hasOpeningTime = filteredPlaces.some((p) => Boolean(p.opening_time));
    const hasClosingTime = filteredPlaces.some((p) => Boolean(p.closing_time));

    const headers = [
      "Position",
      "Title",
      "Type",
      "Rating",
      "Reviews",
      "Price",
      "Address",
      "Phone",
      "Open State",
      ...(hasOpeningTime ? ["Opening Time"] : []),
      ...(hasClosingTime ? ["Closing Time"] : []),
      "Latitude",
      "Longitude",
      "Place ID",
      "Data ID",
      "Data CID",
      "Provider ID",
    ];

    const rows = filteredPlaces.map((p) => [
      p.position || "",
      `"${(p.title || "").replace(/"/g, '""')}"`,
      `"${(p.type || "").replace(/"/g, '""')}"`,
      p.rating ?? "",
      p.reviews ?? "",
      `"${(p.price || "").replace(/"/g, '""')}"`,
      `"${(p.address || "").replace(/"/g, '""')}"`,
      `"${(p.phone || "").replace(/"/g, '""')}"`,
      `"${(formatOpenStatus(p) || p.open_state || "").replace(/"/g, '""')}"`,
      ...(hasOpeningTime ? [`"${(p.opening_time || "").replace(/"/g, '""')}"`] : []),
      ...(hasClosingTime ? [`"${(p.closing_time || "").replace(/"/g, '""')}"`] : []),
      p.gps_coordinates?.latitude ?? "",
      p.gps_coordinates?.longitude ?? "",
      p.place_id || "",
      p.data_id || "",
      p.data_cid || "",
      p.provider_id || "",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `google_places_${query.toLowerCase().replace(/\s+/g, "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV file downloaded successfully!");
  };

  // Exact raw API response payload (unfiltered or filtered using original raw items)
  const rawJsonPayload = useMemo(() => {
    if (!rawApiResponse) return apiResponse;
    if (!hasActiveFilters) return rawApiResponse;
    const rawFiltered = filteredPlaces.map((p) => rawNodeMap.get(p) ?? p);
    if (Array.isArray(rawApiResponse.local_results)) {
      return { ...rawApiResponse, local_results: rawFiltered };
    }
    if (Array.isArray(rawApiResponse.results)) {
      return { ...rawApiResponse, results: rawFiltered };
    }
    if (Array.isArray(rawApiResponse.places)) {
      return { ...rawApiResponse, places: rawFiltered };
    }
    if (rawApiResponse.data && typeof rawApiResponse.data === "object") {
      return { ...rawApiResponse, data: { ...rawApiResponse.data, local_results: rawFiltered } };
    }
    return rawApiResponse;
  }, [rawApiResponse, apiResponse, hasActiveFilters, filteredPlaces, rawNodeMap]);

  // Export JSON
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(rawJsonPayload, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", dataStr);
    link.setAttribute("download", `google_places_${query.toLowerCase().replace(/\s+/g, "_")}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("JSON exported successfully!");
  };

  // SEO schema
  const placesSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": "https://gcrawlai.com/local-business-intelligence",
        url: "https://gcrawlai.com/local-business-intelligence",
        name: "Google Maps Data Extraction Platform — Local Business Data Intelligence | GcrawlAI",
        description:
          "Google Maps Data Extraction Platform to extract Local Pack entities, canonical place_id, data_cid, GPS coordinates, live hours, ratings, and competitor benchmarks in real time.",
      },
      {
        "@type": "SoftwareApplication",
        name: "Google Maps Data Extraction Platform (GcrawlAI)",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Web, REST API",
        url: "https://gcrawlai.com/local-business-intelligence",
      },
    ],
  };

  return (
    <div className="gpi-page-wrapper">
      <SEO
        title="Google Maps Data Extraction Platform — Local Business Data Intelligence | GcrawlAI"
        description="Google Maps Data Extraction Platform by GcrawlAI. Extract Google Maps Local Pack, canonical place_id, data_cid, GPS coordinates, verified opening hours, and ratings in real time."
        keywords="google maps data extraction platform, google maps scraper, google places api, local business data intelligence, local pack extraction, place_id resolution, data_cid scraper, b2b lead generation"
        url="https://gcrawlai.com/local-business-intelligence"
        schema={placesSchema}
      />

      <Navbar />

      <main id="main-content" className="gpi-main">
        <div className="gpi-container">
          {/* Breadcrumbs */}
          <nav className="gpi-crumbs" aria-label="Breadcrumb">
            <ol>
              <li>
                <a href="https://gcrawlai.com/">Home</a>
              </li>
              <li>
                <a href="https://gcrawlai.com/extractors">Extractors</a>
              </li>
              <li aria-current="page">Local Business Data Intelligence</li>
            </ol>
          </nav>

          {/* ================================================================== */}
          {/* HERO SECTION (LEFT CONTENT + RIGHT PREVIEW CARD)                   */}
          {/* ================================================================== */}
          <section className="gpi-hero" aria-labelledby="gpi-hero-title">
            <div className="gpi-hero-left">
              <h1 id="gpi-hero-title">
                Google Maps Scraper <span>for Local Business Intelligence</span>
              </h1>
              <p className="gpi-hero-lead">
                Extract structured business profiles, GPS coordinates, ratings, reviews, and live operating hours from Google Maps in real time. Turn local search results into actionable market intelligence and competitor benchmarks in one unified view.
              </p>
              <div className="gpi-hero-actions">
                <a href="#gpi-live-search" className="gpi-hero-btn-primary">
                  <FiPlay style={{ marginRight: 6 }} /> Try Place Check
                </a>
              </div>
            </div>

            {/* Visual Hero Preview Card (matching Flight Price Intelligence layout) */}
            <div className="gpi-hero-preview">
              <div className="gpi-preview-card">
                <div className="gpi-pv-top">
                  <div>
                    <small>Sample Search</small>
                    <strong>Coffee Shop</strong>
                  </div>
                  <div>
                    <small>Location</small>
                    <strong>Chennai</strong>
                  </div>
                  <div>
                    <small>Avg Rating</small>
                    <strong className="gpi-rating-highlight">4.6 ★</strong>
                  </div>
                  <span className="gpi-pv-verdict gpi-pv-verdict-alert">
                    3 of 4 places open now
                  </span>
                </div>

                <div className="gpi-pv-grid">
                  <div className="gpi-pv-col">
                    <h3>Top Rated Places</h3>
                    <div className="gpi-pv-item">
                      <div>
                        <b>Third Wave Coffee</b>
                        <span>Coffee shop · 13.03, 80.25 · Open</span>
                      </div>
                      <div className="gpi-pv-right">
                        <b>4.8 ★</b>
                        <span className="gpi-pv-tag gpi-pv-tag-good">1,240 reviews</span>
                      </div>
                    </div>
                    <div className="gpi-pv-item">
                      <div>
                        <b>Beachville Roasters</b>
                        <span>Cafe · 13.08, 80.21 · Open</span>
                      </div>
                      <div className="gpi-pv-right">
                        <b>4.6 ★</b>
                        <span className="gpi-pv-tag gpi-pv-tag-good">890 reviews</span>
                      </div>
                    </div>
                  </div>

                  <div className="gpi-pv-col">
                    <h3>Market Comparison</h3>
                    <div className="gpi-pv-item">
                      <div>
                        <b>Starbucks Coffee</b>
                        <span>Coffee shop · 13.06, 80.24 · Open</span>
                      </div>
                      <div className="gpi-pv-right">
                        <b>4.4 ★</b>
                        <span className="gpi-pv-tag gpi-pv-tag-good">2,150 reviews</span>
                      </div>
                    </div>
                    <div className="gpi-pv-item">
                      <div>
                        <b>Mylapore Brew House</b>
                        <span>Cafe · 13.04, 80.26 · Closed</span>
                      </div>
                      <div className="gpi-pv-right">
                        <b>4.1 ★</b>
                        <span className="gpi-pv-tag gpi-pv-tag-muted">142 reviews</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================== */}
          {/* SEARCH & PARAMETERS BOX (LOCATED AT TOP ACROSS FULL WIDTH)         */}
          {/* ================================================================== */}
          <section id="gpi-live-search" className="gpi-search-top-section" aria-label="Search Controls">
            <div className="gpi-search-box-card">
              <div className="gpi-search-fields-row">
                <div className="gpi-field-wrap">
                  <label htmlFor="gpi-kw-input">SEARCH KEYWORD</label>
                  <div className="gpi-input-icon-wrap">
                    <FiSearch className="gpi-input-icon" />
                    <input
                      id="gpi-kw-input"
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="e.g. Coffee shop & Tea house..."
                      className="gpi-input"
                      disabled={isLoading}
                    />
                    {query && !isLoading && (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        className="gpi-input-clear-btn"
                        title="Clear keyword"
                        aria-label="Clear search keyword"
                      >
                        <FiX />
                      </button>
                    )}
                  </div>
                </div>

                <div className="gpi-field-wrap">
                  <label>LOCATION / CITY</label>
                  <GooglePlacesLocationInput
                    value={location}
                    onChange={(val) => setLocation(val)}
                    placeholder="Location / city (e.g. Chennai, Tamil Nadu, India)..."
                    disabled={isLoading}
                  />
                </div>

                <div className="gpi-field-wrap">
                  <label>COUNTRY</label>
                  <CountrySelectDropdown
                    value={proxyGeo.toLowerCase()}
                    onChange={(code) => setProxyGeo(code.toUpperCase())}
                    placeholder="Select country..."
                    headerTitle="Select Proxy Country"
                    disabled={isLoading}
                    returnUppercase={true}
                  />
                </div>
              </div>

              {/* Category Pills & Scrape Action Row */}
              <div className="gpi-scrape-actions">
                {isLoading && (
                  <button
                    type="button"
                    onClick={handleCancelSearch}
                    className="gpi-btn gpi-clear-btn"
                  >
                    <FiX />
                    <span>Cancel</span>
                  </button>
                )}
                {showClear && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="gpi-btn gpi-clear-btn"
                  >
                    <FiX />
                    <span>Clear</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => executeSearch(query, location, proxyGeo)}
                  disabled={isLoading || !query.trim() || !location.trim()}
                  className="gpi-btn gpi-btn-primary gpi-scrape-btn"
                >
                  {isLoading ? (
                    <>
                      <span className="gpi-spinner"></span>
                      <span>Extracting...</span>
                    </>
                  ) : (
                    <>
                      <FiZap />
                      <span>Extract Business Data</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* ================================================================== */}
          {/* INITIAL STATE: BEFORE USER CLICKS SCRAPE MAPS (NO STATIC OUTPUTS)  */}
          {/* ================================================================== */}
          {!hasSearched && !isLoading && (
            <>
              <div className="gpi-ready-state-card">
                <div className="gpi-ready-icon-wrap">
                  <FiCompass />
                </div>
                <h2 className="gpi-ready-title">Ready to Discover Local Businesses?</h2>
                <p className="gpi-ready-desc">
                  Enter your search keyword, target location, and preferred country proxy to begin extracting Google Maps data. Click <strong>Extract Business Data</strong> to unlock market intelligence charts, competitor benchmarks, coordinates, and live opening hours.
                </p>
              </div>

              <section className="gpi-how-works-section" aria-label="How it works">
                <h2 className="gpi-intel-h2">How it works</h2>
                <div className="gpi-three-col">
                  <div className="gpi-card gpi-step-card">
                    <div className="gpi-step-head">
                      <span>1</span>
                      <strong>Extract live business data</strong>
                    </div>
                    <p>
                      Fetch local businesses for any category, city, and country directly from our Google Places Search API with live ratings, reviews, hours, and GPS coordinates.
                    </p>
                  </div>
                  <div className="gpi-card gpi-step-card">
                    <div className="gpi-step-head">
                      <span>2</span>
                      <strong>Pick your situation</strong>
                    </div>
                    <p>
                      Entering a new market? Inspect entry difficulty and gaps. Running an existing business? Select yours to benchmark directly against rivals.
                    </p>
                  </div>
                  <div className="gpi-card gpi-step-card">
                    <div className="gpi-step-head">
                      <span>3</span>
                      <strong>Explore intelligence &amp; exports</strong>
                    </div>
                    <p>
                      Filter by category, rating, and hours across interactive charts, map pins, structured tables, and instant CSV/JSON exports.
                    </p>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* ================================================================== */}
          {/* LOADING STATE DURING LIVE SCRAPING                                 */}
          {/* ================================================================== */}
          {isLoading && (
            <div className="gpi-loading-state-card">
              <span className="gpi-spinner large"></span>
              <h3>Extracting Google Maps Local Pack Entities...</h3>
              <p>
                Dispatching spatial query for &quot;{query}&quot; in {location} across residential proxies.
              </p>
            </div>
          )}

          {/* ================================================================== */}
          {/* DYNAMIC OUTPUT SECTION: ONLY SHOWN AFTER CALLING API               */}
          {/* ================================================================== */}
          {hasSearched && apiResponse && (
            <section className="gpi-output-section" aria-label="Scraped Outputs">
              {/* Toolbar Strip with Views & Exports */}
              <div className="gpi-toolbar-strip">
                <div className="gpi-view-tabs">
                  <button
                    type="button"
                    onClick={() => setViewMode("split")}
                    className={`gpi-tab-btn ${viewMode === "split" ? "active" : ""}`}
                  >
                    <FiCompass style={{ marginRight: 6 }} />
                    <span className="gpi-tab-text-desktop">Page View</span>
                    <span className="gpi-tab-text-mobile">Page View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("matrix")}
                    className={`gpi-tab-btn ${viewMode === "matrix" ? "active" : ""}`}
                  >
                    <FiLayers style={{ marginRight: 6 }} />
                    <span className="gpi-tab-text-desktop">Data Table</span>
                    <span className="gpi-tab-text-mobile">Data Table</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("json")}
                    className={`gpi-tab-btn ${viewMode === "json" ? "active" : ""}`}
                  >
                    <FiCode style={{ marginRight: 6 }} />
                    <span className="gpi-tab-text-desktop">Raw JSON</span>
                    <span className="gpi-tab-text-mobile">Raw JSON</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setViewMode("intelligence")}
                    className={`gpi-tab-btn ${viewMode === "intelligence" ? "active" : ""}`}
                  >
                    <FiBarChart2 style={{ marginRight: 6 }} />
                    <span className="gpi-tab-text-desktop">Market Intelligence</span>
                    <span className="gpi-tab-text-mobile">Intelligence</span>
                  </button>
                </div>

                <div className="gpi-export-group">
                  <button type="button" onClick={handleExportCSV} className="gpi-export-btn">
                    <FiDownload /> Export CSV
                  </button>
                  <button type="button" onClick={handleExportJSON} className="gpi-export-btn">
                    <FiDownload /> Export JSON
                  </button>
                </div>
              </div>

              {/* Dynamic API Filter Bar */}
              <div className="gpi-filter-bar">
                <div className="gpi-filter-title">
                  <FiFilter />
                  <span>
                    Filter Results ({filteredPlaces.length}/{apiResponse.local_results.length})
                  </span>
                </div>

                <div className="gpi-filter-controls">
                  <div className="gpi-inline-search">
                    <FiSearch />
                    <input
                      type="text"
                      value={filterText}
                      onChange={(e) => setFilterText(e.target.value)}
                      placeholder="Filter by name, street, category..."
                      aria-label="Filter businesses"
                    />
                  </div>

                  <ModernSelect
                    value={filterCategory}
                    onChange={setFilterCategory}
                    ariaLabel="Filter by category"
                    className="gpi-ms-compact"
                    options={[
                      { value: "all", label: "All Categories" },
                      ...availableCategories.map((cat) => ({
                        value: cat,
                        label: cat,
                      })),
                    ]}
                  />

                  <ModernSelect
                    value={filterMinRating}
                    onChange={setFilterMinRating}
                    ariaLabel="Filter by minimum rating"
                    className="gpi-ms-compact"
                    options={[
                      { value: "all", label: "All Ratings" },
                      { value: "4.5", label: "4.5+ ★" },
                      { value: "4.0", label: "4.0+ ★" },
                      { value: "3.5", label: "3.5+ ★" },
                    ]}
                  />

                  <ModernSelect
                    value={filterHours}
                    onChange={setFilterHours}
                    ariaLabel="Filter by opening hours"
                    className="gpi-ms-compact"
                    options={[
                      { value: "all", label: "All Hours" },
                      { value: "open_now", label: "Open Now" },
                      { value: "open_late", label: "Open Late / 24h" },
                    ]}
                  />

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="gpi-reset-filters-btn"
                    >
                      <FiRotateCcw /> Reset
                    </button>
                  )}
                </div>
              </div>

              {/* ---------------------------------------------------------------- */}
              {/* TAB 0: MARKET INTELLIGENCE ANALYTICS VIEW                        */}
              {/* ---------------------------------------------------------------- */}
              {viewMode === "intelligence" && (
                <GooglePlacesAnalytics
                  places={filteredPlaces}
                  formatOpenStatus={formatOpenStatus}
                  onInspectPlace={(place) => {
                    setSelectedPlace(place);
                    setViewMode("split");
                  }}
                />
              )}

              {/* ---------------------------------------------------------------- */}
              {/* TAB 1: SPLIT INTELLIGENCE VIEW (MAP + INSPECTOR + CARDS LIST)    */}
              {/* ---------------------------------------------------------------- */}
              {viewMode === "split" && (
                <div className="gpi-split-layout">
                  {/* RIGHT COLUMN: SCRAPED LOCAL PACK RESULTS LIST */}
                  <div className="gpi-right-column">
                    {/* Status Bar */}
                    <div className="gpi-status-bar">
                      <div className="gpi-status-left">
                        Showing <strong>{filteredPlaces.length}</strong> scraped Google Maps local pack results
                      </div>
                      <div className="gpi-status-right">
                        <span className="gpi-status-dot">●</span> 200 OK
                        {currentLat !== null && currentLng !== null ? (
                          <span className="gpi-status-coords">
                            {" "}@{currentLat.toFixed(7)}, {currentLng.toFixed(7)}, {zoom}z
                          </span>
                        ) : null}
                      </div>
                    </div>

                    {/* Scraped Places Scroll List */}
                    <div className="gpi-places-scroll-list">
                      {filteredPlaces.length === 0 ? (
                        <div className="gpi-empty-list">
                          <FiSearch style={{ fontSize: 28, marginBottom: 8 }} />
                          <p>No places match the selected filters.</p>
                        </div>
                      ) : (
                        filteredPlaces.map((place, idx) => {
                          const isSelected = selectedPlace?.place_id === place.place_id;
                          return (
                            <article
                              key={place.place_id || idx}
                              onClick={() => setSelectedPlace(place)}
                              className={`gpi-list-card ${isSelected ? "selected" : ""}`}
                            >
                              <div className="gpi-list-thumb-wrap">
                                {place.thumbnail ? (
                                  <img
                                    src={place.thumbnail}
                                    alt={place.title}
                                    className="gpi-list-thumb"
                                    loading="lazy"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).style.display = "none";
                                    }}
                                  />
                                ) : (
                                  <div className="gpi-list-thumb-fallback">
                                    <FiMapPin />
                                  </div>
                                )}
                                <span className="gpi-list-rank">#{hasActiveFilters ? idx + 1 : (place.position ?? idx + 1)}</span>
                              </div>

                              <div className="gpi-list-content">
                                <div className="gpi-list-top-row">
                                  <h4 className="gpi-list-title">{place.title}</h4>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedPlace(place);
                                    }}
                                    className={`gpi-list-inspect-btn ${isSelected ? "active" : ""}`}
                                  >
                                    {isSelected ? "Selected ✓" : "Open ⬅"}
                                  </button>
                                </div>

                                <div className="gpi-list-meta-row">
                                  {place.rating !== null && place.rating !== undefined && (
                                    <span className="gpi-list-rating">
                                      <strong>{place.rating.toFixed(1)}</strong>
                                      <span className="gpi-stars">
                                        {"★".repeat(Math.round(place.rating))}
                                        {"☆".repeat(Math.max(0, 5 - Math.round(place.rating)))}
                                      </span>
                                      <small>({place.reviews || 0})</small>
                                    </span>
                                  )}
                                  {place.type && <span className="gpi-list-sep">·</span>}
                                  {place.type && <span className="gpi-list-category">{place.type}</span>}
                                  {place.price && <span className="gpi-list-price">· {place.price}</span>}
                                </div>

                                {place.address && (
                                  <div className="gpi-list-address">
                                    <FiMapPin />
                                    <span>{place.address}</span>
                                  </div>
                                )}

                                <div className="gpi-list-bottom-row">
                                  {(() => {
                                    const openLabel = formatOpenStatus(place);
                                    if (!openLabel) return null;
                                    return (
                                      <span
                                        className={`gpi-list-hours-badge ${openLabel.toLowerCase().includes("open") && !openLabel.toLowerCase().startsWith("closed")
                                          ? "open"
                                          : "closes"
                                          }`}
                                      >
                                        {openLabel}
                                      </span>
                                    );
                                  })()}
                                  {place.place_id ? (
                                    <code className="gpi-list-place-id">
                                      place_id: {place.place_id.length > 16 ? `${place.place_id.substring(0, 16)}...` : place.place_id}
                                    </code>
                                  ) : null}
                                </div>
                              </div>
                            </article>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* LEFT COLUMN: INTERACTIVE GOOGLE MAP + PLACE INSPECTOR */}
                  <div className="gpi-left-column">
                    {/* Real Google Maps Centered on Latitude, Longitude */}
                    <div className="gpi-map-card">
                      <div className="gpi-map-card-header">
                        <div className="gpi-map-header-left">
                          <FiCompass className="gpi-map-icon" />
                          <span className="gpi-map-title">Interactive Map Tracker</span>
                          <span className="gpi-map-coord-badge">
                            {currentLat !== null && currentLng !== null
                              ? `${currentLat.toFixed(7)}, ${currentLng.toFixed(7)}`
                              : selectedPlace?.address || location}
                          </span>
                        </div>

                        <div className="gpi-map-header-right">
                          <div className="gpi-zoom-controls">
                            <button
                              type="button"
                              onClick={() => setZoom((z) => Math.max(10, z - 1))}
                              className="gpi-zoom-btn"
                              title="Zoom out"
                            >
                              −
                            </button>
                            <span className="gpi-zoom-level">{zoom}z</span>
                            <button
                              type="button"
                              onClick={() => setZoom((z) => Math.min(20, z + 1))}
                              className="gpi-zoom-btn"
                              title="Zoom in"
                            >
                              +
                            </button>
                          </div>

                          <a
                            href={mapsExternalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="gpi-map-ext-btn"
                            title="Open in Google Maps"
                          >
                            <span>Google Maps</span>
                            <FiExternalLink />
                          </a>
                        </div>
                      </div>

                      {/* Google Maps Embed iframe */}
                      <div className="gpi-map-viewport">
                        <iframe
                          key={`${mapQueryParam}-${zoom}`}
                          title="Google Maps Location View"
                          src={`https://maps.google.com/maps?q=${mapQueryParam}&hl=en&z=${zoom}&output=embed`}
                          className="gpi-map-iframe"
                          loading="lazy"
                        />
                      </div>

                      <div className="gpi-map-footer">
                        <span className="gpi-map-geo-label">
                          GEO: {location.toUpperCase()} · {proxyGeo}
                        </span>
                        <span className="gpi-map-radius-label">
                          TARGET: {selectedPlace?.title || "SELECTED PLACE"}
                        </span>
                      </div>
                    </div>

                    {/* Selected Place Detailed Inspector */}
                    <div className="gpi-inspector-card">
                      <div className="gpi-inspector-hero">
                        {selectedPlace?.thumbnail ? (
                          <img
                            key={selectedPlace.thumbnail}
                            src={getHighResThumbnailUrl(selectedPlace.thumbnail)}
                            alt={selectedPlace.title}
                            className={`gpi-inspector-bg-img ${isLowResThumb ? "contain" : ""}`}
                            onLoad={(e) => {
                              if (e.currentTarget.naturalWidth > 0 && e.currentTarget.naturalWidth < 250) {
                                setIsLowResThumb(true);
                              }
                            }}
                            onError={(e) => {
                              const img = e.currentTarget;
                              if (!img.dataset.fallbackApplied && selectedPlace?.thumbnail && img.src !== selectedPlace.thumbnail) {
                                img.dataset.fallbackApplied = "true";
                                img.src = selectedPlace.thumbnail;
                              }
                            }}
                          />
                        ) : (
                          <div className="gpi-inspector-gradient-bg" />
                        )}
                      </div>

                      {/* Address & GPS Row */}
                      <div className="gpi-inspector-address-row">
                        <div className="gpi-insp-address">
                          <FiMapPin />
                          <span>{selectedPlace?.address}</span>
                        </div>
                        {selectedPlace?.gps_coordinates && (
                          <div className="gpi-insp-coords">
                            <span>
                              {selectedPlace.gps_coordinates.latitude.toFixed(7)},{" "}
                              {selectedPlace.gps_coordinates.longitude.toFixed(7)}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Google Maps Identifiers (Click to copy) */}
                      <div className="gpi-identifiers-section">
                        <div className="gpi-ident-title">GOOGLE MAPS IDENTIFIERS (CLICK TO COPY)</div>
                        <div className="gpi-ident-grid">
                          <button
                            type="button"
                            onClick={() => copyText(selectedPlace?.place_id || "", "PLACE_ID")}
                            className="gpi-ident-box"
                            title="Click to copy PLACE_ID"
                          >
                            <span className="gpi-ident-name">PLACE_ID</span>
                            <div className="gpi-ident-val-row">
                              <code>{selectedPlace?.place_id}</code>
                              <FiCopy />
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => copyText(selectedPlace?.data_cid || "", "DATA_CID")}
                            className="gpi-ident-box"
                            title="Click to copy DATA_CID"
                          >
                            <span className="gpi-ident-name">DATA_CID</span>
                            <div className="gpi-ident-val-row">
                              <code>{selectedPlace?.data_cid || "N/A"}</code>
                              <FiCopy />
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => copyText(selectedPlace?.data_id || "", "DATA_ID")}
                            className="gpi-ident-box"
                            title="Click to copy DATA_ID"
                          >
                            <span className="gpi-ident-name">DATA_ID</span>
                            <div className="gpi-ident-val-row">
                              <code>{selectedPlace?.data_id || "N/A"}</code>
                              <FiCopy />
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => copyText(selectedPlace?.provider_id || "", "PROVIDER_ID")}
                            className="gpi-ident-box"
                            title="Click to copy PROVIDER_ID"
                          >
                            <span className="gpi-ident-name">PROVIDER_ID</span>
                            <div className="gpi-ident-val-row">
                              <code>{selectedPlace?.provider_id || "N/A"}</code>
                              <FiCopy />
                            </div>
                          </button>
                        </div>
                      </div>

                      {/* Tabs: Formatted Details vs Raw JSON Node */}
                      <div className="gpi-inspector-tabs-row">
                        <div className="gpi-inspector-tabs">
                          <button
                            type="button"
                            onClick={() => setInspectorTab("formatted")}
                            className={`gpi-insp-tab ${inspectorTab === "formatted" ? "active" : ""}`}
                          >
                            Formatted Details
                          </button>
                          <button
                            type="button"
                            onClick={() => setInspectorTab("raw")}
                            className={`gpi-insp-tab ${inspectorTab === "raw" ? "active" : ""}`}
                          >
                            Raw JSON Node
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            copyText(
                              JSON.stringify(
                                (selectedPlace && rawNodeMap.get(selectedPlace)) ?? selectedPlace,
                                null,
                                2,
                              ),
                              "Place JSON",
                            )
                          }
                          className="gpi-copy-json-btn"
                        >
                          <FiCopy /> Copy JSON
                        </button>
                      </div>

                      {/* Tab 1: Formatted Key/Value Table */}
                      {inspectorTab === "formatted" ? (
                        <div className="gpi-formatted-table-wrap">
                          <table className="gpi-formatted-table">
                            <tbody>
                              <tr>
                                <td className="key">Position</td>
                                <td className="val">{selectedPlace?.position ?? "N/A"}</td>
                              </tr>
                              <tr>
                                <td className="key">Title</td>
                                <td className="val">{selectedPlace?.title}</td>
                              </tr>
                              <tr>
                                <td className="key">Rating</td>
                                <td className="val">
                                  {selectedPlace?.rating
                                    ? `${selectedPlace.rating} (${selectedPlace.reviews || 0} reviews)`
                                    : "N/A"}
                                </td>
                              </tr>
                              {/* <tr>
                                <td className="key">price</td>
                                <td className="val">{selectedPlace?.price || "null"}</td>
                              </tr> */}
                              <tr>
                                <td className="key">Type</td>
                                <td className="val">{selectedPlace?.type || "N/A"}</td>
                              </tr>
                              <tr>
                                <td className="key">Address</td>
                                <td className="val">{selectedPlace?.address || "N/A"}</td>
                              </tr>
                              {/* <tr>
                                <td className="key">Phone</td>
                                <td className="val">{selectedPlace?.phone ?? "N/A"}</td>
                              </tr> */}
                              <tr>
                                <td className="key">Open_State</td>
                                <td className="val">{formatOpenStatus(selectedPlace) || selectedPlace?.open_state || "N/A"}</td>
                              </tr>
                              {selectedPlace?.opening_time && (
                                <tr>
                                  <td className="key">Opening_Time</td>
                                  <td className="val">{selectedPlace.opening_time}</td>
                                </tr>
                              )}
                              {selectedPlace?.closing_time && (
                                <tr>
                                  <td className="key">Closing_Time</td>
                                  <td className="val">{selectedPlace.closing_time}</td>
                                </tr>
                              )}
                              <tr>
                                <td className="key">Gps_Coordinates</td>
                                <td className="val">
                                  {selectedPlace?.gps_coordinates
                                    ? `lat: ${selectedPlace.gps_coordinates.latitude}, lng: ${selectedPlace.gps_coordinates.longitude}`
                                    : "N/A"}
                                </td>
                              </tr>
                              {/* <tr>
                                <td className="key">thumbnail</td>
                                <td className="val">
                                  {selectedPlace?.thumbnail ? selectedPlace.thumbnail : '"" (empty in raw payload)'}
                                </td>
                              </tr> */}
                              {/* <tr>
                                <td className="key">service_options</td>
                                <td className="val">
                                  {JSON.stringify(selectedPlace?.service_options || {})}
                                </td>
                              </tr> */}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <pre className="gpi-inspector-raw-json">
                          {JSON.stringify(
                            (selectedPlace && rawNodeMap.get(selectedPlace)) ?? selectedPlace,
                            null,
                            2,
                          )}
                        </pre>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ---------------------------------------------------------------- */}
              {/* TAB 2: STRUCTURED DATA MATRIX VIEW                               */}
              {/* ---------------------------------------------------------------- */}
              {viewMode === "matrix" && (
                <div className="gpi-card" style={{ marginTop: 20 }}>
                  <div className="gpi-table-wrap">
                    <table className="gpi-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Business Title</th>
                          <th>Category</th>
                          <th>Rating</th>
                          <th>Address</th>
                          <th>Hours</th>
                          <th>Coordinates</th>
                          <th>Total Reviews</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPlaces.length === 0 ? (
                          <tr>
                            <td colSpan={8} style={{ textAlign: "center", padding: 24 }}>
                              No places match the selected filters.
                            </td>
                          </tr>
                        ) : (
                          filteredPlaces.map((p, idx) => (
                            <tr key={p.place_id || idx}>
                              <td>
                                <strong>{idx + 1}</strong>
                              </td>
                              <td style={{ fontWeight: 700, color: "var(--gpi-ink)" }}>{p.title}</td>
                              <td>
                                <span className="gpi-hero-pill type">{p.type || 'N/A'}</span>
                              </td>
                              <td>
                                ★ {p.rating?.toFixed(1) || "—"}{" "}
                              </td>
                              <td>{p.address || "—"}</td>
                              <td>{formatOpenStatus(p) || "—"}</td>
                              <td>
                                {p.gps_coordinates ? (
                                  <code>
                                    {p.gps_coordinates.latitude.toFixed(4)},{" "}
                                    {p.gps_coordinates.longitude.toFixed(4)}
                                  </code>
                                ) : (
                                  "—"
                                )}
                              </td>
                              <td>{p.reviews}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ---------------------------------------------------------------- */}
              {/* TAB 3: RAW JSON VIEW                                             */}
              {/* ---------------------------------------------------------------- */}
              {viewMode === "json" && (
                <div className="gpi-card" style={{ marginTop: 20 }}>
                  <div className="gpi-json-box">
                    <div className="gpi-json-actions-bar">
                      <span className="gpi-json-title">
                        <FiCode style={{ marginRight: 6 }} /> Full API Response Payload (
                        {filteredPlaces.length} entities)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(JSON.stringify(rawJsonPayload, null, 2), "Full API Response")
                        }
                        className="gpi-copy-json-btn"
                        style={{ padding: "6px 12px", fontSize: "12px", display: "flex", gap: "5px" }}
                      >
                        <FiCopy /> Copy JSON
                      </button>
                    </div>
                    <pre className="gpi-json-viewer">
                      {JSON.stringify(rawJsonPayload, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
