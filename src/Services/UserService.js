import { apiRequest } from "./Api";

export function toBackendPerfil({ nombre, telefono }) {
  return { nombre, telefono };
}

export function fromBackendPerfil(perfil) {
  if (!perfil) return null;
  return {
    id: perfil.id,
    nombre: perfil.nombre,
    email: perfil.email,
    telefono: perfil.telefono,
    role: (perfil.roles && perfil.roles[0]) || "cliente",
    activo: perfil.activo,
    tiene_contrasena: perfil.tiene_contrasena
  };
}

export function toBackendPreferencias({ idioma, moneda, hora, inicio, ...notifs }) {
  return {
    idioma,
    moneda,
    formato_hora: hora,
    pantalla_inicio: inicio,
    alertas_pedidos: notifs.orderAlerts,
    sonido_pedidos: notifs.orderSound,
    avisos_cancelacion: notifs.orderCancelled,
    avisos_reservas: notifs.reservations,
    avisos_inventario_bajo: notifs.lowStock,
    reporte_semanal: notifs.emailWeekly
  };
}

export function fromBackendPreferencias(prefs) {
  if (!prefs) return null;
  return {
    idioma: prefs.idioma,
    moneda: prefs.moneda,
    hora: prefs.formato_hora,
    inicio: prefs.pantalla_inicio,
    orderAlerts: prefs.alertas_pedidos,
    orderSound: prefs.sonido_pedidos,
    orderCancelled: prefs.avisos_cancelacion,
    reservations: prefs.avisos_reservas,
    lowStock: prefs.avisos_inventario_bajo,
    emailWeekly: prefs.reporte_semanal
  };
}

export async function obtenerPerfil() {
  return apiRequest("/usuarios/me");
}

export async function actualizarPerfil({ nombre, telefono }) {
  return apiRequest("/usuarios/me", {
    method: "PATCH",
    body: JSON.stringify(toBackendPerfil({ nombre, telefono }))
  });
}

export async function actualizarEmail({ email, password_actual }) {
  return apiRequest("/usuarios/me/email", {
    method: "PATCH",
    body: JSON.stringify({ email, password_actual })
  });
}

export async function cambiarPassword({ password_actual, password_nueva }) {
  return apiRequest("/usuarios/me/password", {
    method: "POST",
    body: JSON.stringify({ password_actual, password_nueva })
  });
}

export async function obtenerPreferencias() {
  return apiRequest("/usuarios/me/preferencias");
}

export async function actualizarPreferencias(preferencias) {
  return apiRequest("/usuarios/me/preferencias", {
    method: "PATCH",
    body: JSON.stringify(toBackendPreferencias(preferencias))
  });
}

export async function listarUsuarios({ q, rol, activo, page, page_size } = {}) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (rol) params.set("rol", rol);
  if (activo !== undefined) params.set("activo", activo);
  if (page) params.set("page", page);
  if (page_size) params.set("page_size", page_size);

  const query = params.toString() ? `?${params.toString()}` : "";
  return apiRequest(`/usuarios/${query}`);
}

export async function obtenerUsuario(usuario_id) {
  return apiRequest(`/usuarios/${usuario_id}/`);
}

export async function actualizarUsuario(usuario_id, { nombre, activo }) {
  return apiRequest(`/usuarios/${usuario_id}/`, {
    method: "PATCH",
    body: JSON.stringify({ nombre, activo })
  });
}

export async function eliminarUsuario(usuario_id) {
  return apiRequest(`/usuarios/${usuario_id}/`, {
    method: "DELETE"
  });
}
