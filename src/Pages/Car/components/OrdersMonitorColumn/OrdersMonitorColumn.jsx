import { useState, useEffect } from "react";
import { FaRotate, FaClock, FaCheck, FaTruck } from "react-icons/fa6";
import SectionCard from "../../../../Components/SectionCard/SectionCard";
import { formatPrice } from "../../../../Utils/formatPrice.js";
import { cancelarPedido } from "../../../../Services/PedidoService";
import { useNotifications } from "../../../../Hooks/useNotifications";
import "./OrdersMonitorColumn.css";

const ESTADOS_PASO = [
  { id: "pendiente", label: "Pendiente", icon: <FaClock size={16} /> },
  { id: "confirmado", label: "Confirmado", icon: <FaCheck size={16} /> },
  { id: "enviado", label: "Enviado", icon: <FaTruck size={16} /> },
  { id: "entregado", label: "Entregado", icon: <FaCheck size={16} /> }
];

const ESTADO_TIEMPO = {
  pendiente: "Esperando confirmación",
  confirmado: "En preparación",
  enviado: "En camino a domicilio",
  entregado: "Pedido entregado"
};

export default function OrdersMonitorColumn({ pedidosPendientes, pedidosHistorial, cargarPedidosCliente }) {
  const [openPedido, setOpenPedido] = useState(null);
  const { agregarNotificacion } = useNotifications();

  const handleCancelarPedido = async (pedidoId) => {
    const confirmado = window.confirm("¿Estás seguro de que quieres cancelar este pedido?");
    if (!confirmado) return;
    try {
      await cancelarPedido(pedidoId, "Cancelado desde el carrito");
      await cargarPedidosCliente();
      const ahora = Date.now();
      localStorage.setItem("jcasas:pedidos_sync", String(ahora));
      window.dispatchEvent(new Event("jcasas:pedidos_actualizados"));
      try {
        const previas = JSON.parse(localStorage.getItem("notificaciones_jcasas") || "[]");
        localStorage.setItem("notificaciones_jcasas", JSON.stringify([{
          id: `notif-cancel-${ahora}-${Math.floor(Math.random() * 1000)}`,
          titulo: `Pedido #${pedidoId} cancelado`,
          mensaje: `El pedido #${pedidoId} ha sido cancelado.`,
          estado: "cancelado",
          pedidoId,
          hora: new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
          leida: false
        }, ...previas]));
      } catch {}
      window.dispatchEvent(new Event("jcasas:notificaciones"));
      agregarNotificacion({
        pedidoId: pedidoId,
        estado: "cancelado",
        titulo: `Pedido #${pedidoId} cancelado`,
        mensaje: "El pedido fue cancelado por el cliente."
      });
      alert(`Pedido #${pedidoId} cancelado.`);
    } catch (err) {
      alert("No se pudo cancelar el pedido. Intenta de nuevo.");
      console.error("Error cancelando pedido:", err);
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpenPedido(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openPedido]);

  const getProgressWidth = (estado) => {
    switch (estado) {
      case "pendiente": return "25%";
      case "confirmado": return "50%";
      case "enviado": return "80%";
      case "entregado": return "100%";
      case "cancelado": return "0%";
      default: return "50%";
    }
  };

  const renderStepper = (estadoActual) => {
    const pasoIndex = ESTADOS_PASO.findIndex((e) => e.id === estadoActual);
    return (
      <div className="order-stepper">
        {ESTADOS_PASO.map((paso) => {
          const isCompleted = ESTADOS_PASO.indexOf(paso) < Math.max(pasoIndex, 0);
          const isActive = paso.id === estadoActual;
          return (
            <div key={paso.id} className="order-stepper-step">
              <div className="order-stepper-line" />
              <div className={`order-stepper-dot ${isCompleted ? "completed" : ""} ${isActive ? "active" : ""}`}>
                {isCompleted ? <FaCheck size={14} fill="#15803d" /> : paso.icon}
              </div>
              <span className={`order-stepper-label ${isCompleted || isActive ? "order-stepper-label--on" : ""}`}>{paso.label}</span>
            </div>
          );
        })}
      </div>
    );
  };

  const renderPedidoDetail = (ped) => {
    const pasoIndex = ESTADOS_PASO.findIndex((e) => e.id === ped.estado);
    const pasoActual = pasoIndex >= 0 ? ESTADOS_PASO[pasoIndex] : ESTADOS_PASO[0];
    return (
      <div className="order-detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="order-detail-card">
          <div className="order-detail-header">
            <div className="order-detail-header-left">
              <span className="order-detail-id">Pedido #{ped.id}</span>
              <span className={`order-detail-badge status-${ped.estado}`}>{ped.estado}</span>
            </div>
            <button type="button" className="order-detail-close" onClick={() => setOpenPedido(null)}>&times;</button>
          </div>
          <div className="order-detail-status status-top">
            <span className="order-detail-status-icon">{pasoActual.icon}</span>
            <div>
              <span className="order-detail-status-title">{pasoActual.label}</span>
              <span className="order-detail-status-sub">{ESTADO_TIEMPO[ped.estado] || ""}</span>
            </div>
          </div>
          <p className="order-detail-title">{ped.titulo}</p>
          <div className="order-detail-progress">
            <div className="order-detail-progress-track">
              <div className="order-detail-progress-fill" style={{ width: getProgressWidth(ped.estado) }} />
            </div>
          </div>
          <div className="order-detail-stepper">
            {renderStepper(ped.estado)}
          </div>
          <div className="order-detail-footer">
            <span>Tiempo est: <strong>{ped.tiempo}</strong></span>
            <span className="order-detail-amount">{formatPrice(ped.total)} $</span>
            {ped.metodoPago && (
              <span className="order-detail-pago">Pago: <strong>{ped.metodoPago}</strong></span>
            )}
            {ped.direccion && (
              <span className="order-detail-direccion">Dir: <strong>{ped.direccion}</strong></span>
            )}
            {ped.telefono && (
              <span className="order-detail-telefono">Tel: <strong>{ped.telefono}</strong></span>
            )}
            {ped.costoEnvio != null && (
              <span className="order-detail-costoenvio">Envío: <strong>{formatPrice(ped.costoEnvio)} $</strong></span>
            )}
            {Array.isArray(ped.items) && ped.items.length > 0 && (
              <div className="order-detail-items">
                <span className="order-detail-items-label">Ítems:</span>
                {ped.items.map((item, i) => {
                  const nombre = item.almuerzo_nombre || item.nombre || item.titulo || `Ítem ${i + 1}`;
                  const ingredientes = Array.isArray(item.ingredientes) && item.ingredientes.length > 0
                    ? item.ingredientes.join(", ")
                    : "";
                  const adicionales = Array.isArray(item.adicionales) && item.adicionales.length > 0
                    ? item.adicionales.map((a) => (a.nombre || a.adicional_nombre || a)).join(", ")
                    : "";
                  const partes = [nombre, ingredientes, adicionales].filter(Boolean);
                  return (
                    <span key={i} className="order-detail-item-chip">
                      {partes.join(" - ")}
                    </span>
                  );
                })}
              </div>
            )}
            {["pendiente", "confirmado", "preparacion"].includes(
              String(ped.estado || ped.estado_actual || "").toLowerCase()
            ) && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCancelarPedido(ped.id);
                }}
                style={{
                  marginTop: "0.6rem",
                  padding: "0.4rem 0.85rem",
                  borderRadius: "8px",
                  border: "1px solid #dc2626",
                  background: "#fee2e2",
                  color: "#b91c1c",
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Cancelar pedido
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="car-orders-column">
      <SectionCard title="Pedidos en Curso" variant="subcard">
        <div className="car-orders-scroll-box">
          {pedidosPendientes.length > 0 ? (
            pedidosPendientes.map((ped) => {
              const isOpen = openPedido === ped.id;
              return (
                <div key={ped.id} className="car-order-pending-item" onClick={() => setOpenPedido(ped.id)}>
                  <div className="car-order-item-top">
                    <span className="car-order-id">Pedido #{ped.id}</span>
                    <span className="car-badge-pending">{ped.estado}</span>
                  </div>
                  <p className="car-order-title">{ped.titulo}</p>
                  <div className="car-order-progress-bar">
                    <div className="car-order-progress-fill" style={{ width: getProgressWidth(ped.estado) }} />
                  </div>
                  <div className="car-order-footer">
                    <span>Tiempo est: <strong>{ped.tiempo}</strong></span>
                    <span className="car-order-amount">{formatPrice(ped.total)} $</span>
                    {["pendiente", "confirmado", "preparacion"].includes(
                      String(ped.estado || ped.estado_actual || "").toLowerCase()
                    ) && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCancelarPedido(ped.id);
                        }}
                        style={{
                          marginTop: "0.6rem",
                          padding: "0.4rem 0.85rem",
                          borderRadius: "8px",
                          border: "1px solid #dc2626",
                          background: "#fee2e2",
                          color: "#b91c1c",
                          fontSize: "0.82rem",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Cancelar pedido
                      </button>
                    )}
                  </div>
                  {isOpen && renderPedidoDetail(ped)}
                </div>
              );
            })
          ) : (
            <p className="car-empty-history">No tienes pedidos activos.</p>
          )}
        </div>
      </SectionCard>

      <SectionCard title="Historial de Almuerzos" variant="subcard">
        <div className="car-orders-scroll-box">
          {pedidosHistorial.length > 0 ? (
            pedidosHistorial.map((ped) => (
              <div key={ped.id} className="car-order-completed-item">
                <div className="car-order-item-top">
                  <span className="car-order-id">Pedido #{ped.id}</span>
                  <span className="car-badge-completed">✓ Entregado</span>
                </div>
                <p className="car-order-title">{ped.titulo}</p>
                <div className="car-order-footer">
                  <span className="car-order-amount">{formatPrice(ped.total)} $</span>
                  <button
                    type="button"
                    onClick={() => alert(`Añadiendo de nuevo el pedido #${ped.id} al carrito...`)}
                    className="btn-reorder"
                  >
                    <FaRotate size={12} /> Repetir
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="car-empty-history">No hay historial disponible.</p>
          )}
        </div>
      </SectionCard>

      {openPedido && (
        <div className="order-detail-backdrop" onClick={() => setOpenPedido(null)} />
      )}
    </div>
  );
}