import { GOOGLE_MAPS_SEARCH_ENDPOINT } from "./apiConfig";
import {
  API_KEY_HEADER,
  buildRequestHeaders,
  getApiKey,
  getApiKeyFromHeaders,
  setApiKey,
} from "./apiKey";

export interface GoogleMapsSearchPayload {
  query: string;
  location: string;
  type?: string;
  proxy_geo?: string;
}

export interface PlacesRequestOptions {
  headers?: Record<string, string | undefined>;
  apiKey?: string;
  signal?: AbortSignal;
}

/**
 * Executes a Google Maps Search request against the Local Business Intelligence API.
 * Automatically attaches `Content-Type: application/json` and `X-API-Key` if configured.
 */
export async function searchGoogleMapsPlaces(
  payload: GoogleMapsSearchPayload,
  options?: PlacesRequestOptions
): Promise<Response> {
  const requestHeaders = buildRequestHeaders(options?.headers, options?.apiKey);

  return fetch(GOOGLE_MAPS_SEARCH_ENDPOINT, {
    method: "POST",
    headers: requestHeaders,
    body: JSON.stringify({
      type: "search",
      ...payload,
    }),
    signal: options?.signal,
  });
}

export { getApiKey, setApiKey, getApiKeyFromHeaders, buildRequestHeaders, API_KEY_HEADER };
