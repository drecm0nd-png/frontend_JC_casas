import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext.jsx";
import { loginRequest, logoutRequest, refreshRequest, registerRequest } from "../Services/AuthService.js";
import { getCurrentUser } from "../Services/UserService.js";

const ACCESS_KEY = "jcasas:auth_access";
const REFRESH_KEY = "jcasas:auth_refresh";
let sessionRestorePromise = null;

function perfilFrontend(usuario) {
  if (!usuario) return null;
  return {
    id: usuario.id,
    name: [usuario.nombres, usuario.apellidos].filter(Boolean).join(" ") || usuario.nombre || "",
    email: usuario.email,
    phone: usuario.telefono || "",
    roles: usuario.roles || [],
    active: usuario.activo,
    hasPassword: usuario.tiene_contrasena,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const saveSession = useCallback((tokens) => {
    sessionStorage.setItem(ACCESS_KEY, tokens.access);
    sessionStorage.setItem(REFRESH_KEY, tokens.refresh);
  }, []);

  const clearSession = useCallback(() => {
    sessionStorage.removeItem(ACCESS_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    let mounted = true;
    if (!sessionRestorePromise) {
      sessionRestorePromise = (async () => {
        const refresh = sessionStorage.getItem(REFRESH_KEY);
        if (!refresh) return null;
        const tokens = await refreshRequest(refresh);
        saveSession(tokens);
        const usuario = await getCurrentUser(tokens.access);
        return perfilFrontend(usuario);
      })();
    }
    const pendingRestore = sessionRestorePromise;
    pendingRestore
      .then((restoredUser) => {
        if (mounted && restoredUser) setUser(restoredUser);
      })
      .catch(() => {
        if (mounted) clearSession();
      })
      .finally(() => {
        if (sessionRestorePromise === pendingRestore) sessionRestorePromise = null;
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [clearSession, saveSession]);

  useEffect(() => {
    window.addEventListener("jcasas:auth-expired", clearSession);
    return () => window.removeEventListener("jcasas:auth-expired", clearSession);
  }, [clearSession]);

  const login = useCallback(async (email, password) => {
    const data = await loginRequest(email, password);
    saveSession({ access: data.access, refresh: data.refresh });
    setUser(perfilFrontend(data.usuario));
    return data.usuario;
  }, [saveSession]);

  const register = useCallback(async (datos) => {
    return registerRequest(datos);
  }, []);

  const logout = useCallback(async () => {
    const refresh = sessionStorage.getItem(REFRESH_KEY);
    try {
      if (refresh) await logoutRequest(refresh);
    } catch {
      // La sesión local se limpia incluso si el servidor no está disponible.
    } finally {
      clearSession();
    }
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: Boolean(user), isLoading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
