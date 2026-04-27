// frontend/js/api.js
// All calls to the backend REST API

const API_BASE = 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('iexplore_token');
}

function authHeaders() {
  const token = getToken();
  return token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    : { 'Content-Type': 'application/json' };
}

const API = {
  // AUTH
  async register(name, email, password, role) {
    const r = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role }),
    });
    return r.json();
  },

  async login(email, password) {
    const r = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return r.json();
  },

  // MUNICIPALITIES
  async getMunicipalities() {
    const r = await fetch(`${API_BASE}/municipalities`);
    return r.json();
  },

  // ROUTE PLANNER
  async planRoute(from, to, persons, days, transport) {
    const params = new URLSearchParams({ from, to, persons, days, transport });
    const r = await fetch(`${API_BASE}/routes/plan?${params}`);
    return r.json();
  },

  async saveRoute(payload) {
    const r = await fetch(`${API_BASE}/routes/save`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    return r.json();
  },

  // SPOTS
  async getSpots(category = null) {
    const params = category ? `?category=${category}` : '';
    const r = await fetch(`${API_BASE}/spots${params}`);
    return r.json();
  },

  // BOOKINGS
  async createBooking(payload) {
    const r = await fetch(`${API_BASE}/bookings`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    return r.json();
  },

  async getMyBookings() {
    const r = await fetch(`${API_BASE}/bookings/my`, {
      headers: authHeaders(),
    });
    return r.json();
  },
};
