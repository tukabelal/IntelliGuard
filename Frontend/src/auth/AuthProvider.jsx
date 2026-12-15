import { useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { AUTH_EXPIRED_EVENT } from "../api/client";
import { decodeToken } from "../utils/jwt";
import { clearToken, getToken, setToken } from "../utils/token";
import { AuthContext } from "./authContext";

export default function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());
  const queryClient = useQueryClient();

  // The role shown in the UI comes from the token; the API enforces it.
  const user = useMemo(() => {
    const payload = decodeToken(token);
    if (!payload) return null;
    return { id: payload.user_id, role: payload.role };
  }, [token]);

  const login = useCallback((newToken) => {
    setToken(newToken);
    setTokenState(newToken);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setTokenState(null);
    // The cached records belong to the session that just ended.
    queryClient.clear();
  }, [queryClient]);

  // A 401 from any request means the session is over.
  useEffect(() => {
    window.addEventListener(AUTH_EXPIRED_EVENT, logout);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, logout);
  }, [logout]);

  const value = useMemo(
    () => ({
      token,
      user,
      isLoggedIn: Boolean(user),
      isAdmin: user?.role === "admin",
      login,
      logout,
    }),
    [token, user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
