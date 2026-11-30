const API_URL = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');

if (!API_URL) {
  throw new Error('VITE_API_URL must be configured with the backend API base URL');
}

export async function api(path, options = {}) {
  const token = localStorage.getItem('askcampus_token');
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include'
  });
  const text = await response.text();
  let data = {};
  if (text) {
    try { data = JSON.parse(text); } catch { data = { success: false, message: text }; }
  }
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export async function downloadFile(path, filename) {
  const token = localStorage.getItem('askcampus_token');
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await fetch(`${API_URL}${path}`, {
    headers,
    credentials: 'include'
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || 'Download failed');
  }

  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
