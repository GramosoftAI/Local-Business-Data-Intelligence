export interface UserProfile {
  email?: string;
  name?: string;
  admin_login?: boolean;
  is_active?: boolean;
  feedback?: unknown;
  [key: string]: unknown;
}

const TOKEN_KEY = "token";
const ADMIN_KEY = "admin_login";
const ACTIVE_KEY = "is_active";
const PROFILE_KEY = "user_profile";
const FEEDBACK_KEY = "gcrawl_feedback_submitted";
const isBrowser = typeof window !== "undefined" && typeof localStorage !== "undefined";

export const authStorage = {
  getToken(): string | null {
    if (!isBrowser) return null;
    return localStorage.getItem(TOKEN_KEY);
  },
  setToken(token: string): void {
    if (!isBrowser) return;
    localStorage.setItem(TOKEN_KEY, token);
  },
  removeToken(): void {
    if (!isBrowser) return;
    localStorage.removeItem(TOKEN_KEY);
  },
  getAdminLogin(): boolean {
    if (!isBrowser) return false;
    return localStorage.getItem(ADMIN_KEY) === "true";
  },
  setAdminLogin(value: boolean): void {
    if (!isBrowser) return;
    localStorage.setItem(ADMIN_KEY, value ? "true" : "false");
  },
  removeAdminLogin(): void {
    if (!isBrowser) return;
    localStorage.removeItem(ADMIN_KEY);
  },
  getIsActive(): boolean {
    if (!isBrowser) return true;
    return localStorage.getItem(ACTIVE_KEY) !== "false";
  },
  setIsActive(value: boolean): void {
    if (!isBrowser) return;
    localStorage.setItem(ACTIVE_KEY, value ? "true" : "false");
  },
  removeIsActive(): void {
    if (!isBrowser) return;
    localStorage.removeItem(ACTIVE_KEY);
  },
  setUserProfile(user: UserProfile): void {
    if (!isBrowser) return;
    localStorage.setItem(PROFILE_KEY, JSON.stringify(user));
    localStorage.setItem(ADMIN_KEY, user.admin_login ? "true" : "false");
    localStorage.setItem(ACTIVE_KEY, user.is_active ? "true" : "false");
    if (user.feedback !== null && user.feedback !== undefined) {
      localStorage.setItem(FEEDBACK_KEY, "true");
    }
  },
  getUserProfile(): UserProfile | null {
    if (!isBrowser) return null;
    const data = localStorage.getItem(PROFILE_KEY);
    if (!data) return null;
    try {
      return JSON.parse(data);
    } catch {
      localStorage.removeItem(PROFILE_KEY);
      return null;
    }
  },
  removeUserProfile(): void {
    if (!isBrowser) return;
    localStorage.removeItem(PROFILE_KEY);
  },
  updateUserProfile(partial: Partial<UserProfile>): void {
    if (!isBrowser) return;
    const current = this.getUserProfile() || ({} as UserProfile);
    this.setUserProfile({ ...current, ...partial });
  },
  clear(): void {
    if (!isBrowser) return;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_KEY);
    localStorage.removeItem(ACTIVE_KEY);
    localStorage.removeItem(PROFILE_KEY);
    localStorage.removeItem(FEEDBACK_KEY);
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem("gcrawl_feedback_dismissed");
    }
  },
};
