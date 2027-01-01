import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  apiRequest,
  getAuthToken,
  setAuthToken,
  setUnauthorizedHandler,
} from "../services/api.js";

// Must match role_name in the database (seed.sql)
export const ROLES = {
  ADMIN: "ADMIN",
  ALUMNI: "ALUMNI",
  DEPARTMENT_HEAD: "DEPARTMENT_HEAD",
};

export const ROLE_LABELS = {
  ADMIN: "Admin",
  ALUMNI: "Alumni",
  DEPARTMENT_HEAD: "Department Head",
};

// Where each role lands after login (SRS 3.1.1: "redirects by role")
export function getHomePathForRole(role) {
  if (role === ROLES.ADMIN) return "/admin/dashboard";
  if (role === ROLES.DEPARTMENT_HEAD) return "/department-head/report";
  if (role === ROLES.ALUMNI) return "/alumni/dashboard";
  return "/login";
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On page load: if a token is saved, ask the server who it belongs to.
  useEffect(() => {
    if (!getAuthToken()) {
      setLoading(false);
      return;
    }
    apiRequest("/auth/me")
      .then((res) => setUser(res.user))
      .catch(() => {
        setAuthToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  // If the server rejects our token later (expired), drop the session.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setAuthToken(null);
      setUser(null);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const res = await apiRequest("/auth/me");
    setUser(res.user);
    return res.user;
  }, []);

  // Returns the logged-in user (so the caller can redirect by role).
  // Throws ApiError with the server's message on failure.
  const login = useCallback(
    async (identifier, password) => {
      const res = await apiRequest("/auth/login", {
        method: "POST",
        body: { identifier, password },
      });

      console.log("Login response fields:", Object.keys(res ?? {}));

      if (!res?.token) {
        setAuthToken(null);
        setUser(null);
        throw new Error("Login response did not include a token.");
      }

      setAuthToken(res.token);
      return await refreshUser();
    },
    [refreshUser]
  );

  const logout = useCallback(async () => {
    try {
      if (getAuthToken()) await apiRequest("/auth/logout", { method: "POST" });
    } catch {}
    setAuthToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
