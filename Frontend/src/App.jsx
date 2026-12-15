import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";

import AuthProvider from "./auth/AuthProvider";
import ProtectedRoute from "./auth/ProtectedRoute";
import Dashboard from "./components/Dashboard/Dashboard";
import Database from "./components/Database/Database";
import ErrorBoundary from "./components/ErrorBoundary";
import Home from "./components/Home/Home";
import Login from "./components/Login/Login";
import Settings from "./components/Settings/Settings";
import Upload from "./components/Upload/Upload";
import { BASE_PATH } from "./config/env";

function AppShell() {
  const location = useLocation();
  const isAuthPage = location.pathname === "/login";

  // The login screen is full-bleed; every other screen sits beside the sidebar.
  useEffect(() => {
    document.body.classList.toggle("auth-page", isAuthPage);
  }, [isAuthPage]);

  return (
    <div className="appLayout">
      {!isAuthPage && <Dashboard />}
      <main className={`pageContent ${isAuthPage ? "p-0" : "sidebar-padding"}`}>
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route
              path="/home"
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              }
            />
            <Route
              path="/upload"
              element={
                <ProtectedRoute>
                  <Upload />
                </ProtectedRoute>
              }
            />
            <Route
              path="/database"
              element={
                <ProtectedRoute>
                  <Database />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </ErrorBoundary>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={BASE_PATH || "/"}>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  );
}
