import { getAuthToken } from "./auth";

const API_BASE = "http://localhost:8080";

async function parseJson(response) {
  try {
    return await response.json();
  } catch (_error) {
    return null;
  }
}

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

export async function createBooking(payload) {
  const response = await fetch(`${API_BASE}/api/bookings`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await parseJson(response);
  if (!response.ok) {
    throw new Error(data?.message || `Create booking failed with status ${response.status}`);
  }
  return data;
}

export async function getCustomerBookings() {
  const response = await fetch(`${API_BASE}/api/bookings/customer`, {
    method: "GET",
    headers: authHeaders(),
  });
  const data = await parseJson(response);
  if (!response.ok) {
    throw new Error(data?.message || `Fetch customer bookings failed with status ${response.status}`);
  }
  return data;
}

export async function getArtistBookings() {
  const response = await fetch(`${API_BASE}/api/bookings/artist`, {
    method: "GET",
    headers: authHeaders(),
  });
  const data = await parseJson(response);
  if (!response.ok) {
    throw new Error(data?.message || `Fetch artist bookings failed with status ${response.status}`);
  }
  return data;
}

export async function updateBookingStatus(bookingId, status) {
  const response = await fetch(`${API_BASE}/api/bookings/${bookingId}/status`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ status }),
  });
  const data = await parseJson(response);
  if (!response.ok) {
    throw new Error(data?.message || `Update booking status failed with status ${response.status}`);
  }
  return data;
}

export async function extendBooking(bookingId, additionalMinutes) {
  const response = await fetch(`${API_BASE}/api/bookings/${bookingId}/extend`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ additionalMinutes }),
  });
  const data = await parseJson(response);
  if (!response.ok) {
    throw new Error(data?.message || `Extend booking failed with status ${response.status}`);
  }
  return data;
}
