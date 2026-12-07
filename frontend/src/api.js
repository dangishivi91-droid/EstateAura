const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

const AUTH_STORAGE_KEY = "estateAuraAuth";
const LEGACY_USERS_KEY = "estateAuraUsers";
const LEGACY_CURRENT_USER_KEY = "currentUser";
export const AUTH_CHANGE_EVENT = "ea-auth-change";

function parseStoredAuth(storage) {
  try {
    const raw = storage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.access) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function parseLegacyUser(storage) {
  try {
    const raw = storage.getItem(LEGACY_CURRENT_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return { access: null, refresh: null, user: parsed };
  } catch {
    return null;
  }
}

export function getStoredAuth() {
  return (
    parseStoredAuth(localStorage) ||
    parseStoredAuth(sessionStorage) ||
    parseLegacyUser(localStorage) ||
    parseLegacyUser(sessionStorage)
  );
}

export function isAuthenticated() {
  const auth = getStoredAuth();
  return Boolean(auth?.access || auth?.user);
}

export function saveAuth(authPayload, remember = false) {
  const safePayload = {
    access: authPayload.access,
    refresh: authPayload.refresh,
    user: authPayload.user
      ? {
          id: authPayload.user.id,
          name: authPayload.user.name,
          email: authPayload.user.email,
        }
      : null,
  };

  localStorage.removeItem(AUTH_STORAGE_KEY);
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(LEGACY_USERS_KEY);
  localStorage.removeItem(LEGACY_CURRENT_USER_KEY);
  sessionStorage.removeItem(LEGACY_CURRENT_USER_KEY);

  const targetStorage = remember ? localStorage : sessionStorage;
  targetStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(safePayload));
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function clearAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(LEGACY_USERS_KEY);
  localStorage.removeItem(LEGACY_CURRENT_USER_KEY);
  sessionStorage.removeItem(LEGACY_CURRENT_USER_KEY);
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function extractErrorMessage(data, fallback = "Something went wrong. Please try again.") {
  if (!data) return fallback;
  if (typeof data === "string") return data;
  if (typeof data.detail === "string") return data.detail;
  if (Array.isArray(data.non_field_errors) && data.non_field_errors.length > 0) {
    return String(data.non_field_errors[0]);
  }
  if (typeof data === "object") {
    for (const [key, value] of Object.entries(data)) {
      if (Array.isArray(value) && value.length > 0) {
        return `${key.replaceAll("_", " ")}: ${value[0]}`;
      }
      if (typeof value === "string") {
        return value;
      }
    }
  }
  return fallback;
}

async function refreshAccessToken(refreshToken) {
  const response = await fetch(`${API_BASE_URL}/api/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh: refreshToken }),
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return data.access || null;
}

export async function apiRequest(path, options = {}) {
  const { method = "GET", body, headers = {}, auth = true, signal } = options;
  const stored = auth ? getStoredAuth() : null;

  const requestHeaders = {
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...headers,
  };

  if (stored?.access) {
    requestHeaders.Authorization = `Bearer ${stored.access}`;
  }

  const performFetch = (hdrs) =>
    fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: hdrs,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });

  let response = await performFetch(requestHeaders);

  if (response.status === 401 && stored?.refresh && auth) {
    const newAccess = await refreshAccessToken(stored.refresh);
    if (newAccess) {
      const remembered = Boolean(parseStoredAuth(localStorage));
      saveAuth({ ...stored, access: newAccess }, remembered);
      requestHeaders.Authorization = `Bearer ${newAccess}`;
      response = await performFetch(requestHeaders);
    } else {
      clearAuth();
    }
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await response.json() : null;

  if (!response.ok) {
    const error = new Error(extractErrorMessage(data, `Request failed (${response.status}).`));
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}
