import { useState } from "react";
import { AuthContext } from "./AuthContext.jsx";
import { AuthService, obtenerUsuarioGuardado } from "../Services/AuthService.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(obtenerUsuarioGuardado());

  function login(userData) {
    setUser(userData);
  }

  function register(userData) {
    setUser(userData);
  }

  async function logout() {
    await AuthService.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: Boolean(user), login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
