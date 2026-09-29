const API_BASE_URL = "https://dris-api.onrender.com/api";

async function request(endpoint) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`);

  if (!response.ok) {
    throw new Error(
      `API request failed: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}

export async function getHealth() {
  return request("/health");
}

export async function getSummary() {
  return request("/summary");
}

export async function getRegions() {
  return request("/regions");
}

export async function getClimate(region = "") {
  const query = region
    ? `?region=${encodeURIComponent(region)}`
    : "";

  return request(`/climate${query}`);
}

export async function getForecast(region = "") {
  const query = region
    ? `?region=${encodeURIComponent(region)}`
    : "";

  return request(`/forecast${query}`);
}

export async function getDroughtData(region = "") {
  const query = region
    ? `?region=${encodeURIComponent(region)}`
    : "";

  return request(`/drought${query}`);
}

export async function getWaterData(region = "") {
  const query = region
    ? `?region=${encodeURIComponent(region)}`
    : "";

  return request(`/water${query}`);
}

export async function getDashboardData(region = "") {
  const query = region
    ? `?region=${encodeURIComponent(region)}`
    : "";

  return request(`/dashboard${query}`);
}

/*
 * Compatibility aliases
 *
 * Dashboard.jsx uses these names.
 * They point to the same real Flask API endpoints.
 */
export async function getForecastData(region = "") {
  return getForecast(region);
}

/* Compatibility export for existing components such as Navbar.jsx */
export const apiService = {
  getHealth,
  getSummary,
  getRegions,
  getClimate,
  getForecast,
  getForecastData,
  getDroughtData,
  getWaterData,
  getDashboardData,
};