const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const echoApi = {
  health: () => request('/health'),
  getDashboard: () => request('/dashboard'),

  // Profiles
  getProfiles: () => request('/profiles'),
  createProfile: (payload) =>
    request('/profiles', { method: 'POST', body: JSON.stringify(payload) }),
  updateProfile: (id, payload) =>
    request(`/profiles/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProfile: (id) =>
    request(`/profiles/${id}`, { method: 'DELETE' }),
  resetProfiles: () =>
    request('/profiles/reset', { method: 'POST' }),

  // Scenarios
  getScenarios: () => request('/scenarios'),
  updateScenario: (id, payload) =>
    request(`/scenarios/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  resetScenarios: () =>
    request('/scenarios/reset', { method: 'POST' }),

  // Simulations
  runSimulation: (payload) =>
    request('/simulate', { method: 'POST', body: JSON.stringify(payload) }),
  runButterfly: (payload) =>
    request('/simulate/butterfly', { method: 'POST', body: JSON.stringify(payload) }),
  compareProfiles: (payload) =>
    request('/simulate/compare', { method: 'POST', body: JSON.stringify(payload) }),
  runBatch: (payload) =>
    request('/simulate/batch', { method: 'POST', body: JSON.stringify(payload) }),

  // Analytics
  getProfileAnalysis: (id) => request(`/analysis/profile/${id}`),
  getGlobalAnalysis: () => request('/analysis/global'),

  // History
  getHistory: () => request('/history'),
  deleteHistoryItem: (index) =>
    request(`/history/${index}`, { method: 'DELETE' }),
  clearHistory: () =>
    request('/history', { method: 'DELETE' }),

  // Reports
  getReports: () => request('/reports'),
  getReportContent: (filename) => request(`/reports/${encodeURIComponent(filename)}`),
  createReport: (payload) =>
    request('/reports', { method: 'POST', body: JSON.stringify(payload) }),

  // Settings
  getSettings: () => request('/settings'),
};
