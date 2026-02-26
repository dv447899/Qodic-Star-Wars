import axios from "axios";
import { getValidToken } from "../auth/tokenManager";

const api = axios.create({
  baseURL: "https://swapi.dev/api",
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  try {
    const token = getValidToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Token invalid or custom format; continue without auth (SWAPI is public)
  }
  return config;
});

export default api;
