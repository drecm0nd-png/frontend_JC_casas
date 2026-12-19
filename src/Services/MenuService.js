import { apiRequest } from "./Api.js";

const CATEGORIA_ID_A_NOMBRE = {
  1: "Principio",
  2: "Acompañamiento",
  3: "Proteína",
};

const CATEGORIA_NOMBRE_A_ID = {
  principio: 1,
  acompanamiento: 2,
  acompañamiento: 2,
  proteina: 3,
  proteína: 3,
};

export function normalizarTexto(str) {
  if (!str) return "";
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function categoriaIdANombre(categoria) {
  if (typeof categoria === "number") {
    return CATEGORIA_ID_A_NOMBRE[categoria] || String(categoria);
  }
  return String(categoria);
}

export function categoriaANombre(categoria) {
  if (categoria == null) return "";
  if (typeof categoria === "number") return categoriaIdANombre(categoria);
  const norm = normalizarTexto(String(categoria));
  if (norm === "principio") return "Principio";
  if (norm === "acompanamiento") return "Acompañamiento";
  if (norm === "proteina") return "Proteína";
  return String(categoria);
}

export function categoriaANumero(categoria) {
  if (typeof categoria === "number") return categoria;
  return CATEGORIA_NOMBRE_A_ID[normalizarTexto(String(categoria))] ?? null;
}

export function extraerLista(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  if (data && Array.isArray(data.data)) return data.data;
  return [];
}

export function normalizarIngrediente(ingrediente) {
  if (!ingrediente) return null;
  const categoriaRaw =
    ingrediente.categoria_nombre ??
    ingrediente.categoria_display ??
    ingrediente.categoria_id ??
    ingrediente.categoria;
  return {
    id: ingrediente.id,
    codigo: ingrediente.codigo,
    categoria: categoriaANombre(categoriaRaw),
    categoriaId:
      typeof ingrediente.categoria_id === "number"
        ? ingrediente.categoria_id
        : categoriaANumero(categoriaRaw),
    nombre: ingrediente.nombre,
    cantidad: ingrediente.cantidad,
    unidad_medida: ingrediente.unidad_medida,
    consumo_por_almuerzo: ingrediente.consumo_por_almuerzo,
    disponibilidad: ingrediente.disponibilidad,
  };
}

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
    categoria: categoriaANumero(categoria) ?? categoria,
    nombre,
    cantidad,
    unidad_medida,
    consumo_por_almuerzo,
    disponibilidad
  };
}

export function fromBackendIngrediente(ingrediente) {
  return normalizarIngrediente(ingrediente);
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
    precio: adicional.precio,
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
