import { apiRequest } from "./Api.js";

export const loginRequest = (email, password) =>
  apiRequest("/autenticacion/login", { method: "POST", body: { email, password } });

export const registerRequest = (datos) =>
  apiRequest("/usuarios/registro", { method: "POST", body: datos });

export const refreshRequest = (refresh) =>
  apiRequest("/autenticacion/refresh", { method: "POST", body: { refresh } });

export const logoutRequest = (refresh) =>
  apiRequest("/autenticacion/logout", { method: "POST", body: { refresh } });
