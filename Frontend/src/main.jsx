import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./styles/global.css";
import "./styles/layout.css";

import App from "./App";
import DemoBadge from "./components/DemoBadge";
import ErrorBoundary from "./components/ErrorBoundary";
import { queryClient } from "./api/queryClient";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <App />
        <DemoBadge />
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>
);
