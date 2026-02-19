const API_BASE = "http://localhost:8080";

function buildQuery(params) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }
    query.set(key, String(value));
  });
  return query.toString();
}

export async function searchArtists({
  artType = "",
  page = 0,
  size = 8,
  sortBy = "createdAt",
  sortDir = "desc",
} = {}) {
  const query = buildQuery({ artType, page, size, sortBy, sortDir });
  const response = await fetch(`${API_BASE}/api/artists/search?${query}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  let data = null;
  try {
    data = await response.json();
  } catch (_error) {
    data = null;
  }

  if (!response.ok) {
    const message = data?.message || `Artist search failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export async function getAvailableSlots(artistId, date) {
  const query = buildQuery({ date });
  const response = await fetch(`${API_BASE}/api/artists/${artistId}/available-slots?${query}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  let data = null;
  try {
    data = await response.json();
  } catch (_error) {
    data = null;
  }

  if (!response.ok) {
    const message = data?.message || `Available slots failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}
