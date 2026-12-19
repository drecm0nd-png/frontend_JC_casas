const BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/v1";

let refreshPromise = null;

function limpiarSesionLocal() {
  localStorage.removeItem("token_jcasas");
  localStorage.removeItem("refresh_jcasas");
  localStorage.removeItem("usuario_jcasas");
}

async function renovarAccessToken() {
  const refresh = localStorage.getItem("refresh_jcasas");
  if (!refresh) {
    limpiarSesionLocal();
    return null;
  }

  if (!refreshPromise) {
    refreshPromise = fetch(`${BASE_URL}/autenticacion/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    })
      .then(async (res) => {
        if (!res.ok) {
          limpiarSesionLocal();
          return null;
        }
        const tokens = await res.json();
        if (tokens.access) localStorage.setItem("token_jcasas", tokens.access);
        if (tokens.refresh) localStorage.setItem("refresh_jcasas", tokens.refresh);
        return tokens.access || null;
      })
      .catch(() => {
        limpiarSesionLocal();
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

export async function apiRequest(endpoint, options = {}, retry = true) {
  const token = localStorage.getItem("token_jcasas");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Si devuelve 401, intenta renovar el token una vez y reintenta la petición original
  if (response.status === 401 && retry && !endpoint.includes("/autenticacion/")) {
    const nuevoAccess = await renovarAccessToken();
    if (nuevoAccess) {
      return apiRequest(endpoint, options, false);
    }
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detalleError = (data.error && data.error.message) || data.detail || data.error || "Error en la solicitud";
    const error = new Error(typeof detalleError === "string" ? detalleError : JSON.stringify(detalleError));
    error.status = response.status;
    error.validationErrors = data;
    if (response.status === 404) {
      error.message = typeof detalleError === "string" ? detalleError : "Recurso o ruta no encontrada (404)";
    }
    throw error;
  }

  return data;
}

function formatearErrorDetalle(valor) {
  if (valor === null || valor === undefined) return "";
  if (typeof valor === "string") return valor;
  if (Array.isArray(valor)) return valor.map(formatearErrorDetalle).join(", ");
  if (typeof valor === "object") {
    return JSON.stringify(valor);
  }
  return String(valor);
}

export function formatearValidationErrors(data) {
  if (!data) return "Error de validación.";
  const detalles = data.error && data.error.details ? data.error.details : data.details || data;
  if (!detalles) return JSON.stringify(data);
  if (typeof detalles === "string") return detalles;
  if (Array.isArray(detalles)) return detalles.map(formatearErrorDetalle).join(", ");
  return Object.entries(detalles)
    .map(([campo, valor]) => `${campo}: ${formatearErrorDetalle(valor)}`)
    .join("; ");
}