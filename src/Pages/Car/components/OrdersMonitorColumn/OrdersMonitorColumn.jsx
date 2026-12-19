import { useState, useEffect } from "react";
import { FaRotate, FaClock, FaCheck, FaTruck } from "react-icons/fa6";
import SectionCard from "../../../../Components/SectionCard/SectionCard";
import { formatPrice } from "../../../../Utils/formatPrice.js";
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

export default function OrdersMonitorColumn({ pedidosPendientes, pedidosHistorial }) {
  const [openPedido, setOpenPedido] = useState(null);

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