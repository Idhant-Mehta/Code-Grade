// API Configuration
// In production, API calls go to the same origin
// In development, API calls go to localhost:3000

export const API_BASE_URL = import.meta.env.PROD 
  ? '' // Same origin in production
  : 'http://localhost:3000';

export const getApiUrl = (path: string) => `${API_BASE_URL}${path}`;
