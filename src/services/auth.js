const API_BASE = "http://localhost:8080";
const TOKEN_KEY = "artnest_jwt_token";
const AUTH_META_KEY = "artnest_auth_meta";

async function parseJson(response) {
  try {
    return await response.json();
  } catch (_error) {
    return null;
  }
}

function toErrorMessage(data, fallback) {
  return data?.message || fallback;
}

function normalizeAuthMeta(input = {}) {
  const roles = Array.isArray(input.roles)
    ? input.roles
        .map((role) => (typeof role === "string" ? role : role?.authority))
        .filter((role) => typeof role === "string" && role.length > 0)
    : [];

  return {
    roles,
    defaultMode: typeof input.defaultMode === "string" ? input.defaultMode : null,
    onboardingCompleted: Boolean(input.onboardingCompleted),
    hasArtistProfile: Boolean(input.hasArtistProfile || roles.includes("ARTIST")),
    artistProfileCompleted: Boolean(input.artistProfileCompleted || roles.includes("ARTIST")),
  };
}

export async function registerUser(payload) {
  const response = await fetch(`${API_BASE}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await parseJson(response);
  if (!response.ok) {
    throw new Error(toErrorMessage(data, `Register failed with status ${response.status}`));
  }

  return data;
}

export async function loginUser(payload) {
  const response = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await parseJson(response);
  if (!response.ok) {
    throw new Error(toErrorMessage(data, `Login failed with status ${response.status}`));
  }

  const token = data?.data?.token;
  if (!token) {
    throw new Error("Token missing in login response.");
  }

  return { data, token, auth: normalizeAuthMeta(data?.data) };
}

export async function registerArtist(payload, token = getAuthToken()) {
  if (!token) {
    throw new Error("No auth token found. Please login.");
  }

  const response = await fetch(`${API_BASE}/api/user/register-artist`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await parseJson(response);
  if (!response.ok) {
    throw new Error(toErrorMessage(data, `Artist registration failed with status ${response.status}`));
  }

  updateAuthMeta({
    ...data?.data,
    hasArtistProfile: true,
    artistProfileCompleted: true,
  });

  return data;
}

export async function setDefaultMode(defaultMode, token = getAuthToken()) {
  if (!token) {
    throw new Error("No auth token found. Please login.");
  }

  const response = await fetch(`${API_BASE}/api/user/default-mode`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ defaultMode }),
  });

  const data = await parseJson(response);
  if (!response.ok) {
    throw new Error(toErrorMessage(data, `Default mode update failed with status ${response.status}`));
  }

  updateAuthMeta({
    ...data?.data,
    defaultMode,
    onboardingCompleted: true,
  });

  return data;
}

export function setAuthToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(AUTH_META_KEY);
}

export function getAuthMeta() {
  try {
    const raw = localStorage.getItem(AUTH_META_KEY);
    if (!raw) {
      return normalizeAuthMeta();
    }
    return normalizeAuthMeta(JSON.parse(raw));
  } catch (_error) {
    return normalizeAuthMeta();
  }
}

export function setAuthMeta(meta) {
  localStorage.setItem(AUTH_META_KEY, JSON.stringify(normalizeAuthMeta(meta)));
}

export function updateAuthMeta(partialMeta) {
  const next = {
    ...getAuthMeta(),
    ...partialMeta,
  };
  setAuthMeta(next);
  return next;
}

export function setAuthSession(token, authMeta) {
  setAuthToken(token);
  const normalized = normalizeAuthMeta(authMeta);
  setAuthMeta(normalized);
  return normalized;
}

function decodeJwtPayload(token) {
  try {
    const parts = token.split(".");
    if (parts.length < 2) {
      return null;
    }
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64);
    return JSON.parse(json);
  } catch (_error) {
    return null;
  }
}

export function getAuthRoles(token = getAuthToken()) {
  const storedRoles = getAuthMeta().roles;
  if (storedRoles.length > 0) {
    return storedRoles;
  }
  if (!token) {
    return [];
  }
  const payload = decodeJwtPayload(token);
  const roles = payload?.roles;
  if (!Array.isArray(roles)) {
    return [];
  }
  return roles
    .map((role) => role?.authority)
    .filter((authority) => typeof authority === "string" && authority.length > 0);
}

export function isArtistUser(token = getAuthToken()) {
  const authMeta = getAuthMeta();
  return (
    getAuthRoles(token).includes("ARTIST") ||
    authMeta.defaultMode === "ARTIST" ||
    authMeta.hasArtistProfile ||
    authMeta.artistProfileCompleted
  );
}

export function resolveLandingRoute(authMeta = getAuthMeta()) {
  if (!authMeta.onboardingCompleted) {
    return "/onboarding";
  }
  if (
    authMeta.defaultMode === "ARTIST" &&
    authMeta.hasArtistProfile &&
    authMeta.artistProfileCompleted
  ) {
    return "/artist-profile";
  }
  return "/profile";
}

export async function fetchCurrentUser(token = getAuthToken()) {
  if (!token) {
    throw new Error("No auth token found. Please login.");
  }

  const response = await fetch(`${API_BASE}/api/user/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const data = await parseJson(response);
  if (!response.ok) {
    throw new Error(toErrorMessage(data, `Fetching profile failed with status ${response.status}`));
  }

  updateAuthMeta(data?.data || {});

  return data;
}
