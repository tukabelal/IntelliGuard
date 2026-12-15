// Every value that changes between machines or builds lives here.
const withoutTrailingSlash = (value) => value.replace(/\/+$/, "");

// Where the FastAPI backend lives. Override with VITE_API_URL.
export const API_BASE_URL = withoutTrailingSlash(
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
);

// The demo build serves the UI from GitHub Pages with an in-browser fake API,
// so the screens can be explored without the Python backend running.
export const DEMO_MODE = import.meta.env.VITE_DEMO === "true";

// The sub-path the app is served from ("/" locally, "/IntelliGuard/" on Pages).
export const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, "");

// Images in public/ are served from the same base path as the app.
export function assetUrl(fileName) {
  return `${import.meta.env.BASE_URL}${fileName}`;
}
