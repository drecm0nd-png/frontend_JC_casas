import { apiRequest } from "./Api";

export function toBackendPedido({ direccion, metodo_pago, notas, items }) {
  return {
    direccion,
    metodo_pago,
    notas: notas || "",
    items: items.map((item) => {
      const ingredientes = item.ingredientes && item.ingredientes.length > 0
        ? item.ingredientes.filter((codigo) => typeof codigo === "string" && codigo.length > 0 && codigo.length <= 10)
        : [
            String(item.principio_codigo || ""),
            String(item.proteina_codigo || ""),
            String(item.acompanamiento_codigo || "")
          ].filter((codigo) => codigo && codigo.length > 0 && codigo.length <= 10);

      return {
        almuerzo_id: parseInt(item.almuerzo_id, 10) || 1,
        cantidad: Number(item.cantidad) || 1,
        ingredientes,
        adicionales: (item.adicionales || [])
          .filter((adicional) => adicional && adicional.adicional_id != null)
          .map((adicional) => ({
            adicional_id: Number(adicional.adicional_id),
            cantidad: Number(adicional.cantidad) || 1
          }))
      };
    })
  };
}

export function fromBackendPedido(model) {
  if (!model) return null;
  return {
    id: model.id,
    cliente: model.nombre_cliente || model.cliente || "Cliente",
    telefono: model.telefono || "",
    direccion: model.direccion || "",
    metodoPago: model.metodo_pago || "efectivo",
    tipoEfectivo: model.tipo_efectivo || null,
    billeteSeleccionado: model.billete_seleccionado || null,
    montoEscrito: model.monto_escrito || null,
    estado: model.estado || "pendiente",
    total: model.total || 0,
    fechaCreacion: model.fecha_creacion,
    titulo: model.titulo || `Pedido #${model.id}`,
    tiempo: model.tiempo || "20 - 30 min",
    costoEnvio: model.costo_envio || 0,
    platillos: model.platillos || [],
    items: model.items || [],
    historial: model.historial || []
  };
}

export function fromBackendPedidoList(data) {
  if (!data) return [];
  const results = data.results || data;
  return Array.isArray(results) ? results.map(fromBackendPedido) : [];
}

export async function crearPedido({ direccion, metodo_pago, notas, items }) {
  const body = toBackendPedido({ direccion, metodo_pago, notas, items });

  return apiRequest("/pedido/", {
    method: "POST",
    body: JSON.stringify(body)
  });
}

export async function listarPedidos({ estado, desde, hasta, page, page_size } = {}) {
  const params = new URLSearchParams();
  if (estado) params.set("estado", estado);
  if (desde) params.set("desde", desde);
  if (hasta) params.set("hasta", hasta);
  if (page) params.set("page", page);
  if (page_size) params.set("page_size", page_size);

  const query = params.toString() ? `?${params.toString()}` : "";
  const data = await apiRequest(`/pedido/${query}`);
  return fromBackendPedidoList(data);
}

export async function obtenerPedido(pedido_id) {
  const data = await apiRequest(`/pedido/${pedido_id}/`);
  return fromBackendPedido(data);
}

export async function actualizarEstadoPedido(pedido_id, estado) {
  return apiRequest(`/pedido/${pedido_id}/estado/`, {
    method: "PATCH",
    body: JSON.stringify({ estado })
  });
}

export async function confirmarPedido(pedido_id) {
  return apiRequest(`/pedido/${pedido_id}/confirmar/`, {
    method: "POST"
  });
}

export async function cancelarPedido(pedido_id, motivo) {
  return apiRequest(`/pedido/${pedido_id}/cancelar/`, {
    method: "POST",
    body: JSON.stringify({ motivo: motivo || "" })
  });
}
