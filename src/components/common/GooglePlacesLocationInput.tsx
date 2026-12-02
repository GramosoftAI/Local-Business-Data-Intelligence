import { useEffect, useRef, useState, useMemo, type CSSProperties, type KeyboardEvent } from "react";
import { FiMapPin, FiX, FiCheck, FiNavigation, FiLoader } from "react-icons/fi";

declare global {
  interface Window {
    google?: any;
    __googlePlacesScriptLoading?: Promise<void>;
    gm_authFailure?: () => void;
  }
}

// Suppress unhandled Google Maps auth alert popups for domain-restricted keys
if (typeof window !== "undefined") {
  window.gm_authFailure = () => {
    // Suppress console alerts on unauthorized development hosts
  };
}

function loadGooglePlacesScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.google?.maps?.places) return Promise.resolve();
  if (window.__googlePlacesScriptLoading) return window.__googlePlacesScriptLoading;

  window.__googlePlacesScriptLoading = new Promise((resolve) => {
    const existing = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existing) {
      existing.addEventListener("load", () => resolve());
      return;
    }
    const script = document.createElement("script");
    script.src = "https://maps.googleapis.com/maps/api/js?key=AIzaSyB41DRUbKWJHPxaFjMAwdrzWzbVKartNGg&libraries=places&loading=async";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => resolve();
    document.head.appendChild(script);
  });

  return window.__googlePlacesScriptLoading;
}

export interface LocationSuggestion {
  name: string;
  secondary: string;
  full: string;
}

const POPULAR_LOCATIONS: LocationSuggestion[] = [
  // Chennai & Tamil Nadu
  { name: "Anna Nagar", secondary: "Chennai, Tamil Nadu, India", full: "Anna Nagar, Chennai, Tamil Nadu, India" },
  { name: "Shanthi Colony, Anna Nagar", secondary: "Chennai, Tamil Nadu, India", full: "Shanthi Colony, Anna Nagar, Chennai, Tamil Nadu, India" },
  { name: "Anna Nagar East", secondary: "Chennai, Tamil Nadu, India", full: "Anna Nagar East, Chennai, Tamil Nadu, India" },
  { name: "Anna Nagar West", secondary: "Chennai, Tamil Nadu, India", full: "Anna Nagar West, Chennai, Tamil Nadu, India" },
  { name: "T. Nagar (Thyagaraya Nagar)", secondary: "Chennai, Tamil Nadu, India", full: "T. Nagar, Chennai, Tamil Nadu, India" },
  { name: "Adyar", secondary: "Chennai, Tamil Nadu, India", full: "Adyar, Chennai, Tamil Nadu, India" },
  { name: "Velachery", secondary: "Chennai, Tamil Nadu, India", full: "Velachery, Chennai, Tamil Nadu, India" },
  { name: "Nungambakkam", secondary: "Chennai, Tamil Nadu, India", full: "Nungambakkam, Chennai, Tamil Nadu, India" },
  { name: "Mylapore", secondary: "Chennai, Tamil Nadu, India", full: "Mylapore, Chennai, Tamil Nadu, India" },
  { name: "Guindy", secondary: "Chennai, Tamil Nadu, India", full: "Guindy, Chennai, Tamil Nadu, India" },
  { name: "Kilpauk", secondary: "Chennai, Tamil Nadu, India", full: "Kilpauk, Chennai, Tamil Nadu, India" },
  { name: "Vadapalani", secondary: "Chennai, Tamil Nadu, India", full: "Vadapalani, Chennai, Tamil Nadu, India" },
  { name: "OMR (Old Mahabalipuram Rd)", secondary: "Chennai, Tamil Nadu, India", full: "OMR, Chennai, Tamil Nadu, India" },
  { name: "ECR (East Coast Road)", secondary: "Chennai, Tamil Nadu, India", full: "ECR, Chennai, Tamil Nadu, India" },
  { name: "Porur", secondary: "Chennai, Tamil Nadu, India", full: "Porur, Chennai, Tamil Nadu, India" },
  { name: "Tambaram", secondary: "Chennai, Tamil Nadu, India", full: "Tambaram, Chennai, Tamil Nadu, India" },
  { name: "Alwarpet", secondary: "Chennai, Tamil Nadu, India", full: "Alwarpet, Chennai, Tamil Nadu, India" },
  { name: "Besant Nagar", secondary: "Chennai, Tamil Nadu, India", full: "Besant Nagar, Chennai, Tamil Nadu, India" },
  { name: "Kodambakkam", secondary: "Chennai, Tamil Nadu, India", full: "Kodambakkam, Chennai, Tamil Nadu, India" },
  { name: "Ashok Nagar", secondary: "Chennai, Tamil Nadu, India", full: "Ashok Nagar, Chennai, Tamil Nadu, India" },
  { name: "Egmore", secondary: "Chennai, Tamil Nadu, India", full: "Egmore, Chennai, Tamil Nadu, India" },
  { name: "Royapettah", secondary: "Chennai, Tamil Nadu, India", full: "Royapettah, Chennai, Tamil Nadu, India" },
  { name: "Thiruvanmiyur", secondary: "Chennai, Tamil Nadu, India", full: "Thiruvanmiyur, Chennai, Tamil Nadu, India" },
  { name: "Perambur", secondary: "Chennai, Tamil Nadu, India", full: "Perambur, Chennai, Tamil Nadu, India" },
  { name: "Ambattur", secondary: "Chennai, Tamil Nadu, India", full: "Ambattur, Chennai, Tamil Nadu, India" },
  { name: "Chennai", secondary: "Tamil Nadu, India", full: "Chennai, Tamil Nadu, India" },
  { name: "Coimbatore", secondary: "Tamil Nadu, India", full: "Coimbatore, Tamil Nadu, India" },
  { name: "Madurai", secondary: "Tamil Nadu, India", full: "Madurai, Tamil Nadu, India" },
  { name: "Tiruchirappalli (Trichy)", secondary: "Tamil Nadu, India", full: "Tiruchirappalli, Tamil Nadu, India" },
  { name: "Salem", secondary: "Tamil Nadu, India", full: "Salem, Tamil Nadu, India" },

  // Mumbai & Maharashtra
  { name: "Bandra West", secondary: "Mumbai, Maharashtra, India", full: "Bandra West, Mumbai, Maharashtra, India" },
  { name: "Bandra East", secondary: "Mumbai, Maharashtra, India", full: "Bandra East, Mumbai, Maharashtra, India" },
  { name: "Andheri West", secondary: "Mumbai, Maharashtra, India", full: "Andheri West, Mumbai, Maharashtra, India" },
  { name: "Andheri East", secondary: "Mumbai, Maharashtra, India", full: "Andheri East, Mumbai, Maharashtra, India" },
  { name: "Juhu", secondary: "Mumbai, Maharashtra, India", full: "Juhu, Mumbai, Maharashtra, India" },
  { name: "Powai", secondary: "Mumbai, Maharashtra, India", full: "Powai, Mumbai, Maharashtra, India" },
  { name: "Colaba", secondary: "Mumbai, Maharashtra, India", full: "Colaba, Mumbai, Maharashtra, India" },
  { name: "Dadar", secondary: "Mumbai, Maharashtra, India", full: "Dadar, Mumbai, Maharashtra, India" },
  { name: "Worli", secondary: "Mumbai, Maharashtra, India", full: "Worli, Mumbai, Maharashtra, India" },
  { name: "Thane", secondary: "Maharashtra, India", full: "Thane, Maharashtra, India" },
  { name: "Navi Mumbai", secondary: "Maharashtra, India", full: "Navi Mumbai, Maharashtra, India" },
  { name: "Borivali", secondary: "Mumbai, Maharashtra, India", full: "Borivali, Mumbai, Maharashtra, India" },
  { name: "Malad West", secondary: "Mumbai, Maharashtra, India", full: "Malad West, Mumbai, Maharashtra, India" },
  { name: "Mumbai", secondary: "Maharashtra, India", full: "Mumbai, Maharashtra, India" },
  { name: "Pune", secondary: "Maharashtra, India", full: "Pune, Maharashtra, India" },
  { name: "Koregaon Park", secondary: "Pune, Maharashtra, India", full: "Koregaon Park, Pune, Maharashtra, India" },
  { name: "Hinjewadi", secondary: "Pune, Maharashtra, India", full: "Hinjewadi, Pune, Maharashtra, India" },
  { name: "Viman Nagar", secondary: "Pune, Maharashtra, India", full: "Viman Nagar, Pune, Maharashtra, India" },

  // Delhi NCR
  { name: "Connaught Place", secondary: "New Delhi, Delhi, India", full: "Connaught Place, New Delhi, Delhi, India" },
  { name: "Hauz Khas", secondary: "New Delhi, Delhi, India", full: "Hauz Khas, New Delhi, Delhi, India" },
  { name: "South Extension", secondary: "New Delhi, Delhi, India", full: "South Extension, New Delhi, Delhi, India" },
  { name: "Saket", secondary: "New Delhi, Delhi, India", full: "Saket, New Delhi, Delhi, India" },
  { name: "Cyber Hub, DLF Phase 2", secondary: "Gurugram, Haryana, India", full: "Cyber Hub, DLF Phase 2, Gurugram, Haryana, India" },
  { name: "Gurugram (Gurgaon)", secondary: "Haryana, India", full: "Gurugram, Haryana, India" },
  { name: "Noida Sector 18", secondary: "Noida, Uttar Pradesh, India", full: "Noida Sector 18, Noida, Uttar Pradesh, India" },
  { name: "Noida", secondary: "Uttar Pradesh, India", full: "Noida, Uttar Pradesh, India" },
  { name: "Karol Bagh", secondary: "New Delhi, Delhi, India", full: "Karol Bagh, New Delhi, Delhi, India" },
  { name: "Lajpat Nagar", secondary: "New Delhi, Delhi, India", full: "Lajpat Nagar, New Delhi, Delhi, India" },
  { name: "Dwarka", secondary: "New Delhi, Delhi, India", full: "Dwarka, New Delhi, Delhi, India" },
  { name: "New Delhi", secondary: "Delhi, India", full: "New Delhi, Delhi, India" },

  // Bangalore & Karnataka
  { name: "Indiranagar", secondary: "Bengaluru, Karnataka, India", full: "Indiranagar, Bengaluru, Karnataka, India" },
  { name: "Koramangala", secondary: "Bengaluru, Karnataka, India", full: "Koramangala, Bengaluru, Karnataka, India" },
  { name: "Whitefield", secondary: "Bengaluru, Karnataka, India", full: "Whitefield, Bengaluru, Karnataka, India" },
  { name: "HSR Layout", secondary: "Bengaluru, Karnataka, India", full: "HSR Layout, Bengaluru, Karnataka, India" },
  { name: "MG Road", secondary: "Bengaluru, Karnataka, India", full: "MG Road, Bengaluru, Karnataka, India" },
  { name: "Jayanagar", secondary: "Bengaluru, Karnataka, India", full: "Jayanagar, Bengaluru, Karnataka, India" },
  { name: "Electronic City", secondary: "Bengaluru, Karnataka, India", full: "Electronic City, Bengaluru, Karnataka, India" },
  { name: "Bellandur", secondary: "Bengaluru, Karnataka, India", full: "Bellandur, Bengaluru, Karnataka, India" },
  { name: "Marathahalli", secondary: "Bengaluru, Karnataka, India", full: "Marathahalli, Bengaluru, Karnataka, India" },
  { name: "Bengaluru (Bangalore)", secondary: "Karnataka, India", full: "Bengaluru, Karnataka, India" },

  // Hyderabad & Telangana
  { name: "Hitec City", secondary: "Hyderabad, Telangana, India", full: "Hitec City, Hyderabad, Telangana, India" },
  { name: "Gachibowli", secondary: "Hyderabad, Telangana, India", full: "Gachibowli, Hyderabad, Telangana, India" },
  { name: "Banjara Hills", secondary: "Hyderabad, Telangana, India", full: "Banjara Hills, Hyderabad, Telangana, India" },
  { name: "Jubilee Hills", secondary: "Hyderabad, Telangana, India", full: "Jubilee Hills, Hyderabad, Telangana, India" },
  { name: "Madhapur", secondary: "Hyderabad, Telangana, India", full: "Madhapur, Hyderabad, Telangana, India" },
  { name: "Kondapur", secondary: "Hyderabad, Telangana, India", full: "Kondapur, Hyderabad, Telangana, India" },
  { name: "Hyderabad", secondary: "Telangana, India", full: "Hyderabad, Telangana, India" },

  // Kolkata, Ahmedabad, and other major Indian cities
  { name: "Park Street", secondary: "Kolkata, West Bengal, India", full: "Park Street, Kolkata, West Bengal, India" },
  { name: "Salt Lake Sector V", secondary: "Kolkata, West Bengal, India", full: "Salt Lake Sector V, Kolkata, West Bengal, India" },
  { name: "New Town", secondary: "Kolkata, West Bengal, India", full: "New Town, Kolkata, West Bengal, India" },
  { name: "Kolkata", secondary: "West Bengal, India", full: "Kolkata, West Bengal, India" },
  { name: "Ahmedabad", secondary: "Gujarat, India", full: "Ahmedabad, Gujarat, India" },
  { name: "Jaipur", secondary: "Rajasthan, India", full: "Jaipur, Rajasthan, India" },
  { name: "Chandigarh", secondary: "India", full: "Chandigarh, India" },
  { name: "Kochi", secondary: "Kerala, India", full: "Kochi, Kerala, India" },
  { name: "Lucknow", secondary: "Uttar Pradesh, India", full: "Lucknow, Uttar Pradesh, India" },
  { name: "Indore", secondary: "Madhya Pradesh, India", full: "Indore, Madhya Pradesh, India" },
  { name: "Visakhapatnam", secondary: "Andhra Pradesh, India", full: "Visakhapatnam, Andhra Pradesh, India" },

  // International Metros
  { name: "New York", secondary: "NY, United States", full: "New York, NY, USA" },
  { name: "Manhattan", secondary: "New York, NY, USA", full: "Manhattan, New York, NY, USA" },
  { name: "Brooklyn", secondary: "New York, NY, USA", full: "Brooklyn, New York, NY, USA" },
  { name: "San Francisco", secondary: "CA, United States", full: "San Francisco, CA, USA" },
  { name: "Los Angeles", secondary: "CA, United States", full: "Los Angeles, CA, USA" },
  { name: "Chicago", secondary: "IL, United States", full: "Chicago, IL, USA" },
  { name: "London", secondary: "Greater London, United Kingdom", full: "London, UK" },
  { name: "Westminster", secondary: "London, United Kingdom", full: "Westminster, London, UK" },
  { name: "Dubai", secondary: "United Arab Emirates", full: "Dubai, United Arab Emirates" },
  { name: "Downtown Dubai", secondary: "Dubai, United Arab Emirates", full: "Downtown Dubai, Dubai, UAE" },
  { name: "Singapore", secondary: "Singapore", full: "Singapore" },
  { name: "Toronto", secondary: "ON, Canada", full: "Toronto, ON, Canada" },
  { name: "Sydney", secondary: "NSW, Australia", full: "Sydney, NSW, Australia" },
  { name: "Tokyo", secondary: "Japan", full: "Tokyo, Japan" },
  { name: "Paris", secondary: "France", full: "Paris, France" },
  { name: "Berlin", secondary: "Germany", full: "Berlin, Germany" },
];

export interface GooglePlacesLocationInputProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  style?: CSSProperties;
  disabled?: boolean;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  autoFocus?: boolean;
  id?: string;
}

export default function GooglePlacesLocationInput({
  value,
  onChange,
  placeholder = "Enter location e.g. Anna Nagar, Chennai",
  className = "",
  style,
  disabled = false,
  onKeyDown,
  autoFocus = false,
  id,
}: GooglePlacesLocationInputProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isFocused, setIsFocused] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [liveSuggestions, setLiveSuggestions] = useState<LocationSuggestion[]>([]);

  useEffect(() => {
    loadGooglePlacesScript();
  }, []);

  // Fetch real-time live places & streets worldwide (Photon / OpenStreetMap + Google Places AutocompleteService)
  useEffect(() => {
    const query = (value || "").trim();
    if (!query || query.length < 2) {
      setLiveSuggestions([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const abortController = new AbortController();

    const fetchTimer = setTimeout(async () => {
      const results: LocationSuggestion[] = [];
      const seen = new Set<string>();

      // 1. Try Google Places AutocompleteService in JS if active
      if (typeof window !== "undefined" && window.google?.maps?.places?.AutocompleteService) {
        try {
          const gService = new window.google.maps.places.AutocompleteService();
          gService.getPlacePredictions(
            { input: query },
            (predictions: any[], status: any) => {
              if (status === "OK" && Array.isArray(predictions)) {
                predictions.slice(0, 8).forEach((p) => {
                  const name = p.structured_formatting?.main_text || p.description;
                  const secondary = p.structured_formatting?.secondary_text || "";
                  const full = p.description;
                  const key = full.toLowerCase();
                  if (!seen.has(key)) {
                    seen.add(key);
                    results.push({ name, secondary, full });
                  }
                });
              }
            }
          );
        } catch {
          // ignore
        }
      }

      // 2. Fetch live real-time places, streets, avenues, landmarks & cities
      try {
        const response = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=10`,
          { signal: abortController.signal }
        );
        if (response.ok) {
          const json = await response.json();
          if (json && Array.isArray(json.features)) {
            for (const feature of json.features) {
              const p = feature.properties || {};
              const name = p.name || p.street || p.district || p.city || p.locality;
              if (!name) continue;

              const parts: string[] = [];
              if (p.street && p.street !== name) parts.push(p.street);
              if (p.locality && p.locality !== name && !parts.includes(p.locality)) parts.push(p.locality);
              if (p.district && p.district !== name && !parts.includes(p.district)) parts.push(p.district);
              if (p.city && p.city !== name && !parts.includes(p.city)) parts.push(p.city);
              if (p.state && p.state !== name && !parts.includes(p.state)) parts.push(p.state);
              if (p.country && p.country !== name && !parts.includes(p.country)) parts.push(p.country);

              const secondary = parts.slice(0, 4).join(", ");
              const full = secondary ? `${name}, ${secondary}` : name;
              const key = full.toLowerCase();

              if (!seen.has(key)) {
                seen.add(key);
                results.push({ name, secondary, full });
              }
            }
          }
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          // Fallback gracefully
        }
      }

      setLiveSuggestions(results);
      setIsSearching(false);
    }, 160);

    return () => {
      clearTimeout(fetchTimer);
      abortController.abort();
    };
  }, [value]);

  // Combine live results with local fast matches
  const suggestions = useMemo(() => {
    const query = (value || "").trim().toLowerCase();

    // If live search returned results, use them
    if (liveSuggestions.length > 0) {
      return liveSuggestions.slice(0, 8);
    }

    if (!query) {
      // Default top suggestions when focused with empty query
      return POPULAR_LOCATIONS.slice(0, 6);
    }

    const queryWords = query.split(/\s+/).filter(Boolean);
    const localMatches = POPULAR_LOCATIONS.filter((item) => {
      const target = `${item.name} ${item.secondary} ${item.full}`.toLowerCase();
      return queryWords.every((word) => target.includes(word));
    }).slice(0, 6);

    return localMatches;
  }, [value, liveSuggestions]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelectSuggestion = (suggestion: LocationSuggestion) => {
    onChange(suggestion.full || suggestion.name);
    setIsOpen(false);
    setHighlightedIndex(-1);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (isOpen && suggestions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
        return;
      }
      if (e.key === "Enter" && highlightedIndex >= 0 && highlightedIndex < suggestions.length) {
        e.preventDefault();
        handleSelectSuggestion(suggestions[highlightedIndex]);
        return;
      }
      if (e.key === "Escape") {
        setIsOpen(false);
        return;
      }
    }

    if (onKeyDown) {
      onKeyDown(e);
    }
  };

  return (
    <div ref={containerRef} className="relative flex items-center w-full">
      {/* Location Pin Icon */}
      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-500 pointer-events-none flex items-center z-10">
        <FiMapPin className="w-4 h-4" />
      </div>

      {/* 100% Freely Editable Native Input */}
      <input
        ref={inputRef}
        id={id}
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
          setHighlightedIndex(-1);
        }}
        onFocus={() => {
          if (disabled) return;
          setIsFocused(true);
          setIsOpen(true);
        }}
        onBlur={() => {
          setIsFocused(false);
        }}
        placeholder={placeholder}
        disabled={disabled}
        onKeyDown={handleInputKeyDown}
        autoFocus={autoFocus}
        autoComplete="off"
        style={{
          backgroundImage: "none",
          ...style,
        }}
        className={`w-full pl-10 pr-9 h-[42px] min-h-[42px] max-h-[42px] rounded-xl bg-[var(--bg-page)] border text-sm text-[var(--text-primary)] placeholder-slate-400 focus:outline-none transition-all font-sans disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-slate-100 dark:disabled:bg-slate-800/50 shadow-xs ${
          isFocused ? "border-[var(--primary)] ring-2 ring-[var(--primary)]/20" : "border-[var(--border-color)]"
        } ${className}`}
      />

      {/* Loading Spinner / Clear Button */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 z-10">
        {isSearching && (
          <FiLoader className="w-3.5 h-3.5 text-[var(--primary)] animate-spin" title="Searching live places..." />
        )}
        {value && !disabled && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              setIsOpen(true);
              if (inputRef.current) inputRef.current.focus();
            }}
            className="text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-200/50 transition-colors cursor-pointer"
            title="Clear location"
          >
            <FiX className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Autocomplete Suggestions Dropdown Overlay */}
      {isOpen && (suggestions.length > 0 || isSearching) && !disabled && (
        <div
          className="absolute left-0 right-0 top-full mt-1.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-2xl overflow-hidden"
          style={{
            zIndex: 9999,
            maxHeight: "270px",
            overflowY: "auto",
          }}
        >
          <div className="px-3.5 py-1.5 bg-[var(--bg-page)]/90 border-b border-[var(--border-color)] flex items-center justify-between text-[11px] text-[var(--text-secondary)] font-semibold">
            <span className="flex items-center gap-1.5 text-[var(--primary)]">
              <FiNavigation className="w-3 h-3" />
              {isSearching ? "Searching live places & streets..." : "Live Place Suggestions"}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">Global Coverage</span>
          </div>

          <div className="py-1">
            {suggestions.map((item, index) => {
              const isSelected = index === highlightedIndex;
              return (
                <button
                  key={`${item.full}-${index}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault(); // Prevent input onBlur before click registers
                    handleSelectSuggestion(item);
                  }}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  className={`w-full text-left px-3.5 py-2.5 flex items-start gap-2.5 transition-colors cursor-pointer ${
                    isSelected ? "bg-[var(--primary)]/10 text-[var(--primary)]" : "hover:bg-[var(--bg-page)] text-[var(--text-primary)]"
                  }`}
                >
                  <div className="mt-0.5 text-orange-500 shrink-0">
                    <FiMapPin className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold truncate flex items-center gap-1.5">
                      <span>{item.name}</span>
                      {value && item.full.toLowerCase() === value.toLowerCase() && (
                        <span className="text-emerald-500 text-[10px] font-bold">
                          <FiCheck className="inline w-3 h-3" />
                        </span>
                      )}
                    </div>
                    {item.secondary && (
                      <div className="text-[11px] text-[var(--text-secondary)] truncate">
                        {item.secondary}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
