/**
 * api.ts — Shared HTTP client for all backend requests.
 *
 * We create one axios instance with the backend base URL pre-configured.
 * Every page imports this instead of writing the full URL each time.
 *
 * If the backend URL ever changes (e.g. from localhost to a real server),
 * you only update it here — not in every file.
 */

import axios from 'axios';

const api = axios.create({
  // All requests will be prefixed with this — e.g. api.post('/api/auth/login')
  // becomes a request to http://localhost:8000/api/auth/login
  baseURL: 'http://localhost:8000',

  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
