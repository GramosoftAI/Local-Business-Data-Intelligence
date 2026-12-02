export const PLAYGROUND_STATE_KEY = "gcrawl_playground_state";
export const PENDING_PLAYGROUND_STATE_KEY = "gcrawl_pending_playground_state";

export const getSavedTabOutput = (tab: string) => {
  if (typeof window === "undefined" || typeof sessionStorage === "undefined") return null;
  try {
    const tabKey = `gcrawl_tab_output_${tab}`;
    const saved = sessionStorage.getItem(tabKey);
    if (saved) return JSON.parse(saved);

    const pending = sessionStorage.getItem(PENDING_PLAYGROUND_STATE_KEY);
    if (pending) {
      const parsed = JSON.parse(pending);
      if (parsed.activeTab === tab || parsed.lastExecutedTab === tab) {
        return parsed;
      }
    }
  } catch (e) {
    console.error("Failed to parse tab output", e);
  }
  return null;
};

export const saveTabOutput = (tab: string, state: any) => {
  if (typeof window === "undefined" || typeof sessionStorage === "undefined") return;
  try {
    const tabKey = `gcrawl_tab_output_${tab}`;
    if (!state || !state.scrapedPages || state.scrapedPages.length === 0) {
      sessionStorage.removeItem(tabKey);
    } else {
      sessionStorage.setItem(tabKey, JSON.stringify(state));
    }
  } catch (e) {
    console.error("Failed to save tab output", e);
  }
};

export const clearPlaygroundState = () => {
  try {
    sessionStorage.removeItem(PLAYGROUND_STATE_KEY);
    sessionStorage.removeItem(PENDING_PLAYGROUND_STATE_KEY);
    ["search", "scrape", "crawl", "map", "batch", "screenshot"].forEach((tab) => {
      sessionStorage.removeItem(`gcrawl_tab_output_${tab}`);
    });
  } catch (e) {}
};