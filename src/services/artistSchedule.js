import { getAuthToken } from "./auth";

const API_BASE = "http://localhost:8080";

function authHeaders() {
  const token = getAuthToken();
  if (!token) {
    throw new Error("No auth token found. Please login.");
  }
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

async function parseJson(response) {
  try {
    return await response.json();
  } catch (_error) {
    return null;
  }
}

export async function upsertAvailability(payload) {
  const response = await fetch(`${API_BASE}/api/artist-schedule/availability`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await parseJson(response);
  if (!response.ok) {
    throw new Error(data?.message || `Availability save failed with status ${response.status}`);
  }
  return data;
}

export async function getMyAvailabilities() {
  const response = await fetch(`${API_BASE}/api/artist-schedule/availability`, {
    method: "GET",
    headers: authHeaders(),
  });
  const data = await parseJson(response);
  if (!response.ok) {
    throw new Error(data?.message || `Availability fetch failed with status ${response.status}`);
  }
  return data;
}

export async function createTimeOff(payload) {
  const response = await fetch(`${API_BASE}/api/artist-schedule/time-off`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await parseJson(response);
  if (!response.ok) {
    throw new Error(data?.message || `Time-off save failed with status ${response.status}`);
  }
  return data;
}

export async function getMyTimeOff() {
  const response = await fetch(`${API_BASE}/api/artist-schedule/time-off`, {
    method: "GET",
    headers: authHeaders(),
  });
  const data = await parseJson(response);
  if (!response.ok) {
    throw new Error(data?.message || `Time-off fetch failed with status ${response.status}`);
  }
  return data;
}

