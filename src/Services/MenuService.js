import { apiRequest } from "./Api.js";

export function toBackendIngrediente({
  codigo,
  categoria,
  nombre,
  cantidad,
  unidad_medida,
  consumo_por_almuerzo,
  disponibilidad
}) {
  return {
    codigo,
    categoria,
    nombre,
    cantidad,
    unidad_medida,
    consumo_por_almuerzo,
    disponibilidad
  };
}

export function fromBackendIngrediente(ingrediente) {
  if (!ingrediente) return null;
  return {
    id: ingrediente.id,
    codigo: ingrediente.codigo,
    categoria: ingrediente.categoria,
    nombre: ingrediente.nombre,
    cantidad: ingrediente.cantidad,
    unidad_medida: ingrediente.unidad_medida,
    consumo_por_almuerzo: ingrediente.consumo_por_almuerzo,
    disponibilidad: ingrediente.disponibilidad
  };
}

export function toBackendAdicional({ nombre, descripcion, precio }) {
  return { nombre, descripcion, precio };
}

export function fromBackendAdicional(adicional) {
  if (!adicional) return null;
  return {
    id: adicional.id,
    nombre: adicional.nombre,
    descripcion: adicional.descripcion,
    precio: adicional.precio
  };
}

export const MenuService = {
  // --- INGREDIENTES (InventarioM) ---
  getIngredientes: (categoria = "") => {
    const query =
      categoria && categoria !== "Todos"
        ? `?categoria=${encodeURIComponent(categoria)}`
        : "";
    return apiRequest(`/menu/ingredientes/${query}`);
  },
  crearIngrediente: (payload) =>
    apiRequest("/menu/ingredientes/", {
      method: "POST",
      body: JSON.stringify(toBackendIngrediente(payload)),
    }),
  editarIngrediente: (id, payload) =>
    apiRequest(`/menu/ingredientes/${id}/`, {
      method: "PATCH",
      body: JSON.stringify(toBackendIngrediente(payload)),
    }),
  ajustarStockIngrediente: (id, delta) =>
    apiRequest(`/menu/ingredientes/${id}/ajustar-stock/`, {
      method: "PATCH",
      body: JSON.stringify({ delta }),
    }),
  eliminarIngrediente: (id) =>
    apiRequest(`/menu/ingredientes/${id}/`, {
      method: "DELETE",
    }),

  // --- ADICIONALES (InventarioAd) ---
  getAdicionales: () => apiRequest("/menu/adicionales/"),
  crearAdicional: (payload) =>
    apiRequest("/menu/adicionales/", {
      method: "POST",
      body: JSON.stringify(toBackendAdicional(payload)),
    }),
  editarAdicional: (id, payload) =>
    apiRequest(`/menu/adicionales/${id}/`, {
      method: "PATCH",
      body: JSON.stringify(toBackendAdicional(payload)),
    }),
  eliminarAdicional: (id) =>
    apiRequest(`/menu/adicionales/${id}/`, {
      method: "DELETE",
    }),
};
