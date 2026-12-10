import { apiRequest } from "./Api.js";

export const getCurrentUser = (access) =>
  apiRequest("/usuarios/me", { token: access, authenticated: true });

export const patchCurrentUser = (access, changes) =>
  apiRequest("/usuarios/me", { method: "PATCH", token: access, body: changes, authenticated: true });

export const changeCurrentEmail = (access, changes) =>
  apiRequest("/usuarios/me/email", { method: "PATCH", token: access, body: changes, authenticated: true });

export const changeCurrentPassword = (access, changes) =>
  apiRequest("/usuarios/me/password", { method: "POST", token: access, body: changes, authenticated: true });

export const getCurrentPreferences = (access) =>
  apiRequest("/usuarios/me/preferencias", { token: access, authenticated: true });

export const patchCurrentPreferences = (access, changes) =>
  apiRequest("/usuarios/me/preferencias", { method: "PATCH", token: access, body: changes, authenticated: true });
