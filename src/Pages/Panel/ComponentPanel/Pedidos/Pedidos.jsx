import { useState, useEffect } from "react";
import {
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  MapPin,
  ChevronDown,
  Phone,
  User,
  Wallet,
  Truck,
  Receipt,
  List,
  Edit,
  X
} from "lucide-react";
import "./Pedidos.css";
import { listarPedidos, confirmarPedido, cancelarPedido, actualizarEstadoPedido } from "../../../../Services/PedidoService";
import { useNotifications } from "../../../../Hooks/useNotifications";
import { formatPrice } from "../../../../Utils/formatPrice.js";

const ESTADO_LABELS = {
  pendiente: "Pendiente",
  confirmado: "Confirmado",
  enviado: "Enviado",
  entregado: "Entregado",
  cancelado: "Cancelado"
};

const ESTADO_DESCRIPCIONES = {
  pendiente: "Esperando confirmación del pedido",
  confirmado: "Pedido recibido y en preparación",
  enviado: "En camino hacia el domicilio",
  entregado: "Pedido entregado al cliente",
  cancelado: "Pedido cancelado"
};

const ESTADO_ICONOS = {
  pendiente: Clock,
  confirmado: CheckCircle2,
  enviado: Truck,
  entregado: CheckCircle2,
  cancelado: XCircle
};

const ESTADO_COLORES = {
  pendiente: "#b45309",
  confirmado: "#0369a1",
  enviado: "#6d28d9",
  entregado: "#15803d",
  cancelado: "#b91c1c"
};

export default function HistorialPedidos() {
  const { notificaciones, agregarNotificacion } = useNotifications();

  const [activeFilter, setActiveFilter] = useState("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalPedidoId, setModalPedidoId] = useState(null);

  const [pedidos, setPedidos] = useState([]);

  useEffect(() => {
    const cargarPedidos = async () => {
      try {
        const lista = await listarPedidos();
        setPedidos(lista);
      } catch (err) {
        console.error("Error cargando pedidos:", err);
        setPedidos([]);
      }
    };
    cargarPedidos();
  }, []);

  const pedidoParaModal = pedidos.find((p) => p.id === modalPedidoId);

  const transicionesValidas = {
    pendiente: ["confirmado", "cancelado"],
    confirmado: ["enviado", "cancelado"],
    enviado: ["entregado"],
    entregado: [],
    cancelado: []
  };

  const esTransicionValida = (estadoActual, nuevoEstado) =>
    transicionesValidas[estadoActual]?.includes(nuevoEstado) ?? false;

  const handleStatusChange = async (id, newStatus) => {
    const pedido = pedidos.find((p) => p.id === id);
    if (!pedido) return;

    try {
      if (newStatus === "confirmado") {
        await confirmarPedido(id);
      } else if (newStatus === "cancelado") {
        await cancelarPedido(id, "Cancelado desde el panel");
      } else {
        await actualizarEstadoPedido(id, newStatus);
      }

      const listaActualizada = await listarPedidos();
      setPedidos(listaActualizada);

      const notificacionPedido = {
        id: Date.now(),
        titulo: `Pedido #${id} ${ESTADO_LABELS[newStatus] || newStatus}`,
        mensaje: `El estado de tu pedido #${id} cambió a ${ESTADO_LABELS[newStatus] || newStatus}.`,
        fecha: new Date().toISOString(),
        leida: false
      };
      try {
        const previas = JSON.parse(localStorage.getItem("notificaciones_jcasas") || "[]");
        localStorage.setItem("notificaciones_jcasas", JSON.stringify([notificacionPedido, ...previas]));
      } catch {}
      window.dispatchEvent(new Event("jcasas:notificaciones"));
      window.dispatchEvent(new Event("jcasas:pedidos_actualizados"));
    } catch (err) {
      alert(err.message || "No se pudo cambiar el estado del pedido.");
    }

    setIsModalOpen(false);
    setModalPedidoId(null);
  };

  const toggleAccordion = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const getProgressWidth = (estado) => {
    switch (estado) {
      case "pendiente":
        return "25%";
      case "confirmado":
        return "50%";
      case "enviado":
        return "80%";
      case "entregado":
        return "100%";
      case "cancelado":
        return "0%";
      default:
        return "50%";
    }
  };

  const renderDetallePago = (pedido) => {
    if (pedido.metodoPago !== "efectivo") {
      return pedido.metodoPago.toUpperCase();
    }
    if (pedido.tipoEfectivo === "billete" && pedido.billeteSeleccionado) {
      return `Efectivo — Billete de ${formatPrice(pedido.billeteSeleccionado)} $`;
    }
    if (pedido.tipoEfectivo === "monto" && pedido.montoEscrito) {
      return `Efectivo — Monto ingresado: ${formatPrice(pedido.montoEscrito)} $`;
    }
    return "Efectivo";
  };

  const filteredPedidos = pedidos.filter((p) => {
    const matchesFilter =
      activeFilter === "todos" || p.estado === activeFilter;
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      p.cliente.toLowerCase().includes(term) ||
      p.direccion.toLowerCase().includes(term) ||
      p.id.toString().toLowerCase().includes(term) ||
      p.titulo.toLowerCase().includes(term);
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="pedidos-main-card">
      <div className="pedidos-header">
        <h2 className="pedidos-title">Gestión y Historial de Pedidos</h2>
        <p className="pedidos-subtitle">
          Haz clic sobre cualquier tarjeta para ver el detalle completo del cliente, pago y entrega.
        </p>
      </div>

      {/* Buscador y Filtros */}
      <div className="records-card">
        <div className="search-filter-bar">
          <div className="search-input-box">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Buscar por cliente, dirección, plato o ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            <button
              type="button"
              className={`pill-button filter-pill--todos ${activeFilter === "todos" ? "active" : ""}`}
              onClick={() => setActiveFilter("todos")}
              aria-label="Todos"
            >
              <List size={16} className="filter-pill-icon" />
              <span className="filter-pill-text">Todos</span>
            </button>
            <button
              type="button"
              className={`pill-button filter-pill--pendiente ${activeFilter === "pendiente" ? "active" : ""}`}
              onClick={() => setActiveFilter("pendiente")}
              aria-label="Pendientes"
            >
              <Clock size={16} className="filter-pill-icon" />
              <span className="filter-pill-text">Pendientes</span>
            </button>
            <button
              type="button"
              className={`pill-button filter-pill--confirmado ${activeFilter === "confirmado" ? "active" : ""}`}
              onClick={() => setActiveFilter("confirmado")}
              aria-label="Confirmados"
            >
              <CheckCircle2 size={16} className="filter-pill-icon" />
              <span className="filter-pill-text">Confirmados</span>
            </button>
            <button
              type="button"
              className={`pill-button filter-pill--enviado ${activeFilter === "enviado" ? "active" : ""}`}
              onClick={() => setActiveFilter("enviado")}
              aria-label="Enviados"
            >
              <Truck size={16} className="filter-pill-icon" />
              <span className="filter-pill-text">Enviados</span>
            </button>
            <button
              type="button"
              className={`pill-button filter-pill--entregado ${activeFilter === "entregado" ? "active" : ""}`}
              onClick={() => setActiveFilter("entregado")}
              aria-label="Entregados"
            >
              <CheckCircle2 size={16} className="filter-pill-icon" />
              <span className="filter-pill-text">Entregados</span>
            </button>
            <button
              type="button"
              className={`pill-button filter-pill--cancelado ${activeFilter === "cancelado" ? "active" : ""}`}
              onClick={() => setActiveFilter("cancelado")}
              aria-label="Cancelados"
            >
              <XCircle size={16} className="filter-pill-icon" />
              <span className="filter-pill-text">Cancelados</span>
            </button>
          </div>
        </div>

        {/* Lista con la tarjeta de Pedidos en Curso del Carrito */}
        <div className="pedidos-list">
          {filteredPedidos.length === 0 ? (
            <div className="pedidos-empty">
              <p>Sin pedidos registrados.</p>
            </div>
          ) : filteredPedidos.map((pedido) => {
            const isExpanded = expandedId === pedido.id;
            const isEnCurso = ["pendiente", "confirmado", "enviado"].includes(
              pedido.estado
            );
            const EstadoIcon = ESTADO_ICONOS[pedido.estado];
            const estadoColor = ESTADO_COLORES[pedido.estado];

            return (
              <div
                key={pedido.id}
                onClick={() => toggleAccordion(pedido.id)}
                className={`${
                  isEnCurso
                    ? "car-order-pending-item"
                    : "car-order-completed-item"
                } panel-order-card ${isExpanded ? "is-expanded" : ""}`}
              >
                {/* Parte superior idéntica a la tarjeta del Carrito */}
                <div className="car-order-item-top">
                  <span className="car-order-id">Pedido #{pedido.id}</span>

                  <div
                    className="panel-order-actions"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="panel-order-current-status">
                      <span
                        className={`panel-order-badge status-${pedido.estado}`}
                        style={{
                          backgroundColor:
                            estadoColor && estadoColor + "15",
                          color: estadoColor,
                          borderColor: estadoColor
                        }}
                      >
                        <EstadoIcon size={12} />
                        <span>{ESTADO_LABELS[pedido.estado]}</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      className="btn-cambiar-estado"
                      onClick={(e) => {
                        e.stopPropagation();
                        setModalPedidoId(pedido.id);
                        setIsModalOpen(true);
                      }}
                      aria-label="Cambiar estado del pedido"
                    >
                      <Edit size={16} />
                      <span>Cambiar estado</span>
                    </button>

                    <button
                      type="button"
                      aria-label="Desplegar detalles del pedido"
                      className={`btn-chevron ${isExpanded ? "rotate" : ""}`}
                      onClick={() => toggleAccordion(pedido.id)}
                    >
                      <ChevronDown size={18} />
                    </button>
                  </div>
                </div>

                {/* Título del pedido igual que en el carrito */}
                <p className="car-order-title">{pedido.titulo}</p>

                {/* Barra de progreso igual que en pedidos en curso */}
                {pedido.estado !== "cancelado" && (
                  <div className="car-order-progress-bar">
                    <div
                      className="car-order-progress-fill"
                      style={{ width: getProgressWidth(pedido.estado) }}
                    ></div>
                  </div>
                )}

                {/* Footer base igual que en el carrito */}
                <div className="car-order-footer">
                  <span>
                    Tiempo est: <strong>{pedido.tiempo}</strong>
                  </span>
                  <span className="car-order-amount">
                    {formatPrice(pedido.total)} $
                  </span>
                </div>

                {/* Desplegable con la información detallada al hacer clic */}
                {isExpanded && (
                  <div
                    className="panel-order-details"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="detail-divider"></div>

                    <div className="detail-grid">
                      <div className="detail-info-item">
                        <span className="detail-label">Cliente</span>
                        <span className="detail-value flex-align">
                          <User size={14} /> {pedido.cliente}
                        </span>
                      </div>

                      <div className="detail-info-item">
                        <span className="detail-label">Teléfono</span>
                        <span className="detail-value flex-align">
                          <Phone size={14} /> {pedido.telefono}
                        </span>
                      </div>

                      <div className="detail-info-item">
                        <span className="detail-label">Estado del Pedido</span>
                        <span className="detail-value">
                          <strong>{ESTADO_LABELS[pedido.estado]}</strong>
                        </span>
                      </div>

                      <div className="detail-info-item detail-span-full">
                        <span className="detail-label">Dirección de Entrega</span>
                        <span className="detail-value flex-align">
                          <MapPin size={14} /> {pedido.direccion}
                        </span>
                      </div>

                      <div className="detail-info-item detail-span-full">
                        <span className="detail-label">
                          Método de Pago Seleccionado
                        </span>
                        <span className="detail-value flex-align">
                          <Wallet size={14} /> {renderDetallePago(pedido)}
                        </span>
                      </div>

                      <div className="detail-info-item">
                        <span className="detail-label">Costo de Envío</span>
                        <span className="detail-value flex-align">
                          <Truck size={14} />{" "}
                          {formatPrice(pedido.costoEnvio)} $
                        </span>
                      </div>

                      {Array.isArray(pedido.items) && pedido.items.length > 0 && (
                        <div className="detail-info-item detail-span-full">
                          <span className="detail-label">Ítems del Pedido</span>
                          <div className="panel-items-list">
                            {pedido.items.map((item, i) => {
                              const nombre =
                                item.almuerzo_nombre ||
                                item.nombre ||
                                item.titulo ||
                                `Ítem ${i + 1}`;
                              const ingredientes =
                                Array.isArray(item.ingredientes) &&
                                item.ingredientes.length > 0
                                  ? item.ingredientes.join(", ")
                                  : "";
                              const adicionales =
                                Array.isArray(item.adicionales) &&
                                item.adicionales.length > 0
                                  ? item.adicionales
                                      .map(
                                        (a) =>
                                          a.nombre ||
                                          a.adicional_nombre ||
                                          a
                                      )
                                      .join(", ")
                                  : "";
                              const partes = [nombre, ingredientes, adicionales].filter(Boolean);
                              return (
                                <span key={i} className="panel-item-chip">
                                  {partes.join(" - ")}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="detail-info-item">
                        <span className="detail-label">
                          Precio Total del Pedido
                        </span>
                        <span className="detail-value flex-align">
                          <Receipt size={14} />{" "}
                          <strong>
                            {formatPrice(pedido.total)} $
                          </strong>
                        </span>
                      </div>
                    </div>

                    {pedido.platillos?.length > 0 && (
                      <div className="detail-platillos-box">
                        <span className="detail-label">Platos incluidos:</span>
                        <div className="platillos-tags">
                          {pedido.platillos.map((item, idx) => (
                            <span key={idx} className="platillo-tag">
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal: Selector de estado por tarjetas */}
      {isModalOpen && pedidoParaModal && (
        <div
          className="estado-modal-overlay"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="estado-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="estado-modal-header">
              <h3 className="estado-modal-title">
                Cambiar estado del pedido
              </h3>
              <p className="estado-modal-id">Pedido #{pedidoParaModal.id}</p>
              <button
                type="button"
                className="estado-modal-close"
                onClick={() => setIsModalOpen(false)}
                aria-label="Cerrar"
              >
                <X size={20} />
              </button>
            </div>

            <div className="estado-modal-body">
              <p className="estado-modal-instruccion">
                Selecciona el nuevo estado para este pedido:
              </p>

              <div className="estado-grid">
                {Object.entries(ESTADO_LABELS).map(
                  ([estadoKey, estadoLabel]) => {
                    const EstadoIcon = ESTADO_ICONOS[estadoKey];
                    const descripcion = ESTADO_DESCRIPCIONES[estadoKey];
                    const esActual = pedidoParaModal.estado === estadoKey;
                    const permitido = esTransicionValida(pedidoParaModal.estado, estadoKey);

                    return (
                      <button
                        key={estadoKey}
                        type="button"
                        className={`estado-tarjeta status-${estadoKey} ${
                          esActual
                            ? `estado-tarjeta--activa-${estadoKey}`
                            : ""
                        }`}
                        onClick={() =>
                          handleStatusChange(pedidoParaModal.id, estadoKey)
                        }
                        aria-label={estadoLabel}
                        aria-pressed={esActual}
                      >
                        <div className="estado-tarjeta-icono">
                          <EstadoIcon size={24} />
                        </div>
                        <div className="estado-tarjeta-contenido">
                          <span className="estado-tarjeta-nombre">
                            {estadoLabel}
                          </span>
                          <span className="estado-tarjeta-descripcion">
                            {descripcion}
                          </span>
                        </div>
                        {esActual && (
                          <span className="estado-tarjeta-indicador">
                            Actual
                          </span>
                        )}
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
