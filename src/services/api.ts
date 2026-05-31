import axios, { AxiosInstance } from "axios";

/**
 * API service layer.
 * In development we use a local Express backend at VITE_API_URL.
 * When no backend is configured, we transparently fall back to in-memory state
 * by intercepting requests in src/contexts/AppContext.tsx.
 */

const baseURL =
  (typeof import.meta !== "undefined" &&
    (import.meta as any).env?.VITE_API_URL) ||
  "/api";

export const api: AxiosInstance = axios.create({
  baseURL,
  timeout: 10000,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? localStorage.getItem("fb_token") : null;
  if (token) {
    config.headers = config.headers || {};
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("fb_token");
        localStorage.removeItem("fb_user");
      }
    }
    return Promise.reject(err);
  }
);

export default api;
