const apiOrigin = (import.meta.env.VITE_API_URL || "").trim().replace(/\/$/, "");
export const API_BASE_URL = apiOrigin ? `${apiOrigin}/api/v1` : "/api/v1";
const ACCESS_KEY = "jcasas:auth_access";
const REFRESH_KEY = "jcasas:auth_refresh";
let refreshPromise = null;

export class ApiError extends Error {
  constructor(message, status, details = null, code = "") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
    this.code = code;
  }
}

function firstDetailMessage(details) {
  if (typeof details === "string") return details;
  if (Array.isArray(details)) return firstDetailMessage(details[0]);
  if (details && typeof details === "object") {
    for (const value of Object.values(details)) {
      const message = firstDetailMessage(value);
      if (message) return message;
    }
  }
  return "";
}

async function renewAccessToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refresh = sessionStorage.getItem(REFRESH_KEY);
      if (!refresh) throw new ApiError("La sesión expiró. Inicia sesión de nuevo.", 401);
      const tokens = await apiRequest("/autenticacion/refresh", {
        method: "POST",
        body: { refresh },
      });
      sessionStorage.setItem(ACCESS_KEY, tokens.access);
      sessionStorage.setItem(REFRESH_KEY, tokens.refresh);
      return tokens.access;
    })().catch((error) => {
      sessionStorage.removeItem(ACCESS_KEY);
      sessionStorage.removeItem(REFRESH_KEY);
      window.dispatchEvent(new Event("jcasas:auth-expired"));
      throw error;
    }).finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

export async function apiRequest(path, {
  method = "GET", body, token, signal, authenticated = false, retryAuth = true,
} = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      signal,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...((token || (authenticated && sessionStorage.getItem(ACCESS_KEY)))
          ? { Authorization: `Bearer ${token || sessionStorage.getItem(ACCESS_KEY)}` }
          : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("No fue posible conectar con el servidor. Revisa que el backend esté iniciado.", 0);
  }

  if (response.status === 401 && authenticated && retryAuth) {
    const access = await renewAccessToken();
    return apiRequest(path, { method, body, token: access, signal, authenticated, retryAuth: false });
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = data?.error;
    const message = error?.message === "Los datos enviados no son válidos."
      ? firstDetailMessage(error.details) || error.message
      : error?.message || "No fue posible completar la solicitud.";
    throw new ApiError(message, response.status, error?.details ?? data, error?.code ?? "");
  }
  return data;
}
