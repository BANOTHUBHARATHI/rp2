const API_BASE = '/api';

export async function fetchDashboard() {
  const res = await fetch(`${API_BASE}/dashboard`);
  return res.json();
}

export async function generateDemo() {
  const res = await fetch(`${API_BASE}/generate-demo`, { method: 'POST' });
  return res.json();
}

export async function uploadCSV(file) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(`${API_BASE}/upload`, { method: 'POST', body: formData });
  return res.json();
}

export async function fetchForecast() {
  const res = await fetch(`${API_BASE}/forecast`);
  return res.json();
}

export async function fetchOptimization(leadTimeDays = 7, serviceLevel = 0.95) {
  const res = await fetch(`${API_BASE}/optimize?lead_time_days=${leadTimeDays}&service_level=${serviceLevel}`);
  return res.json();
}

export async function fetchExplainability(product = '') {
  const q = product ? `?product=${encodeURIComponent(product)}` : '';
  const res = await fetch(`${API_BASE}/explain${q}`);
  return res.json();
}

export async function fetchFestival(festival) {
  const res = await fetch(`${API_BASE}/festival?festival=${encodeURIComponent(festival)}`);
  return res.json();
}

export async function fetchRecommendations() {
  const res = await fetch(`${API_BASE}/recommendations`);
  return res.json();
}

export async function fetchAnalytics() {
  const res = await fetch(`${API_BASE}/analytics`);
  return res.json();
}

export async function fetchExport() {
  const res = await fetch(`${API_BASE}/export`);
  return res.json();
}
