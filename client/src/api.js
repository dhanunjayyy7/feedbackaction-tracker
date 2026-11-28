// Relative '/api' works in production (same origin as the deployed site) and in
// local dev (Create React App's proxy forwards /api to the backend on port 5000).
const API_BASE = process.env.REACT_APP_API_URL || '/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` })
  };
};

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
};

const api = {
  get: (path) => fetch(`${API_BASE}${path}`, { headers: getHeaders() }).then(handleResponse),
  post: (path, body) => fetch(`${API_BASE}${path}`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse),
  put: (path, body) => fetch(`${API_BASE}${path}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse),
  delete: (path) => fetch(`${API_BASE}${path}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),
};

export default api;
