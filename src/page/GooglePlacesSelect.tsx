import { useState, useRef, useEffect, useMemo } from "react";
import { FiCheck, FiChevronDown, FiSearch } from "react-icons/fi";

export interface ModernSelectOption {
  value: string;
  label: string;
  badge?: string;
}

interface ModernSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: ModernSelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  icon?: React.ReactNode;
  searchable?: boolean;
  className?: string;
}

export default function ModernSelect({
  id,
  value,
  onChange,
  options,
  placeholder = "Select option...",
  ariaLabel,
  icon,
  searchable,
  className = "",
}: ModernSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const showSearch = searchable ?? options.length > 8;

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.badge && opt.badge.toLowerCase().includes(q)),
    );
  }, [options, search]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && showSearch) {
      setTimeout(() => searchRef.current?.focus(), 10);
    } else if (!isOpen) {
      setSearch("");
    }
  }, [isOpen, showSearch]);

  return (
    <div
      ref={rootRef}
      className={`gpi-ms-root ${isOpen ? "is-open" : ""} ${className}`}
    >
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        className="gpi-ms-trigger"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="gpi-ms-trigger-left">
          {icon && <span className="gpi-ms-trigger-icon">{icon}</span>}
          <span className={`gpi-ms-trigger-text ${!selectedOption ? "is-placeholder" : ""}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <span className="gpi-ms-trigger-right">
          {selectedOption?.badge && (
            <span className="gpi-ms-trigger-badge">{selectedOption.badge}</span>
          )}
          <FiChevronDown className="gpi-ms-chevron" />
        </span>
      </button>

      {isOpen && (
        <div className="gpi-ms-menu" role="listbox" aria-label={ariaLabel}>
          {showSearch && (
            <div className="gpi-ms-search-wrap">
              <FiSearch className="gpi-ms-search-icon" />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search options..."
                className="gpi-ms-search-input"
              />
            </div>
          )}

          <div className="gpi-ms-options">
            {filteredOptions.length === 0 ? (
              <div className="gpi-ms-empty">No matching options</div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`gpi-ms-option ${isSelected ? "is-selected" : ""}`}
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                    }}
                  >
                    <span className="gpi-ms-option-label">{opt.label}</span>
                    <span className="gpi-ms-option-right">
                      {opt.badge && <span className="gpi-ms-option-badge">{opt.badge}</span>}
                      {isSelected && <FiCheck className="gpi-ms-check" />}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
