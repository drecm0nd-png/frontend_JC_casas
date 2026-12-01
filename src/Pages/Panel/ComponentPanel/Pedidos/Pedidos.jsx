import React, { useState } from "react";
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
  List
} from "lucide-react";
import "../../../Car/components/OrdersMonitorColumn/OrdersMonitorColumn.css";
import "./Pedidos.css";

const ESTADO_LABELS = {
  confirmado: "Confirmado",
  pendiente: "Pendiente",
  enviado: "Enviado",
  entregado: "Entregado",
  cancelado: "Cancelado"
};

export default function HistorialPedidos() {
  const [activeFilter, setActiveFilter] = useState("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState("JC-8492");

  const [pedidos, setPedidos] = useState([
    {
      id: "JC-8492",
      titulo: "Almuerzo Corriente / Ejecutivo",
      tiempo: "10 - 15 min",
      cliente: "Carlos Pérez",
      telefono: "310 123 4567",
      direccion: "Calle 30 Sur # 12-45, Soacha, Prado Vegas",
      metodoPago: "efectivo",
      tipoEfectivo: "billete", // "billete" | "monto"
      billeteSeleccionado: 50000,
      montoEscrito: null,
      costoEnvio: 4000,
      total: 30500,
      estado: "enviado",
      platillos: ["Almuerzo Corriente", "Sopa de Ajiaco (Adicional)"]
    },
    {
      id: "JC-8495",
      titulo: "Bandeja Paisa Especial + Jugo",
      tiempo: "25 min",
      cliente: "María Rodríguez",
      telefono: "320 987 6543",
      direccion: "Prado Vegas Cra 4 #12, Soacha",
      metodoPago: "efectivo",
      tipoEfectivo: "monto",
      billeteSeleccionado: null,
      montoEscrito: 40000,
      costoEnvio: 4000,
      total: 35000,
      estado: "confirmado",
      platillos: ["Bandeja Paisa Especial", "Jugo Natural en Leche"]
    },
    {
      id: "PED-002",
      titulo: "Carne Molida + Jugos Naturales + Sopa del día",
      tiempo: "20 - 30 min",
      cliente: "Laura Gómez",
      telefono: "311 456 7890",
      direccion: "Triunfo 1 - Soacha",
      metodoPago: "nequi",
      tipoEfectivo: null,
      billeteSeleccionado: null,
      montoEscrito: null,
      costoEnvio: 4000,
      total: 29000,
      estado: "pendiente",
      platillos: ["Carne Molida", "Jugos Naturales", "Sopa del día"]
    },
    {
      id: "PED-001",
      titulo: "Pollo Asado + Sopa del día + Ensalada",
      tiempo: "Entregado",
      cliente: "Andrés Martínez",
      telefono: "314 222 3344",
      direccion: "Ciudad Verde Conjunto Tulipán",
      metodoPago: "daviplata",
      tipoEfectivo: null,
      billeteSeleccionado: null,
      montoEscrito: null,
      costoEnvio: 4000,
      total: 14500,
      estado: "entregado",
      platillos: ["Sopa del día", "Pollo Asado", "Ensalada"]
    },
    {
      id: "PED-003",
      titulo: "Sopa del día + Carne Molida + Ensalada",
      tiempo: "Cancelado",
      cliente: "Alejandro Torres",
      telefono: "315 987 6543",
      direccion: "Hogares Soacha Torre 5",
      metodoPago: "efectivo",
      tipoEfectivo: "billete",
      billeteSeleccionado: 20000,
      montoEscrito: null,
      costoEnvio: 4000,
      total: 14500,
      estado: "cancelado",
      platillos: ["Sopa del día", "Carne Molida", "Ensalada"]
    }
  ]);

  const handleStatusChange = (id, newStatus) => {
    setPedidos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, estado: newStatus } : p))
    );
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
      return `Efectivo — Billete de ${pedido.billeteSeleccionado.toLocaleString("es-CO")} $`;
    }
    if (pedido.tipoEfectivo === "monto" && pedido.montoEscrito) {
      return `Efectivo — Monto ingresado: ${pedido.montoEscrito.toLocaleString("es-CO")} $`;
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
      p.id.toLowerCase().includes(term) ||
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

      {/* Tarjetas KPI */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon-box amber">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="kpi-label">ENTREGADOS</p>
            <h3 className="kpi-value">
              {pedidos.filter((p) => p.estado === "entregado").length}
            </h3>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-box blue">
            <Clock size={24} />
          </div>
          <div>
            <p className="kpi-label">EN CURSO (PEND. / CONF. / ENV.)</p>
            <h3 className="kpi-value">
              {
                pedidos.filter((p) =>
                  ["pendiente", "confirmado", "enviado"].includes(p.estado)
                ).length
              }
            </h3>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-box red">
            <XCircle size={24} />
          </div>
          <div>
            <p className="kpi-label">CANCELADOS</p>
            <h3 className="kpi-value">
              {pedidos.filter((p) => p.estado === "cancelado").length}
            </h3>
          </div>
        </div>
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
              className={`pill-button filter-pill--confirmado ${activeFilter === "confirmado" ? "active" : ""}`}
              onClick={() => setActiveFilter("confirmado")}
              aria-label="Confirmados"
            >
              <CheckCircle2 size={16} className="filter-pill-icon" />
              <span className="filter-pill-text">Confirmados</span>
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
          {filteredPedidos.map((pedido) => {
            const isExpanded = expandedId === pedido.id;
            const isEnCurso = ["pendiente", "confirmado", "enviado"].includes(
              pedido.estado
            );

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
                    <div className="panel-status-chips">
                      {["confirmado", "pendiente", "enviado", "entregado", "cancelado"].map(
                        (estado) => {
                          const isActive = pedido.estado === estado;
                          const label = ESTADO_LABELS[estado];
                          return (
                            <button
                              key={estado}
                              type="button"
                              className={`panel-status-chip ${
                                isActive ? "panel-status-chip--active" : ""
                              } status-${estado}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusChange(pedido.id, estado);
                              }}
                              aria-label={label}
                              aria-pressed={isActive}
                            >
                              {label}
                            </button>
                          );
                        }
                      )}
                    </div>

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
                    {pedido.total.toLocaleString("es-CO")} $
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
                          {pedido.costoEnvio.toLocaleString("es-CO")} $
                        </span>
                      </div>

                      <div className="detail-info-item">
                        <span className="detail-label">
                          Precio Total del Pedido
                        </span>
                        <span className="detail-value flex-align">
                          <Receipt size={14} />{" "}
                          <strong>
                            {pedido.total.toLocaleString("es-CO")} $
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
    </div>
  );
}