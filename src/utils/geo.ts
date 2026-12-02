let cachedCountryCode: string | null = null;

const fetchWithTimeout = async (url: string, timeoutMs = 3000): Promise<Response> => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
};

/**
 * Resolves the current user's system/network IP-based country code (2-letter ISO code).
 * Caches result in memory and sessionStorage.
 */
export const getCachedCountryCode = (): string | null => {
  if (cachedCountryCode && cachedCountryCode !== "default") {
    return cachedCountryCode;
  }
  try {
    const stored = sessionStorage.getItem("user_ip_country_code");
    if (stored && stored.length === 2 && stored !== "default") {
      cachedCountryCode = stored.toUpperCase();
      return cachedCountryCode;
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return null;
};

export const getUserCountryCode = async (): Promise<string> => {
  const syncCached = getCachedCountryCode();
  if (syncCached) {
    return syncCached;
  }

  // 1. Primary provider: api.country.is
  try {
    const res = await fetchWithTimeout("https://api.country.is", 3000);
    if (res.ok) {
      const data = await res.json();
      if (data?.country && typeof data.country === "string" && data.country.length === 2) {
        const code = data.country.toUpperCase();
        cachedCountryCode = code;
        try {
          sessionStorage.setItem("user_ip_country_code", code);
        } catch {}
        return code;
      }
    }
  } catch {}

  // 2. Secondary fallback provider: ipwho.is
  try {
    const res = await fetchWithTimeout("https://ipwho.is/", 3000);
    if (res.ok) {
      const data = await res.json();
      if (data?.country_code && typeof data.country_code === "string" && data.country_code.length === 2) {
        const code = data.country_code.toUpperCase();
        cachedCountryCode = code;
        try {
          sessionStorage.setItem("user_ip_country_code", code);
        } catch {}
        return code;
      }
    }
  } catch {}

  // 3. Tertiary fallback provider: ipapi.co
  try {
    const res = await fetchWithTimeout("https://ipapi.co/json/", 3000);
    if (res.ok) {
      const data = await res.json();
      if (data?.country_code && typeof data.country_code === "string" && data.country_code.length === 2) {
        const code = data.country_code.toUpperCase();
        cachedCountryCode = code;
        try {
          sessionStorage.setItem("user_ip_country_code", code);
        } catch {}
        return code;
      }
    }
  } catch {}

  // 4. Timezone heuristic fallback
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz) {
      if (tz.startsWith("Asia/Kolkata") || tz.startsWith("Asia/Calcutta")) return "IN";
      if (tz.startsWith("America/")) return "US";
      if (tz.startsWith("Europe/London")) return "GB";
    }
  } catch {}

  return "US";
};
