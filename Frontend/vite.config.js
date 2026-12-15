import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// VITE_BASE_PATH lets the same build serve from "/" locally and from
// "/IntelliGuard/" on GitHub Pages.
export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react()],
  server: { port: 5173 },
  preview: { port: 4173 },
});
