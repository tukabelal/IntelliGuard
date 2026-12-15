import axios from "axios";

import { API_BASE_URL, DEMO_MODE } from "../config/env";
import { getToken } from "../utils/token";
import { demoAdapter } from "./demo/adapter";

// Fired when the API answers 401 so the app can drop the session.
export const AUTH_EXPIRED_EVENT = "intelliguard:auth-expired";

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: { Accept: "application/json" },
});

// In the demo build every request is answered in the browser instead.
if (DEMO_MODE) {
  client.defaults.adapter = demoAdapter;
}

client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url?.includes("/auth/login");
    if (error.response?.status === 401 && !isLogin) {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  }
);

// Turn an axios failure into one sentence a person can read.
export function errorMessage(error, fallback = "Something went wrong.") {
  const data = error?.response?.data;
  if (typeof data?.detail === "string") return data.detail;
  if (Array.isArray(data?.detail)) {
    return data.detail.map((item) => item.msg || String(item)).join(", ");
  }
  if (typeof data?.message === "string") return data.message;
  if (error?.code === "ERR_NETWORK") {
    return "Cannot reach the API. Check that the backend is running.";
  }
  return error?.message || fallback;
}

export default client;
