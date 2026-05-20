// Frontend API client for Equipment Logger backend
// All requests go to http://localhost:8000/api

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const defaultHeaders = {
  'Content-Type': 'application/json',
};

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      error.error?.message || `API error: ${response.status}`
    );
  }

  return response.json();
}

export const api = {
  // Health check
  health: () => request('/health'),

  // Machines
  getMachines: () => request('/machines'),
  getMachine: (id) => request(`/machines/${id}`),
  createMachine: (name, adminKey = 'admin') => 
    request('/machines', {
      method: 'POST',
      headers: { 'X-Admin': adminKey },
      body: JSON.stringify({ name }),
    }),

  // Certifications
  certifyUser: (userWallet, machineId, adminKey = 'admin') =>
    request('/certifications', {
      method: 'POST',
      headers: { 'X-Admin': adminKey },
      body: JSON.stringify({ user: userWallet, machine_id: machineId }),
    }),

  // Sessions
  checkIn: (userWallet, machineId) =>
    request('/check-in', {
      method: 'POST',
      body: JSON.stringify({ user: userWallet, machine_id: machineId }),
    }),

  checkOut: (userWallet, machineId) =>
    request('/check-out', {
      method: 'POST',
      body: JSON.stringify({ user: userWallet, machine_id: machineId }),
    }),

  getUserSessions: (userWallet) => request(`/sessions/${userWallet}`),
};

