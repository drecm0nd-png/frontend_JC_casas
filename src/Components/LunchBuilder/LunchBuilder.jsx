import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import {
  X,
  ArrowLeft,
  Check,
  Plus,
  Trash2,
  Copy,
  Sparkles,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import "./LunchBuilder.css";

const DatosPrincipioDefault = [
  { id: 1, titulo: "Frijoles Guisados", descripcion: "Guisados estilo Tradicional." },
  { id: 2, titulo: "Lentejas Caseras", descripcion: "Con ahogado de la casa." },
];

const DatosProteinaDefault = [
  { id: 1, titulo: "Carne Asada", descripcion: "Corte magro a la plancha." },
  { id: 2, titulo: "Pechuga a la plancha", descripcion: "Fileteada con sazon casera." },
];

const DatosAcompanamientoDefault = [
  { id: 1, titulo: "Arroz Blanco", descripcion: "Porcion tradicional de la casa." },
  { id: 2, titulo: "Tajada o Ensalada", descripcion: "Maduro frito o ensalda fresca." },
];

const DatosAdicionalesModalDefault = [
  { id: 0, titulo: "Sin adicional", descripcion: "Continuar sin adicional.", precio: 0, precioTexto: "$0" },
  { id: 1, titulo: "Sopa de Ajiaco Santafereño", descripcion: "Con pollo, mazorca y crema.", precio: 8000, precioTexto: "+8.000$" },
  { id: 2, titulo: "Sopa de Sancocho", descripcion: "Sopa especial con plátano y yuca.", precio: 7500, precioTexto: "+7.500$" },
  { id: 3, titulo: "Ensalada Especial", descripcion: "Aguacate, maíz dulce y queso.", precio: 6500, precioTexto: "+6.500$" },
];

const DatosBebidas = [
  { id: 1, titulo: "Jugos Naturales", descripcion: "Maracuyá, Mora, Mango o Lulo.", precioTexto: "Incluida" },
  { id: 2, titulo: "Limonada Cerezada", descripcion: "Refrescante limonada con hielo.", precioTexto: "Incluida" },
  { id: 3, titulo: "Gaseosas y Refrescos", descripcion: "Coca-Cola, Sprite, Colombiana.", precioTexto: "Incluida" },
];

export default function LunchBuilder({
  isOpen,
  onClose,
  itemSeleccionado,
  datosPrincipio = DatosPrincipioDefault,
  datosProteina = DatosProteinaDefault,
  datosAcompanamiento = DatosAcompanamientoDefault,
  datosAdicionalesModal = DatosAdicionalesModalDefault,
  onAgregarAlCarrito,
}) {
  const navigate = useNavigate();

  const [pasoActual, setPasoActual] = useState(1);
  const [principio, setPrincipio] = useState("");
  const [proteina, setProteina] = useState("");
  const [acompanamiento, setAcompanamiento] = useState("");
  const [adicional, setAdicional] = useState("Sin adicional");
  const [bebida, setBebida] = useState("Jugos Naturales");
  const [observaciones, setObservaciones] = useState("");

  const [almuerzosAcumulados, setAlmuerzosAcumulados] = useState([]);
  const [indiceActivo, setIndiceActivo] = useState(null);
  const [itemAEliminarKey, setItemAEliminarKey] = useState(null);
  const [mostrarOpcionesAnadir, setMostrarOpcionesAnadir] = useState(false);
  const [descripcionesVisibles, setDescripcionesVisibles] = useState({});
  const [errorValidacion, setErrorValidacion] = useState("");
  const [isShaking, setIsShaking] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setErrorValidacion("");
      setMostrarOpcionesAnadir(false);
      setItemAEliminarKey(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const triggerShakeError = (mensaje) => {
    setErrorValidacion(mensaje);
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 500);
  };

  const construirAlmuerzo = () => {
    const extraObj = (datosAdicionalesModal || []).find((a) => a.titulo === adicional);
    const precioAdicional = extraObj ? extraObj.precio : 0;
    const precioBase = itemSeleccionado?.precio || 22500;

    return {
      nombre: itemSeleccionado?.nombre || "Almuerzo Corriente",
      principio: principio || "No seleccionado",
      proteina: proteina || "No seleccionado",
      acompanamiento: acompanamiento || "No seleccionado",
      adicional,
      precioAdicional,
      bebida,
      observaciones,
      precioBase,
      precio: precioBase + precioAdicional,
    };
  };

  const sincronizarAlmuerzoActual = () => {
    const nuevoAlmuerzo = construirAlmuerzo();

    setAlmuerzosAcumulados((prev) => {
      const copia = [...prev];
      if (indiceActivo !== null && indiceActivo >= 0 && indiceActivo < copia.length) {
        copia[indiceActivo] = nuevoAlmuerzo;
        return copia;
      }
      const nextIndex = copia.length;
      setIndiceActivo(nextIndex);
      return [...copia, nuevoAlmuerzo];
    });
  };

  const handleSiguientePaso = () => {
    if (pasoActual === 1 && !principio) {
      triggerShakeError("¡Debes seleccionar un principio para continuar!");
      return;
    }
    if (pasoActual === 2 && !proteina) {
      triggerShakeError("¡Debes seleccionar una proteína para continuar!");
      return;
    }
    if (pasoActual === 3 && !acompanamiento) {
      triggerShakeError("¡Debes seleccionar un acompañamiento para continuar!");
      return;
    }

    setErrorValidacion("");
    if (pasoActual === 5) {
      sincronizarAlmuerzoActual();
      setPasoActual(6);
    } else if (pasoActual < 6) {
      setPasoActual((prev) => prev + 1);
    }
  };

  const handleAtras = () => {
    setErrorValidacion("");
    setMostrarOpcionesAnadir(false);
    setItemAEliminarKey(null);
    if (pasoActual === 6 && indiceActivo !== null) {
      sincronizarAlmuerzoActual();
    }
    setPasoActual((prev) => Math.max(1, prev - 1));
  };

  const handleAgregarMismoAlmuerzo = () => {
    if (almuerzosAcumulados.length === 0) return;
    const ultimo = almuerzosAcumulados[almuerzosAcumulados.length - 1];
    const nuevaLista = [...almuerzosAcumulados, { ...ultimo }];
    setAlmuerzosAcumulados(nuevaLista);
    setIndiceActivo(nuevaLista.length - 1);
    setMostrarOpcionesAnadir(false);
  };

  const handleAgregarAlmuerzoDiferente = () => {
    setPrincipio("");
    setProteina("");
    setAcompanamiento("");
    setAdicional("Sin adicional");
    setBebida("Jugos Naturales");
    setObservaciones("");
    setIndiceActivo(null);
    setItemAEliminarKey(null);
    setMostrarOpcionesAnadir(false);
    setErrorValidacion("");
    setPasoActual(1);
  };

  const handleEditarAlmuerzo = (index) => {
    const target = almuerzosAcumulados[index];
    if (!target) return;
    setPrincipio(target.principio === "No seleccionado" ? "" : target.principio);
    setProteina(target.proteina === "No seleccionado" ? "" : target.proteina);
    setAcompanamiento(
      target.acompanamiento === "No seleccionado" ? "" : target.acompanamiento
    );
    setAdicional(target.adicional || "Sin adicional");
    setBebida(target.bebida || "Jugos Naturales");
    setObservaciones(target.observaciones || "");
    setIndiceActivo(index);
    setItemAEliminarKey(null);
    setMostrarOpcionesAnadir(false);
    setErrorValidacion("");
    setPasoActual(1);
  };

  const handleConfirmarEliminarAlmuerzo = (index) => {
    const filtrados = almuerzosAcumulados.filter((_, i) => i !== index);
    setAlmuerzosAcumulados(filtrados);
    setItemAEliminarKey(null);

    if (indiceActivo === index) {
      setIndiceActivo(null);
    } else if (indiceActivo !== null && indiceActivo > index) {
      setIndiceActivo(indiceActivo - 1);
    }

    if (filtrados.length === 0) {
      handleAgregarAlmuerzoDiferente();
    }
  };

  const handleConfirmarEliminarAdicional = (index) => {
    setAlmuerzosAcumulados((prev) =>
      prev.map((alm, i) => {
        if (i !== index) return alm;
        return {
          ...alm,
          adicional: "Sin adicional",
          precioAdicional: 0,
          precio: alm.precioBase,
        };
      })
    );
    if (indiceActivo === index) {
      setAdicional("Sin adicional");
    }
    setItemAEliminarKey(null);
  };

  const toggleDescripcion = (e, id) => {
    e.stopPropagation();
    setDescripcionesVisibles((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const totalPedido = almuerzosAcumulados.reduce((acc, item) => acc + (item.precio || 0), 0);

  const handleConfirmarPedido = () => {
    if (onAgregarAlCarrito) {
      onAgregarAlCarrito(almuerzosAcumulados);
      alert(`${almuerzosAcumulados.length} producto(s) agregado(s) al carrito.`);
    }
    onClose();
    navigate("/car");
  };

  const obtenerTituloPaso = () => {
    const numeroAlmuerzoActual =
      indiceActivo !== null ? indiceActivo + 1 : almuerzosAcumulados.length + 1;
    const prefijoAlmuerzo = `Almuerzo ${numeroAlmuerzoActual}`;

    switch (pasoActual) {
      case 1:
        return `${prefijoAlmuerzo} - Paso 1 de 6: Selecciona tu Principio`;
      case 2:
        return `${prefijoAlmuerzo} - Paso 2 de 6: Selecciona tu Proteína`;
      case 3:
        return `${prefijoAlmuerzo} - Paso 3 de 6: Selecciona tu Acompañamiento`;
      case 4:
        return `${prefijoAlmuerzo} - Paso 4 de 6: Escoge tu Adicional (Opcional)`;
      case 5:
        return `${prefijoAlmuerzo} - Paso 5 de 6: Elige tu Bebida Incluida`;
      case 6:
        return `Paso 6 de 6: Resumen de Tus Almuerzos`;
      default:
        return "";
    }
  };

  const renderGridOpciones = (datos, valorActual, setValor, mostrarPrecio = false) => (
    <div className="modal-cards-grid-kfc">
      {datos.map((item) => {
        const isSelected = valorActual === item.titulo;
        const showDesc = descripcionesVisibles[item.id];
        return (
          <div
            key={item.id}
            className={`modal-ingredient-card-kfc ${isSelected ? "selected" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              setValor(item.titulo);
              setErrorValidacion("");
            }}
          >
            <div className="kfc-card-header-actions">
              <button
                type="button"
                className="btn-toggle-desc-kfc"
                onClick={(e) => toggleDescripcion(e, item.id)}
                title="Ver descripción"
              >
                {showDesc ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {isSelected && (
                <span className="card-check-badge-kfc">
                  <Check size={14} />
                </span>
              )}
            </div>
            <div className="card-image-placeholder-kfc">
              <span>[ IMG ]</span>
            </div>
            <h4 className="card-title-kfc">{item.titulo}</h4>
            {mostrarPrecio && item.precioTexto && (
              <span className="card-price-kfc">{item.precioTexto}</span>
            )}
            {showDesc && <p className="card-desc-kfc">{item.descripcion}</p>}
          </div>
        );
      })}
    </div>
  );

  return createPortal(
    <div className="lunch-modal-overlay" onClick={onClose}>
      <div
        className={`lunch-modal-content ${isShaking ? "shake-animation" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="lunch-modal-header">
          <div>
            <span className="modal-current-step-indicator">{obtenerTituloPaso()}</span>
            <h3 className="modal-main-title">
              {itemSeleccionado?.nombre || "Almuerzo Corriente / Ejecutivo"}
            </h3>
          </div>
          <button
            type="button"
            className="lunch-modal-close"
            onClick={onClose}
            title="Cerrar"
          >
            <X size={18} />
          </button>
        </div>

        {/* STEPPER */}
        <div className="stepper-wrapper">
          {[1, 2, 3, 4, 5, 6].map((num, idx) => (
            <React.Fragment key={num}>
              {idx > 0 && (
                <div className={`step-line ${pasoActual >= num ? "active" : ""}`} />
              )}
              <div
                className={`step-item ${
                  pasoActual === num
                    ? "active current"
                    : pasoActual > num
                    ? "active completed"
                    : ""
                }`}
              >
                {num}
              </div>
            </React.Fragment>
          ))}
        </div>

        {/* ERROR */}
        {errorValidacion && (
          <div className="validation-error-alert">
            <span>⚠️ {errorValidacion}</span>
          </div>
        )}

        {/* CONTENIDO */}
        <div className="step-body-scroll">
          {pasoActual === 1 && (
            <div className="step-content">
              <label className="step-label">Opciones de Principio</label>
              {renderGridOpciones(datosPrincipio, principio, setPrincipio)}
            </div>
          )}

          {pasoActual === 2 && (
            <div className="step-content">
              <label className="step-label">Opciones de Proteína</label>
              {renderGridOpciones(datosProteina, proteina, setProteina)}
            </div>
          )}

          {pasoActual === 3 && (
            <div className="step-content">
              <label className="step-label">Opciones de Acompañamiento</label>
              {renderGridOpciones(datosAcompanamiento, acompanamiento, setAcompanamiento)}
            </div>
          )}

          {pasoActual === 4 && (
            <div className="step-content">
              <label className="step-label">Adicionales (Sopas & Ensaladas)</label>
              {renderGridOpciones(datosAdicionalesModal || [], adicional, setAdicional, true)}
            </div>
          )}

          {pasoActual === 5 && (
            <div className="step-content">
              <label className="step-label">Bebida Incluida</label>
              {renderGridOpciones(DatosBebidas, bebida, setBebida, true)}
            </div>
          )}

          {/* PASO 6 - RESUMEN TIPO TARJETA */}
          {pasoActual === 6 && (
            <div className="lb-summary-card">
              <div className="lb-summary-header">
                <h2 className="lb-summary-title">Productos en Pedido</h2>
                <button
                  type="button"
                  className="lb-btn-add-top"
                  onClick={() => setMostrarOpcionesAnadir((prev) => !prev)}
                >
                  <Plus size={16} /> Añadir Almuerzo
                </button>
              </div>

              {mostrarOpcionesAnadir && (
                <div className="add-lunch-choice-card">
                  <p className="choice-card-title">
                    ¿Qué tipo de almuerzo deseas agregar?
                  </p>
                  <div className="choice-card-buttons">
                    <button
                      type="button"
                      className="btn-choice-same"
                      onClick={handleAgregarMismoAlmuerzo}
                    >
                      <Copy size={16} /> Agregar otro almuerzo igual
                    </button>
                    <button
                      type="button"
                      className="btn-choice-new"
                      onClick={handleAgregarAlmuerzoDiferente}
                    >
                      <Sparkles size={16} /> Agregar almuerzo diferente
                    </button>
                  </div>
                </div>
              )}

              <ul className="lb-items-list">
                {almuerzosAcumulados.map((alm, idx) => {
                  const lunchKey = `lunch-${idx}`;
                  const extraKey = `extra-${idx}`;
                  const tieneAdicional =
                    alm.adicional && alm.adicional !== "Sin adicional";

                  return (
                    <React.Fragment key={idx}>
                      {/* FILA 1: ALMUERZO BASE */}
                      <li className="lb-item-row">
                        {itemAEliminarKey !== lunchKey ? (
                          <div className="lb-item-content">
                            <div className="lb-item-left">
                              <span className="lb-item-qty">1x</span>
                              <div className="lb-item-main">
                                <span className="lb-item-name">{alm.nombre}</span>
                                <span className="lb-item-details-pill">
                                  {alm.principio} • {alm.proteina} • {alm.acompanamiento} •{" "}
                                  {alm.bebida}
                                </span>
                              </div>
                            </div>

                            <div className="lb-item-right">
                              <span className="lb-item-price">
                                {(alm.precioBase || 22500).toLocaleString("es-CO")} $
                              </span>

                              <button
                                type="button"
                                onClick={() => handleEditarAlmuerzo(idx)}
                                title="Personalizar componentes del almuerzo"
                                className="lb-btn-action-icon edit"
                              >
                                <SlidersHorizontal size={16} />
                              </button>

                              {almuerzosAcumulados.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => setItemAEliminarKey(lunchKey)}
                                  title="Eliminar almuerzo"
                                  className="lb-btn-action-icon delete"
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="lb-confirm-delete-box">
                            <span>¿Eliminar este almuerzo?</span>
                            <div className="lb-confirm-btns">
                              <button
                                type="button"
                                onClick={() => handleConfirmarEliminarAlmuerzo(idx)}
                                className="lb-btn-yes-delete"
                              >
                                Sí
                              </button>
                              <button
                                type="button"
                                onClick={() => setItemAEliminarKey(null)}
                                className="lb-btn-cancel-delete"
                              >
                                No
                              </button>
                            </div>
                          </div>
                        )}
                      </li>

                      {/* FILA 2: ADICIONAL SEPARADO */}
                      {tieneAdicional && (
                        <li className="lb-item-row">
                          {itemAEliminarKey !== extraKey ? (
                            <div className="lb-item-content">
                              <div className="lb-item-left">
                                <span className="lb-item-qty">1x</span>
                                <div className="lb-item-main">
                                  <span className="lb-item-name">
                                    {alm.adicional} (Adicional)
                                  </span>
                                </div>
                              </div>

                              <div className="lb-item-right">
                                <span className="lb-item-price">
                                  {(alm.precioAdicional || 0).toLocaleString("es-CO")} $
                                </span>

                                <button
                                  type="button"
                                  onClick={() => setItemAEliminarKey(extraKey)}
                                  title="Eliminar adicional"
                                  className="lb-btn-action-icon delete"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="lb-confirm-delete-box">
                              <span>¿Eliminar adicional?</span>
                              <div className="lb-confirm-btns">
                                <button
                                  type="button"
                                  onClick={() => handleConfirmarEliminarAdicional(idx)}
                                  className="lb-btn-yes-delete"
                                >
                                  Sí
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setItemAEliminarKey(null)}
                                  className="lb-btn-cancel-delete"
                                >
                                  No
                                </button>
                              </div>
                            </div>
                          )}
                        </li>
                      )}
                    </React.Fragment>
                  );
                })}
              </ul>

              <div className="comments-box">
                <label className="comments-label">Observaciones para la cocina</label>
                <textarea
                  placeholder="Ej: Sin hielo, carne bien asada..."
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  rows={2}
                  className="step-textarea"
                />
              </div>
            </div>
          )}
        </div>

        {/* BOTONES INFERIORES */}
        <div className="step-actions-stacked">
          <div className="top-row-buttons">
            {pasoActual > 1 ? (
              <button
                type="button"
                className="btn-action-large btn-cancel-large"
                onClick={handleAtras}
              >
                <ArrowLeft size={18} /> Atrás
              </button>
            ) : (
              <button
                type="button"
                className="btn-action-large btn-cancel-large"
                onClick={onClose}
              >
                Cancelar
              </button>
            )}

            {pasoActual < 6 && (
              <button
                type="button"
                className="btn-action-large btn-save-large"
                onClick={handleSiguientePaso}
              >
                Siguiente
              </button>
            )}
          </div>

          {pasoActual === 6 && (
            <button
              type="button"
              className="btn-action-full btn-finish-large"
              onClick={handleConfirmarPedido}
            >
              Agregar al Carrito ({totalPedido.toLocaleString("es-CO")} $)
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}