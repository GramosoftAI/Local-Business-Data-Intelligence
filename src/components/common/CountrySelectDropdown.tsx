import React, { useState, useRef, useEffect, useMemo } from "react";
import { FiChevronDown, FiSearch, FiCheck, FiGlobe, FiX } from "react-icons/fi";
import emojiFlags from "emoji-flags";
import { countries as countryData } from "country-data-list";

export interface CountryItem {
  code: string;
  name: string;
  flag: string;
}

// Full sorted country list with emoji flags and country names (251 supported countries matching ProxyPopup)
const ALL_COUNTRIES_LIST: CountryItem[] = [
  { code: "default", name: "Default", flag: "🌐" },
  ...Object.keys(countryData)
    .filter(
      (key) =>
        key.length === 2 &&
        (((countryData as any)[key]?.status === "assigned") ||
          ((countryData as any)[key]?.status === "user assigned"))
    )
    .map((key) => {
      let flag = "🌐";
      try {
        const countryObj = emojiFlags.countryCode(key);
        if (countryObj && countryObj.emoji) flag = countryObj.emoji;
      } catch {}
      return {
        code: key.toLowerCase(),
        name: (countryData as any)[key]?.name || key,
        flag,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name)),
];

interface CountrySelectDropdownProps {
  value: string;
  onChange: (code: string) => void;
  options?: string[]; // Optional subset of country codes (case-insensitive)
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  headerTitle?: string;
  returnUppercase?: boolean;
}

export const CountrySelectDropdown: React.FC<CountrySelectDropdownProps> = ({
  value,
  onChange,
  options,
  placeholder = "Select country or location...",
  disabled = false,
  className = "",
  headerTitle = "Available Regional Locations",
  returnUppercase = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Filter countries by options list if provided, otherwise all
  const availableCountries = useMemo(() => {
    if (!options || options.length === 0) return ALL_COUNTRIES_LIST;
    const allowed = new Set(options.map((o) => o.toLowerCase().trim()));
    return ALL_COUNTRIES_LIST.filter((c) => allowed.has(c.code) || c.code === "default");
  }, [options]);

  const selectedCountry = useMemo(() => {
    const norm = (value || "").toLowerCase().trim();
    if (norm === "default" || norm === "") {
      const def = availableCountries.find((c) => c.code === "default");
      if (def) return def;
      return { code: "default", name: "Default", flag: "🌐" };
    }
    const found = availableCountries.find((c) => c.code === norm);
    if (found) return found;

    // Fallback: look up in full list or generate info
    if (norm) {
      let flag = "🌐";
      try {
        const countryObj = emojiFlags.countryCode(norm.toUpperCase());
        if (countryObj && countryObj.emoji) flag = countryObj.emoji;
      } catch {}
      const dataObj = (countryData as any)[norm.toUpperCase()];
      return {
        code: norm,
        name: dataObj ? dataObj.name : norm.toUpperCase(),
        flag,
      };
    }

    return {
      code: "default",
      name: placeholder || "Default",
      flag: "🌐",
    };
  }, [value, availableCountries, placeholder]);

  const filteredCountries = useMemo(() => {
    if (!searchQuery.trim()) return availableCountries;
    const q = searchQuery.toLowerCase().trim();
    return availableCountries.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
    );
  }, [searchQuery, availableCountries]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside, { passive: true });
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (code: string) => {
    onChange(returnUppercase ? code.toUpperCase() : code.toLowerCase());
    setIsOpen(false);
    setSearchQuery("");
  };

  return (
    <div ref={dropdownRef} className={`relative w-full ${isOpen ? "z-[9999]" : "z-10"} ${className}`}>
      {/* Trigger Button Matching Amazon Dropdown UI */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full h-[42px] min-h-[42px] max-h-[42px] flex items-center justify-between gap-2 px-3.5 rounded-xl bg-[var(--bg-page)] border text-left transition-all cursor-pointer shadow-2xs group ${
          isOpen
            ? "border-[#2874f0] ring-2 ring-[#2874f0]/20 bg-[var(--bg-card)] shadow-xs"
            : "border-[var(--border-color)] hover:border-[#2874f0]/60 hover:bg-[var(--bg-card)]"
        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="text-base leading-none shrink-0 drop-shadow-xs">
            {selectedCountry.flag}
          </span>
          {selectedCountry.code ? (
            <>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#2874f0]/10 text-[#2874f0] border border-[#2874f0]/20 font-mono uppercase tracking-wider shrink-0">
                {selectedCountry.code.toUpperCase()}
              </span>
              <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {selectedCountry.name}
              </span>
            </>
          ) : (
            <span className="text-xs text-[var(--text-secondary)] font-normal truncate">
              {placeholder}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors shrink-0">
          <FiChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#2874f0]" : ""
            }`}
          />
        </div>
      </button>

      {/* Floating Modern Popover Dropdown matching AmazonDropdown UI with high z-index */}
      {isOpen && (
        <div className="absolute top-[calc(100%+6px)] left-0 w-full min-w-[260px] sm:min-w-[290px] rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-2xl z-[9999] p-2 space-y-2 animate-in fade-in zoom-in-95 duration-150 backdrop-blur-xl">
          {/* Quick Search Header */}
          <div className="relative">
            <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search country or code..."
              className="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-slate-400 focus:outline-none focus:border-[#2874f0] focus:ring-1 focus:ring-[#2874f0]/30 transition-all font-sans"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[var(--text-primary)] p-0.5 rounded cursor-pointer"
              >
                <FiX className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Stats Header */}
          <div className="flex items-center justify-between px-2 pt-0.5 text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
            <span className="flex items-center gap-1">
              <FiGlobe className="w-3 h-3 text-[#2874f0]" />
              {headerTitle}
            </span>
            <span>{filteredCountries.length} available</span>
          </div>

          {/* Scrollable Items List */}
          <div className="max-h-56 overflow-y-auto space-y-1 pr-0.5 custom-scrollbar">
            {filteredCountries.length > 0 ? (
              filteredCountries.map((item) => {
                const isSelected = item.code.toLowerCase() === (value || "").toLowerCase();
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleSelect(item.code)}
                    className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition-all cursor-pointer group ${
                      isSelected
                        ? "bg-[#2874f0]/10 border border-[#2874f0]/30 text-[var(--text-primary)] font-semibold shadow-xs"
                        : "hover:bg-[var(--bg-page)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span className="text-base shrink-0 drop-shadow-xs">{item.flag}</span>
                      <span className="text-xs text-[var(--text-primary)] font-semibold truncate">
                        {item.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--pill-bg)] text-[var(--text-secondary)] border border-[var(--border-color)] font-mono uppercase">
                        {item.code.toUpperCase()}
                      </span>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-[#2874f0] text-white flex items-center justify-center shrink-0 shadow-xs">
                          <FiCheck className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-4 text-center text-xs text-[var(--text-secondary)] space-y-1">
                <p>No locations found for "{searchQuery}"</p>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-[11px] text-[#2874f0] hover:underline font-semibold cursor-pointer"
                >
                  Clear search
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CountrySelectDropdown;
