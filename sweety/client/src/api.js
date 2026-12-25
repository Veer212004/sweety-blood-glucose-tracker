export const SLOTS = {
  fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

export const today = () =>
  new Date().toLocaleDateString('en-CA');

// Supports both localhost and live deployment
const API_URL = (
  import.meta.env.VITE_API_URL || '/api'
).replace(/\/$/, '');

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });

  const data = res.status === 204
    ? null
    : await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && token) {
      localStorage.clear();
      window.location.reload();
    }

    throw new Error(data?.error || 'Cannot reach the server.');
  }

  return data;
}