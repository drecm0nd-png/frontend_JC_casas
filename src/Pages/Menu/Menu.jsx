import React, { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { Plus, CheckCircle2 } from "lucide-react";
import BebidasSection from "../../Components/BebidasSection/BebidasSection";
import TarjetasMenu from "../../Components/Tarjetas/TarjetasMenu";
import LunchBuilder from "../../Components/LunchBuilder/LunchBuilder";
import { useMenuState } from "../../Hooks/useMenuState.js";
import { useCarState } from "../../Hooks/useCarState";
import "./Menu.css";

export default function Menu() {
  const {
    datosPrincipio,
    datosProteina,
    datosAcompanamiento,
    datosAdicionales,
    cargando,
    openPrincipio,
    setOpenPrincipio,
    openProteina,
    setOpenProteina,
    openAcompanamiento,
    setOpenAcompanamiento,
    modalAbierto,
    itemSeleccionado,
    handleAbrirModal,
    handleCerrarModal,
    refrescarMenu,
  } = useMenuState();

  const { setCarritoItems } = useCarState();

  const handleAgregarAlCarrito = (almuerzos) => {
    const items = (almuerzos || []).map((alm, idx) => ({
      id: `alm-${Date.now()}-${idx}`,
      nombre: alm.nombre || "Almuerzo",
      precio: alm.precio || 0,
      qty: 1,
      principio: alm.principio || "",
      proteina: alm.proteina || "",
      acompanamiento: alm.acompanamiento || "",
      bebida: alm.bebida || "",
      adicional: alm.adicional || "Sin adicional",
      precioAdicional: alm.precioAdicional || 0,
    }));
    setCarritoItems((prev) => [...prev, ...items]);
  };

  const [mensajeToast, setMensajeToast] = useState("");
  const toastTimerRef = useRef(null);

  const handleAgregarAdicional = (item) => {
    setMensajeToast(`Adicional agregado al carrito (${item.nombre})`);

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    toastTimerRef.current = setTimeout(() => {
      setMensajeToast("");
    }, 2200);
  };

  const handleAbrirModalConRefresco = async (item) => {
    await refrescarMenu();
    handleAbrirModal(item);
  };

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
              <span className="hero-price">22.500$</span>
            </div>
            <button
              type="button"
              className="btn-primary-action"
              onClick={() => handleAbrirModalConRefresco({ nombre: "Almuerzo Corriente / Ejecutivo", precio: 22500 })}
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
              {datosPrincipio.map((item) => (
                <TarjetasMenu key={item.id} imagen={item.imagen} titulo={item.titulo} descripcion={item.descripcion} />
              ))}
              {datosPrincipio.length === 0 && <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>Sin principios disponibles.</p>}
            </div>
          </div>

          <div className="third-column">
            <div className="category-header"><span className="step-number">2</span><h3>Opciones de Proteína</h3></div>
            <button type="button" className={`category-toggle-btn ${openProteina ? "is-open" : ""}`} onClick={() => setOpenProteina(!openProteina)}>
              <span>Opciones de Proteína</span><span className="toggle-arrow">▼</span>
            </button>
            <div className={`cards-grid-vertical ${openProteina ? "is-expanded" : ""}`}>
              {datosProteina.map((item) => (
                <TarjetasMenu key={item.id} imagen={item.imagen} titulo={item.titulo} descripcion={item.descripcion} />
              ))}
              {datosProteina.length === 0 && <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>Sin proteínas disponibles.</p>}
            </div>
          </div>

          <div className="third-column">
            <div className="category-header"><span className="step-number">3</span><h3>Acompañamientos</h3></div>
            <button type="button" className={`category-toggle-btn ${openAcompanamiento ? "is-open" : ""}`} onClick={() => setOpenAcompanamiento(!openAcompanamiento)}>
              <span>Acompañamientos</span><span className="toggle-arrow">▼</span>
            </button>
            <div className={`cards-grid-vertical ${openAcompanamiento ? "is-expanded" : ""}`}>
              {datosAcompanamiento.map((item) => (
                <TarjetasMenu key={item.id} imagen={item.imagen} titulo={item.titulo} descripcion={item.descripcion} />
              ))}
              {datosAcompanamiento.length === 0 && <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>Sin acompañamientos disponibles.</p>}
            </div>
          </div>
        </section>

        {/* ADICIONALES */}
        <section id="adicionales" className="extra-section">
          <h2 className="section-title">Adicionales: Sopas &amp; Ensaladas</h2>
          <div className="cards-grid-3">
            {datosAdicionales.map((item) => (
              <div key={item.id} className="extra-card">
                <div className="extra-img">{item.imagen}</div>
                <div className="extra-body">
                  <h4>{item.nombre}</h4>
                  <p>{item.descripcion}</p>
                  <div className="extra-footer">
                    <span className="price">${item.precio?.toLocaleString("es-CO")}</span>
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
            {datosAdicionales.length === 0 && (
              <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>Sin adicionales disponibles.</p>
            )}
          </div>
        </section>

        <BebidasSection id="bebidas" onSelectBebida={handleAgregarAdicional} />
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
        datosPrincipio={datosPrincipio}
        datosProteina={datosProteina}
        datosAcompanamiento={datosAcompanamiento}
        datosAdicionalesModal={[
          { id: 0, titulo: "Sin adicional", descripcion: "Continuar sin adicional.", precio: 0, precioTexto: "$0" },
          ...datosAdicionales.map((item) => ({
            id: item.id,
            titulo: item.nombre,
            descripcion: item.descripcion,
            precio: item.precio,
            precioTexto: `+${item.precio?.toLocaleString("es-CO")}$`,
          })),
        ]}
        onAgregarAlCarrito={handleAgregarAlCarrito}
      />
    </div>
  );
}
