const DEFAULT_API_BASE_URL = "https://gcrawlai.com/gc/api/v1";

export const API_BASE_URL = (
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL) ||
  DEFAULT_API_BASE_URL
).replace(/\/+$/, "");

export const GOOGLE_MAPS_SEARCH_ENDPOINT = `${API_BASE_URL}/google_maps_search`;

export const getApiBaseUrl = (): string => API_BASE_URL;
export const getExtractorApiBaseUrl = (): string => API_BASE_URL;

export {
  API_KEY,
  API_KEY_HEADER,
  getApiKey,
  setApiKey,
  getApiKeyFromHeaders,
  buildRequestHeaders,
} from "./apiKey";
