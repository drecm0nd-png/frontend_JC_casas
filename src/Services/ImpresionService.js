import { apiRequest } from "./Api";

export function fromBackendDispositivo(dispositivo) {
  if (!dispositivo) return null;
  return {
    id: dispositivo.id,
    nombre: dispositivo.nombre,
    direccion_mac: dispositivo.direccion_mac,
    ip: dispositivo.ip,
    activo: dispositivo.activo,
    configurado_en: dispositivo.configurado_en,
    actualizado_en: dispositivo.actualizado_en
  };
}

export function fromBackendEstadoImpresora(estado) {
  if (!estado) return null;
  return {
    disponible: estado.disponible,
    dispositivos_activos: estado.dispositivos_activos,
    mensaje: estado.mensaje
  };
}

export function fromBackendComanda(comanda) {
  if (!comanda) return null;
  return {
    pedido_id: comanda.pedido_id,
    fecha: comanda.fecha,
    nombre_cliente: comanda.nombre_cliente,
    telefono: comanda.telefono,
    direccion: comanda.direccion,
    total: comanda.total,
    metodo_pago: comanda.metodo_pago,
    notas: comanda.notas,
    items: comanda.items || []
  };
}

export function fromBackendTrabajo(trabajo) {
  if (!trabajo) return null;
  return {
    id: trabajo.id,
    pedido_id: trabajo.pedido_id,
    comanda_id: trabajo.comanda_id,
    estado: trabajo.estado,
    fecha_creacion: trabajo.fecha_creacion,
    fecha_impresion: trabajo.fecha_impresion,
    error: trabajo.error,
    intentos: trabajo.intentos
  };
}

export async function listarDispositivos() {
  const data = await apiRequest("/impresora/dispositivos/");
  const results = data.results || data || [];
  return Array.isArray(results) ? results.map(fromBackendDispositivo) : [];
}

export async function crearDispositivo({ nombre, direccion_mac, ip, activo }) {
  return apiRequest("/impresora/dispositivos/", {
    method: "POST",
    body: JSON.stringify({ nombre, direccion_mac, ip, activo })
  });
}

export async function obtenerDispositivo(pk) {
  const data = await apiRequest(`/impresora/dispositivos/${pk}/`);
  return fromBackendDispositivo(data);
}

export async function actualizarDispositivo(pk, campos) {
  return apiRequest(`/impresora/dispositivos/${pk}/`, {
    method: "PATCH",
    body: JSON.stringify(campos)
  });
}

export async function estadoImpresora() {
  const data = await apiRequest("/impresora/estado/");
  return fromBackendEstadoImpresora(data);
}

export async function obtenerComanda(pedido_id) {
  const data = await apiRequest(`/impresora/comandas/${pedido_id}/`);
  return fromBackendComanda(data);
}

export async function imprimirComanda(pedido_id) {
  const data = await apiRequest(`/impresora/comandas/${pedido_id}/imprimir/`, {
    method: "POST"
  });
  return fromBackendTrabajo(data);
}

export async function reimprimirTrabajo(trabajo_id) {
  const data = await apiRequest(`/impresora/trabajos/${trabajo_id}/reimprimir/`, {
    method: "POST"
  });
  return fromBackendTrabajo(data);
}

export async function listarTrabajos({ estado, pedido, page, page_size } = {}) {
  const params = new URLSearchParams();
  if (estado) params.set("estado", estado);
  if (pedido) params.set("pedido", pedido);
  if (page) params.set("page", page);
  if (page_size) params.set("page_size", page_size);

  const query = params.toString() ? `?${params.toString()}` : "";
  const data = await apiRequest(`/impresora/trabajos/${query}`);
  const results = data.results || data || [];
  return Array.isArray(results) ? results.map(fromBackendTrabajo) : [];
}

export async function obtenerTrabajo(trabajo_id) {
  const data = await apiRequest(`/impresora/trabajos/${trabajo_id}/`);
  return fromBackendTrabajo(data);
}
