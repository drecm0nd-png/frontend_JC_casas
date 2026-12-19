import { useState, useEffect, useCallback, useRef } from "react";
import { FaBowlFood, FaDrumstickBite, FaBowlRice, FaTriangleExclamation, FaPen, FaTrash, FaFolderOpen } from "react-icons/fa6";
import { MenuService, toBackendIngrediente, extraerLista, categoriaANombre } from "../../../../../Services/MenuService";
import "./InventarioM.css";

export default function InventarioM() {
  const [items, setItems] = useState([]);
  const [filterCategory, setFilterCategory] = useState("Todos");
  const [expandedId, setExpandedId] = useState(null);

  // Estados para el Modal de Edición
  const [editingItem, setEditingItem] = useState(null);
  const [tempNombre, setTempNombre] = useState("");
  const [tempCategoria, setTempCategoria] = useState("Principio");
  const [tempIcono, setTempIcono] = useState("Principio");

  // Estados para el Modal de Añadir Nuevo Elemento
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newNombre, setNewNombre] = useState("");
  const [newCategoria, setNewCategoria] = useState("Principio");
  const [newCantidad, setNewCantidad] = useState(10);

  // Estados de carga/error del alta
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState(null);

  // Estados para el Modal de Confirmación de Eliminación
  const [deletingId, setDeletingId] = useState(null);

  const cargarIngredientes = useCallback(async () => {
    try {
      const data = await MenuService.getIngredientes();
      const lista = extraerLista(data).map((ing) => {
        const cantidadRaw = ing.cantidad ?? ing.stock ?? 0;
        const cantidadNum = Number(cantidadRaw);
        const cantidad = Number.isNaN(cantidadNum) ? 0 : cantidadNum;
        const disponible = ing.disponibilidad ?? ing.disponible ?? cantidad > 0;
        return {
          ...ing,
          cantidad,
          disponible,
          categoria: categoriaANombre(
            ing.categoria_nombre ?? ing.categoria_display ?? ing.categoria_id ?? ing.categoria
          ),
        };
      });
      setItems(lista);
    } catch (err) {
      setAddError(err.message || "Error al cargar los ingredientes");
      console.error("Error cargando ingredientes:", err);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      cargarIngredientes();
    }, 0);
    return () => clearTimeout(id);
  }, [cargarIngredientes]);

  const updateCantidad = async (id, delta, e) => {
    if (e) e.stopPropagation();
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const nuevaCant = Math.max(0, item.cantidad + delta);
          const disponible = nuevaCant > 0;
          return {
            ...item,
            cantidad: nuevaCant,
            disponible,
            disponibilidad: disponible,
          };
        }
        return item;
      }),
    );

    try {
      const item = items.find((i) => i.id === id);
      if (item) {
        const nuevaCant = Math.max(0, item.cantidad + delta);
        const respuesta = await MenuService.editarIngrediente(id, {
          nombre: item.nombre,
          categoria: item.categoria,
          cantidad: nuevaCant,
          disponibilidad: nuevaCant > 0,
        });
        const cantidadServidor = Number(respuesta?.cantidad ?? nuevaCant);
        const disponibleServidor = respuesta?.disponibilidad ?? cantidadServidor > 0;
        setItems((prev) =>
          prev.map((i) =>
            i.id === id
              ? { ...i, cantidad: cantidadServidor, disponible: disponibleServidor, disponibilidad: disponibleServidor }
              : i,
          ),
        );
      }
    } catch (err) {
      console.error("Error ajustando stock:", err);
    }
  };

  const handleStockChange = async (id, value, e) => {
    e.stopPropagation();
    const nuevaCant = Math.max(0, Number(value) || 0);
    const disponible = nuevaCant > 0;
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, cantidad: nuevaCant, disponible, disponibilidad: disponible }
          : item,
      ),
    );

    try {
      const item = items.find((i) => i.id === id);
      if (item) {
        const respuesta = await MenuService.editarIngrediente(id, {
          nombre: item.nombre,
          categoria: item.categoria,
          cantidad: nuevaCant,
          disponibilidad: nuevaCant > 0,
        });
        const cantidadServidor = Number(respuesta?.cantidad ?? nuevaCant);
        const disponibleServidor = respuesta?.disponibilidad ?? cantidadServidor > 0;
        setItems((prev) =>
          prev.map((i) =>
            i.id === id
              ? { ...i, cantidad: cantidadServidor, disponible: disponibleServidor, disponibilidad: disponibleServidor }
              : i,
          ),
        );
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

  const toggleDisponible = async (id, e) => {
    e.stopPropagation();
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, disponible: !item.disponible } : item,
      ),
    );

    try {
      const item = items.find((i) => i.id === id);
      if (item) {
        await MenuService.editarIngrediente(id, {
          nombre: item.nombre,
          categoria: item.categoria,
          cantidad: item.cantidad,
          disponibilidad: !item.disponible,
        });
      }
    } catch (err) {
      console.error("Error actualizando disponibilidad:", err);
    }
  };

  // Guardar nuevo elemento
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    setAddError(null);

    try {
      const CATEGORIA_ID = {
        Principio: 1,
        Acompañamiento: 2,
        Proteina: 3,
        Proteína: 3,
      };

      const codigoCorto = `ING${Date.now().toString().slice(-6)}`;

      const payload = toBackendIngrediente({
        codigo: codigoCorto,
        categoria: CATEGORIA_ID[newCategoria] ?? 1,
        nombre: newNombre,
        cantidad: Number(newCantidad),
        unidad_medida: "unidad",
        consumo_por_almuerzo: 1,
        disponibilidad: Number(newCantidad) > 0,
      });

      const creado = await MenuService.crearIngrediente(payload);

      const itemCreado = {
        id: creado.id || Date.now(),
        nombre: creado.nombre || newNombre,
        descripcion: "",
        categoria: newCategoria,
        cantidad: creado.cantidad ?? Number(newCantidad),
        disponible: creado.disponibilidad ?? Number(newCantidad) > 0,
      };

      setItems((prev) => [itemCreado, ...prev]);
      setIsAddModalOpen(false);
      setNewNombre("");
      setNewCantidad(10);
      setNewCategoria("Principio");
    } catch (err) {
      setAddError(err.message || "Error al crear el ingrediente");
      console.error("Error creando ingrediente:", err);
    } finally {
      setAddLoading(false);
    }
  };

  const handleEditClick = (item, e) => {
    e.stopPropagation();
    setEditingItem(item);
    setTempNombre(item.nombre);
    setTempCategoria(item.categoria);
    const iconoActual =
      item.categoria;
    setTempIcono(iconoActual);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingItem) return;

    const CATEGORIA_ID = {
      Principio: 1,
      Acompañamiento: 2,
      Proteína: 3,
      Proteina: 3,
    };

    const payload = {
      nombre: tempNombre.trim(),
      categoria: CATEGORIA_ID[tempCategoria] ?? 1,
      cantidad: Number(editingItem.cantidad ?? 0),
      disponibilidad: Number(editingItem.cantidad ?? 0) > 0,
    };

    try {
      const respuesta = await MenuService.editarIngrediente(editingItem.id, payload);

      setItems((prev) =>
        prev.map((item) =>
          item.id === editingItem.id
            ? {
                ...item,
                nombre: respuesta?.nombre ?? tempNombre,
                categoria: tempCategoria,
                cantidad: Number(respuesta?.cantidad ?? editingItem.cantidad ?? 0),
                disponible: respuesta?.disponibilidad ?? Number(editingItem.cantidad ?? 0) > 0,
              }
            : item,
        ),
      );
    } catch (err) {
      console.error("Error editando ingrediente:", err);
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
      await MenuService.eliminarIngrediente(deletingId);
      setItems((prev) => prev.filter((item) => item.id !== deletingId));
      if (expandedId === deletingId) setExpandedId(null);
    } catch (err) {
      alert(`Error eliminando ingrediente: ${err.message}`);
      console.error("Error eliminando ingrediente:", err);
    } finally {
      setDeletingId(null);
    }
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const itemsFiltrados = items.filter((item) => {
    if (filterCategory === "Todos") return true;
    return item.categoria === filterCategory;
  });

  return (
    <div className="inventario-container">
      {/* Encabezado interno */}
      <div className="inventario-header">
        <div>
          <h2 className="inventario-title">Inventario de Componentes</h2>
          <p className="inventario-desc">
            Gestiona la disponibilidad y stock de los componentes del menú. Haz
            clic en una tarjeta para ver opciones.
          </p>
        </div>
        <button
          className="btn-add-element"
          onClick={() => setIsAddModalOpen(true)}
        >
          <span>+</span> Añadir nuevo elemento
        </button>
      </div>

      {/* Toolbar y Filtros */}
      <div className="cards-section-wrapper">
        <div className="table-toolbar">
          <span className="toolbar-title">Elementos Registrados</span>
          <div className="category-filters">
            {["Todos", "Principio", "Proteína", "Acompañamiento"].map((cat) => (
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

        {/* Listado de Tarjetas Desplegables */}
        <div className="cards-accordion-list">
          {itemsFiltrados.length === 0 ? (
            <div className="inventario-empty">
              <p>Sin elementos registrados.</p>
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
                      {item.categoria === "Principio" && <FaBowlFood aria-hidden="true" />}
                      {item.categoria === "Proteína" && <FaDrumstickBite aria-hidden="true" />}
                      {item.categoria === "Acompañamiento" && <FaBowlRice aria-hidden="true" />}
                    </div>
                    <div>
                      <strong className="element-name">{item.nombre}</strong>
                      <small className="element-desc">{item.descripcion}</small>
                    </div>
                  </div>

                  <div className="card-summary-badges">
                    <span
                      className={`badge-cat ${String(item.categoria ?? "").toLowerCase()}`}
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
                        <span className="control-label">Cantidad en Stock</span>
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

      {/* ================= MODAL DE AÑADIR NUEVO ELEMENTO ================= */}
      {isAddModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAddModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Añadir Nuevo Elemento</h3>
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
                <label>Nombre del elemento:</label>
                <input
                  type="text"
                  placeholder="Ej. Sancocho de Gallina"
                  value={newNombre}
                  onChange={(e) => setNewNombre(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Categoría:</label>
                <select
                  value={newCategoria}
                  onChange={(e) => setNewCategoria(e.target.value)}
                  className="modal-select"
                >
                  <option value="Principio">Principio</option>
                  <option value="Proteina">Proteina</option>
                  <option value="Acompañamiento">Acompañamiento</option>
                </select>
              </div>

              <div className="form-group">
                <label>Cantidad Inicial en Stock:</label>
                <input
                  type="number"
                  min="0"
                  value={newCantidad}
                  onChange={(e) => setNewCantidad(e.target.value)}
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
                  {addLoading ? "Guardando..." : "Crear Elemento"}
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
              <h3>Editar Elemento</h3>
              <button
                className="modal-close-btn"
                onClick={() => setEditingItem(null)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="modal-form">
              <div className="form-group">
                <label>Nombre del elemento:</label>
                <input
                  type="text"
                  value={tempNombre}
                  onChange={(e) => setTempNombre(e.target.value)}
                  required
                />
              </div>

              <div className="form-row-dual">
                <div className="form-group">
                  <label>Categoría:</label>
                  <select
                    value={tempCategoria}
                    onChange={(e) => {
                      const nuevaCat = e.target.value;
                      setTempCategoria(nuevaCat);
                      setTempIcono(nuevaCat);
                    }}
                    className="modal-select"
                  >
                    <option value="Principio">Principio</option>
                    <option value="Proteína">Proteína</option>
                    <option value="Acompañamiento">Acompañamiento</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Imagen / Icono (Mock):</label>
                  <div className="image-mock-selector">
                    <span className="mock-preview-icon">
                      {tempIcono === "Principio" && <FaBowlFood aria-hidden="true" />}
                      {tempIcono === "Proteína" && <FaDrumstickBite aria-hidden="true" />}
                      {tempIcono === "Acompañamiento" && <FaBowlRice aria-hidden="true" />}
                    </span>
                    <input
                      type="file"
                      id="upload-file-mock"
                      style={{ display: "none" }}
                      onChange={() =>
                        alert(
                          "Función de subida de imagen simulada correctamente.",
                        )
                      }
                    />
                    <label
                      htmlFor="upload-file-mock"
                      className="btn-upload-mock"
                    >
                      <FaFolderOpen aria-hidden="true" /> Cambiar
                    </label>
                  </div>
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

      {/* ================= MODAL DE CONFIRMACIÓN DE ELIMINACIÓN ================= */}
      {deletingId !== null && (
        <div className="modal-overlay" onClick={() => setDeletingId(null)}>
          <div
            className="modal-card confirm-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="confirm-icon"><FaTriangleExclamation aria-hidden="true" /></div>
            <h3>¿Estás seguro que deseas eliminar este elemento?</h3>
            <p>
              Esta acción no se puede deshacer y el componente se borrará del
              menú.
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
