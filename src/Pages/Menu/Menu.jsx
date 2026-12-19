import React, { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { Plus, CheckCircle2 } from "lucide-react";
import TarjetasMenu from "../../Components/Tarjetas/TarjetasMenu";
import LunchBuilder from "../../Components/LunchBuilder/LunchBuilder";
import { useMenuState } from "../../Hooks/useMenuState.js";
import { useCarState } from "../../Hooks/useCarState";
import { formatPrice } from "../../Utils/formatPrice.js";
import "./Menu.css";

export default function Menu() {
  const {
    datosPrincipio = [],
    datosProteina = [],
    datosAcompanamiento = [],
    datosAdicionales = [],
    cargando = false,
    openPrincipio = false,
    setOpenPrincipio = () => {},
    openProteina = false,
    setOpenProteina = () => {},
    openAcompanamiento = false,
    setOpenAcompanamiento = () => {},
    modalAbierto = false,
    itemSeleccionado = null,
    handleAbrirModal = () => {},
    handleCerrarModal = () => {},
    refrescarMenu = async () => {},
  } = useMenuState() || {};

  const { setCarritoItems } = useCarState();

  const handleAgregarAlCarrito = (almuerzos) => {
    const items = (almuerzos || []).map((alm, idx) => ({
      id: `alm-${Date.now()}-${idx}`,
      almuerzo_id: alm.almuerzo_id ?? null,
      nombre: alm.nombre || "Almuerzo",
      precio: alm.precio || 0,
      qty: 1,
      principio: alm.principio || "",
      proteina: alm.proteina || "",
      acompanamiento: alm.acompanamiento || "",
      principio_codigo: alm.principio_codigo || "",
      proteina_codigo: alm.proteina_codigo || "",
      acompanamiento_codigo: alm.acompanamiento_codigo || "",
      bebida: alm.bebida || "",
      adicional: alm.adicional || "Sin adicional",
      precioAdicional: alm.precioAdicional || 0,
      ingredientes: [
        String(alm.principio_codigo ?? ""),
        String(alm.proteina_codigo ?? ""),
        String(alm.acompanamiento_codigo ?? ""),
      ].filter((id) => id && id.length <= 10),
      adicionales:
        alm.adicional && alm.adicional !== "Sin adicional" && alm.adicional_id != null
          ? [{ adicional_id: Number(alm.adicional_id), cantidad: 1 }]
          : [],
    }));
    setCarritoItems((prev) => {
      const estabaVacio = prev.length === 0;
      if (estabaVacio) {
        try {
          localStorage.removeItem("pedidoBorradorId");
        } catch {}
      }
      return [...prev, ...items];
    });
  };

  const [mensajeToast, setMensajeToast] = useState("");
  const toastTimerRef = useRef(null);

  const mostrarToast = (mensaje, duracion = 2800) => {
    setMensajeToast(mensaje);

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    toastTimerRef.current = setTimeout(() => {
      setMensajeToast("");
    }, duracion);
  };

  const handleAgregarAdicional = (item) => {
    mostrarToast(`Adicional agregado al carrito (${item.nombre})`);
  };

  const handleAlmuerzosAgregados = (cantidad) => {
    mostrarToast(`${cantidad} producto(s) agregado(s) al carrito.`);
  };

  const handleAbrirModalConRefresco = async (item) => {
    await refrescarMenu();
    handleAbrirModal(item);
  };

  const principiosSeguro = Array.isArray(datosPrincipio) ? datosPrincipio : [];
  const proteinasSeguro = Array.isArray(datosProteina) ? datosProteina : [];
  const acompanamientosSeguro = Array.isArray(datosAcompanamiento) ? datosAcompanamiento : [];
  const adicionalesSeguro = Array.isArray(datosAdicionales) ? datosAdicionales : [];

  if (cargando) {
    return (
      <div className="menu-page-container">
        <div className="global-header">
          <div>
            <span className="g-subtitle">Nuestra Carta</span>
            <h1 className="g-title">Menú de Almuerzos y Platos</h1>
            <p className="g-description">Control en tiempo real para la selección de platos y personalización.</p>
          </div>
          <div className="g-badge">
            <span>Jcasas POS</span>
          </div>
        </div>
        <div className="menu-main-content" style={{ minHeight: 400, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <p style={{ color: "var(--color-text, #2d2d2d)" }}>Cargando menú...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="menu-page-container">
      {/* Cabecera unificada */}
      <div className="global-header">
        <div>
          <span className="g-subtitle">Nuestra Carta</span>
          <h1 className="g-title">Menú de Almuerzos y Platos</h1>
          <p className="g-description">Control en tiempo real para la selección de platos y personalización.</p>
        </div>
        <div className="g-badge">
          <span>Jcasas POS</span>
        </div>
      </div>

      <div className="menu-main-content">
        {/* Banner Destacado del Almuerzo */}
        <section id="almuerzo" className="hero-dish-card">
          <div className="hero-overlay">
            <div className="hero-info">
              <span className="hero-badge">Plato Principal</span>
              <h2>Almuerzo Corriente / Ejecutivo</h2>
              <p>Incluye: 1 Principio + 1 Proteína + Acompañamiento + Bebida</p>
              <span className="hero-price">13.000$</span>
            </div>
            <button
              type="button"
              className="btn-primary-action"
              onClick={() => handleAbrirModalConRefresco({ id: 1, nombre: "Almuerzo Corriente / Ejecutivo", precio: 13000 })}
            >
              Armar mi Almuerzo
            </button>
          </div>
        </section>

        {/* COMPONENTES EN VISTA PRINCIPAL */}
        <section className="horizontal-section-group-3">
          <div className="lunch-section-title-wrapper">
            <h3>Componentes de tu almuerzo</h3>
          </div>

          <div className="third-column">
            <div className="category-header"><span className="step-number">1</span><h3>Opciones de Principio</h3></div>
            <button type="button" className={`category-toggle-btn ${openPrincipio ? "is-open" : ""}`} onClick={() => setOpenPrincipio(!openPrincipio)}>
              <span>Opciones de Principio</span><span className="toggle-arrow">▼</span>
            </button>
            <div className={`cards-grid-vertical ${openPrincipio ? "is-expanded" : ""}`}>
              {principiosSeguro.map((item) => (
                <TarjetasMenu key={item.id} imagen={item.imagen} titulo={item.titulo} descripcion={item.descripcion} />
              ))}
              {principiosSeguro.length === 0 && <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>Sin principios disponibles.</p>}
            </div>
          </div>

          <div className="third-column">
            <div className="category-header"><span className="step-number">2</span><h3>Opciones de Proteína</h3></div>
            <button type="button" className={`category-toggle-btn ${openProteina ? "is-open" : ""}`} onClick={() => setOpenProteina(!openProteina)}>
              <span>Opciones de Proteína</span><span className="toggle-arrow">▼</span>
            </button>
            <div className={`cards-grid-vertical ${openProteina ? "is-expanded" : ""}`}>
              {proteinasSeguro.map((item) => (
                <TarjetasMenu key={item.id} imagen={item.imagen} titulo={item.titulo} descripcion={item.descripcion} />
              ))}
              {proteinasSeguro.length === 0 && <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>Sin proteínas disponibles.</p>}
            </div>
          </div>

          <div className="third-column">
            <div className="category-header"><span className="step-number">3</span><h3>Acompañamientos</h3></div>
            <button type="button" className={`category-toggle-btn ${openAcompanamiento ? "is-open" : ""}`} onClick={() => setOpenAcompanamiento(!openAcompanamiento)}>
              <span>Acompañamientos</span><span className="toggle-arrow">▼</span>
            </button>
            <div className={`cards-grid-vertical ${openAcompanamiento ? "is-expanded" : ""}`}>
              {acompanamientosSeguro.map((item) => (
                <TarjetasMenu key={item.id} imagen={item.imagen} titulo={item.titulo} descripcion={item.descripcion} />
              ))}
              {acompanamientosSeguro.length === 0 && <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>Sin acompañamientos disponibles.</p>}
            </div>
          </div>
        </section>

        {/* ADICIONALES */}
        <section id="adicionales" className="extra-section">
          <h2 className="section-title">Adicionales: Sopas y Bebidas</h2>
          <div className="cards-grid-3">
            {adicionalesSeguro.map((item) => (
              <div key={item.id} className="extra-card">
                <div className="extra-img">{item.imagen}</div>
                <div className="extra-body">
                  <h4>{item.nombre}</h4>
                  <p>{item.descripcion}</p>
                  <div className="extra-footer">
                    <span className="price">${formatPrice(item.precio)}</span>
                    <button
                      type="button"
                      className="btn-add"
                      onClick={() => handleAgregarAdicional({ nombre: item.nombre, precio: item.precio })}
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {adicionalesSeguro.length === 0 && (
              <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>Sin adicionales disponibles.</p>
            )}
          </div>
        </section>
      </div>

      {/* PORTAL EN document.body PARA QUE SIEMPRE APAREZCA EN LA POSICIÓN ACTUAL DE PANTALLA */}
      {mensajeToast &&
        createPortal(
          <div className="menu-toast-viewport" role="status" aria-live="polite">
            <div className="menu-toast-pill">
              <CheckCircle2 size={20} className="menu-toast-icon" />
              <span>{mensajeToast}</span>
            </div>
          </div>,
          document.body
        )}

      <LunchBuilder
        isOpen={modalAbierto}
        onClose={handleCerrarModal}
        itemSeleccionado={itemSeleccionado}
        datosPrincipio={principiosSeguro}
        datosProteina={proteinasSeguro}
        datosAcompanamiento={acompanamientosSeguro}
        datosAdicionalesModal={[
          { id: 0, titulo: "Sin adicional", descripcion: "Continuar sin adicional.", precio: 0, precioTexto: "$0" },
          ...adicionalesSeguro.map((item) => ({
            id: item.id,
            titulo: item.nombre,
            descripcion: item.descripcion,
            precio: item.precio,
            precioTexto: `+${formatPrice(item.precio)}$`,
          })),
        ]}
        onAgregarAlCarrito={handleAgregarAlCarrito}
        onAgregarExito={handleAlmuerzosAgregados}
      />
    </div>
  );
}