import { apiRequest } from "./Api.js";

const TOKEN_KEY = "token_jcasas";
const REFRESH_KEY = "refresh_jcasas";
const USER_KEY = "usuario_jcasas";

function guardarSesion({ usuario, access, refresh }) {
  if (access) localStorage.setItem(TOKEN_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
  if (usuario) localStorage.setItem(USER_KEY, JSON.stringify(usuario));
}

export function limpiarSesionLocal() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
}

export function obtenerUsuarioGuardado() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const AuthService = {
  async login(email, password) {
    const data = await apiRequest("/autenticacion/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    guardarSesion(data);
    return data.usuario;
  },

  async registrar(datos) {
    const data = await apiRequest("/usuarios/registro", {
      method: "POST",
      body: JSON.stringify(datos),
    });

    if (data?.access || data?.usuario) {
      guardarSesion(data);
    }

    return data;
  },

  async loginGoogle(credential) {
    const data = await apiRequest("/autenticacion/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    });

    guardarSesion(data);
    return data.usuario;
  },

  async refreshToken() {
    const refresh = localStorage.getItem(REFRESH_KEY);
    if (!refresh) throw new Error("No hay token de actualización.");

    const data = await apiRequest("/autenticacion/refresh", {
      method: "POST",
      body: JSON.stringify({ refresh }),
    });

    guardarSesion(data);
    return data;
  },

  async logout() {
    const refresh = localStorage.getItem(REFRESH_KEY);
    try {
      if (refresh) {
        await apiRequest("/autenticacion/logout", {
          method: "POST",
          body: JSON.stringify({ refresh }),
        });
      }
    } catch {

    } finally {
      limpiarSesionLocal();
    }
  },
};