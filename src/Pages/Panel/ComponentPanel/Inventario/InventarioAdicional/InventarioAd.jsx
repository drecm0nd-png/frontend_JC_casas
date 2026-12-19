import { useState, useEffect, useCallback } from "react";
import { FaGlassWater, FaBowlFood, FaPen, FaTrash, FaTriangleExclamation } from "react-icons/fa6";
import { MenuService, extraerLista } from "../../../../../Services/MenuService";
import { formatPrice } from "../../../../../Utils/formatPrice.js";
import "./InventarioAd.css";

export default function AdicionalesM() {
  const [adicionales, setAdicionales] = useState([]);
  const [filterCategory, setFilterCategory] = useState("Todos");
  const [expandedId, setExpandedId] = useState(null);

  // Estados para Modal de Edición
  const [editingItem, setEditingItem] = useState(null);
  const [tempNombre, setTempNombre] = useState("");
  const [tempDesc, setTempDesc] = useState("");
  const [tempPrecio, setTempPrecio] = useState(0);

  // Estados para Modal de Añadir Nuevo Adicional
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newNombre, setNewNombre] = useState("");
  const [newPrecio, setNewPrecio] = useState(5000);

  // Estados de carga/error del alta
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState(null);

  // Estados para Modal de Eliminación
  const [deletingId, setDeletingId] = useState(null);

  const cargarAdicionales = useCallback(async () => {
    try {
      const data = await MenuService.getAdicionales();
      const lista = extraerLista(data).map((ad) => ({
        id: ad.id,
        nombre: ad.nombre ?? "",
        descripcion: ad.descripcion ?? "",
        precio: Number(ad.precio ?? 0),
        cantidad: ad.cantidad ?? 0,
        disponible: ad.disponible ?? ad.disponibilidad ?? true,
        categoria: ad.categoria ?? "Sopas & Ensaladas",
      }));
      setAdicionales(lista);
    } catch (err) {
      setAddError(err.message || "Error al cargar los adicionales");
      console.error("Error cargando adicionales:", err);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      cargarAdicionales();
    }, 0);
    return () => clearTimeout(id);
  }, [cargarAdicionales]);

  const toggleDisponible = async (id, e) => {
    e.stopPropagation();
    setAdicionales((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, disponible: !item.disponible } : item,
      ),
    );

    try {
      const item = adicionales.find((i) => i.id === id);
      if (item) {
        await MenuService.editarAdicional(id, {
          nombre: item.nombre,
          descripcion: item.descripcion,
          precio: item.precio,
          disponible: !item.disponible,
        });
      }
    } catch (err) {
      console.error("Error actualizando disponibilidad:", err);
    }
  };

  const updateCantidad = async (id, delta, e) => {
    if (e) e.stopPropagation();
    setAdicionales((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const nuevaCant = Math.max(0, item.cantidad + delta);
          const disponible = nuevaCant > 0;
          return {
            ...item,
            cantidad: nuevaCant,
            disponible,
          };
        }
        return item;
      }),
    );

    try {
      const item = adicionales.find((i) => i.id === id);
      if (item) {
        const nuevaCant = Math.max(0, item.cantidad + delta);
        await MenuService.editarAdicional(id, {
          nombre: item.nombre,
          descripcion: item.descripcion,
          precio: item.precio,
          cantidad: nuevaCant,
          disponible: nuevaCant > 0,
        });
      }
    } catch (err) {
      console.error("Error ajustando stock:", err);
    }
  };

  const handleStockChange = async (id, value, e) => {
    e.stopPropagation();
    const nuevaCant = Math.max(0, Number(value) || 0);
    const disponible = nuevaCant > 0;
    setAdicionales((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, cantidad: nuevaCant, disponible }
          : item,
      ),
    );

    try {
      const item = adicionales.find((i) => i.id === id);
      if (item) {
        await MenuService.editarAdicional(id, {
          nombre: item.nombre,
          descripcion: item.descripcion,
          precio: item.precio,
          cantidad: nuevaCant,
          disponible: nuevaCant > 0,
        });
      }
    } catch (err) {
      console.error("Error guardando stock:", err);
    }
  };

  const handleStockKeyDown = (id, e) => {
    if (e.key === "Enter") {
      e.stopPropagation();
      e.target.blur();
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    setAddError(null);

    try {
      const idAdicional = `AD${Date.now().toString().slice(-3)}`;
      const creado = await MenuService.crearAdicional({
        id_adicional: idAdicional,
        nombre: newNombre.trim(),
        descripcion: newNombre.trim(),
        precio: Number(newPrecio),
      });

      const itemCreado = {
        id: creado.id || creado.id_adicional || Date.now(),
        codigo: creado.id_adicional || idAdicional,
        nombre: creado.nombre || newNombre,
        descripcion: creado.descripcion ?? newNombre.trim(),
        precio: Number(creado.precio ?? newPrecio),
        cantidad: 0,
        disponible: creado.disponible ?? true,
        categoria: "Sopas & Ensaladas",
      };

      setAdicionales((prev) => [itemCreado, ...prev]);
      setIsAddModalOpen(false);
      setNewNombre("");
      setNewPrecio(5000);
    } catch (err) {
      const detalle = err.validationErrors
        ? `${err.message}\n${JSON.stringify(err.validationErrors)}`
        : err.message;
      setAddError(detalle || "Error al crear el adicional");
      console.error("Error creando adicional:", err);
    } finally {
      setAddLoading(false);
    }
  };

  const handleEditClick = (item, e) => {
    e.stopPropagation();
    setEditingItem(item);
    setTempNombre(item.nombre);
    setTempDesc(item.descripcion);
    setTempPrecio(item.precio);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingItem) return;

    try {
      const respuesta = await MenuService.editarAdicional(editingItem.id, {
        nombre: tempNombre.trim(),
        descripcion: tempDesc.trim(),
        precio: Number(tempPrecio),
      });

      setAdicionales((prev) =>
        prev.map((item) =>
          item.id === editingItem.id
            ? {
                ...item,
                nombre: respuesta?.nombre ?? tempNombre,
                descripcion: respuesta?.descripcion ?? tempDesc,
                precio: Number(respuesta?.precio ?? tempPrecio),
              }
            : item,
        ),
      );
    } catch (err) {
      console.error("Error editando adicional:", err);
    } finally {
      setEditingItem(null);
    }
  };

  const handleDeleteClick = (id, e) => {
    e.stopPropagation();
    setDeletingId(id);
  };

  const confirmDelete = async () => {
    try {
      await MenuService.eliminarAdicional(deletingId);
      setAdicionales((prev) => prev.filter((item) => item.id !== deletingId));
      if (expandedId === deletingId) setExpandedId(null);
    } catch (err) {
      alert(`Error eliminando adicional: ${err.message}`);
      console.error("Error eliminando adicional:", err);
    } finally {
      setDeletingId(null);
    }
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const itemsFiltrados = adicionales.filter((item) => {
    if (filterCategory === "Todos") return true;
    return item.categoria === filterCategory;
  });

  return (
    <div className="adicionales-container">
      {/* Cabecera */}
      <div className="adicionales-header">
        <div>
          <h2 className="adicionales-title">
            Gestión de Adicionales y Bebidas
          </h2>
          <p className="adicionales-desc">
            Administra productos independientes como sopas, ensaladas y bebidas
            con sus respectivos precios y stock.
          </p>
        </div>
        <button
          className="btn-add-element"
          onClick={() => setIsAddModalOpen(true)}
        >
          <span>+</span> Añadir producto
        </button>
      </div>

      {addError && (
        <div className="adicionales-error" style={{ color: "#b91c1c", marginBottom: "0.75rem", fontSize: "0.85rem", paddingLeft: "1rem" }}>
          {addError}
        </div>
      )}

      {/* Toolbar y Filtros */}
      <div className="cards-section-wrapper">
        <div className="table-toolbar">
          <span className="toolbar-title">Catálogo de Adicionales</span>
          <div className="category-filters">
            {["Todos", "Sopas & Ensaladas", "Bebidas"].map((cat) => (
              <button
                key={cat}
                className={`filter-btn ${filterCategory === cat ? "active" : ""}`}
                onClick={() => setFilterCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Tarjetas Desplegables */}
        <div className="cards-accordion-list">
          {itemsFiltrados.length === 0 ? (
            <div className="adicionales-empty">
              <p>Sin adicionales registrados.</p>
            </div>
          ) : itemsFiltrados.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <div
                key={item.id}
                className={`accordion-card ${isExpanded ? "expanded" : ""}`}
                onClick={() => toggleExpand(item.id)}
              >
                <div className="card-summary-row">
                  <div className="element-detail">
                    <div className="element-avatar">
                      {item.categoria === "Bebidas" ? <FaGlassWater aria-hidden="true" /> : <FaBowlFood aria-hidden="true" />}
                    </div>
                    <div>
                      <strong className="element-name">{item.nombre}</strong>
                      <small className="element-desc">{item.descripcion}</small>
                    </div>
                  </div>

                  <div className="card-summary-badges">
                    <span className="price-tag-badge">
                      ${formatPrice(item.precio)}
                    </span>
                    <span
                      className={`badge-cat ${item.categoria === "Bebidas" ? "bebidas" : "sopas"}`}
                    >
                      {item.categoria}
                    </span>
                    <button
                      type="button"
                      className={`status-badge ${item.disponible && item.cantidad > 0 ? "available" : "unavailable"}`}
                      onClick={(e) => toggleDisponible(item.id, e)}
                    >
                      {item.disponible && item.cantidad > 0
                        ? "Disponible"
                        : "Agotado"}
                    </button>
                    <span className="expand-chevron">
                      {isExpanded ? "▲" : "▼"}
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div
                    className="card-dropdown-content"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="dropdown-divider"></div>

                    <div className="dropdown-controls-grid">
                      <div className="control-group">
                        <span className="control-label">Precio Unitario</span>
                        <span className="price-tag">
                          ${formatPrice(item.precio)}
                        </span>
                      </div>

                      <div className="control-group">
                        <span className="control-label">Inventario / Stock</span>
                        <div className="quantity-control">
                          <button
                            onClick={(e) => updateCantidad(item.id, -1, e)}
                          >
                            -
                          </button>
                          <input
                            type="text"
                            inputMode="numeric"
                            min="0"
                            value={item.cantidad}
                            onChange={(e) => {
                              if (!/^\d*$/.test(e.target.value)) return;
                              handleStockChange(item.id, e.target.value, e);
                            }}
                            onBlur={(e) => handleStockChange(item.id, e.target.value, e)}
                            onKeyDown={(e) => handleStockKeyDown(item.id, e)}
                          />
                          <button
                            onClick={(e) => updateCantidad(item.id, 1, e)}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="control-group actions-group">
                        <span className="control-label">Acciones</span>
                        <div className="action-buttons">
                          <button
                            className="btn-icon edit"
                            title="Editar"
                            onClick={(e) => handleEditClick(item, e)}
                          >
                            <FaPen aria-hidden="true" /> Editar
                          </button>
                          <button
                            className="btn-icon delete"
                            title="Eliminar"
                            onClick={(e) => handleDeleteClick(item.id, e)}
                          >
                            <FaTrash aria-hidden="true" /> Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ================= MODAL DE AÑADIR ================= */}
      {isAddModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAddModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Añadir Nuevo Adicional o Bebida</h3>
              <button
                className="modal-close-btn"
                onClick={() => setIsAddModalOpen(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="modal-form">
              {addError && (
                <div className="modal-error" style={{ color: "#b91c1c", marginBottom: "0.75rem", fontSize: "0.85rem" }}>
                  {addError}
                </div>
              )}
              <div className="form-group">
                <label>Nombre del producto:</label>
                <input
                  type="text"
                  placeholder="Ej. Salpicón de Frutas"
                  value={newNombre}
                  onChange={(e) => setNewNombre(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Precio ($):</label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={newPrecio}
                  onChange={(e) => setNewPrecio(e.target.value)}
                  required
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={addLoading}>
                  {addLoading ? "Guardando..." : "Crear Producto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL DE EDICIÓN ================= */}
      {editingItem && (
        <div className="modal-overlay" onClick={() => setEditingItem(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Editar Adicional / Bebida</h3>
              <button
                className="modal-close-btn"
                onClick={() => setEditingItem(null)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="modal-form">
              <div className="form-group">
                <label>Nombre del producto:</label>
                <input
                  type="text"
                  value={tempNombre}
                  onChange={(e) => setTempNombre(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Descripción:</label>
                <input
                  type="text"
                  value={tempDesc}
                  onChange={(e) => setTempDesc(e.target.value)}
                  required
                />
              </div>

              <div className="form-row-dual">
                <div className="form-group">
                  <label>Categoría:</label>
                  <select
                    value={editingItem.categoria ?? "Sopas & Ensaladas"}
                    disabled
                    className="modal-select"
                  >
                    <option value="Sopas & Ensaladas">Sopas & Ensaladas</option>
                    <option value="Bebidas">Bebidas</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Precio ($):</label>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={tempPrecio}
                    onChange={(e) => setTempPrecio(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditingItem(null)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL DE ELIMINACIÓN ================= */}
      {deletingId !== null && (
        <div className="modal-overlay" onClick={() => setDeletingId(null)}>
          <div
            className="modal-card confirm-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="confirm-icon"><FaTriangleExclamation aria-hidden="true" /></div>
            <h3>¿Estás seguro que deseas eliminar este producto?</h3>
            <p>
              Se borrará del menú de adicionales e inventario de forma
              permanente.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDeletingId(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={confirmDelete}
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
