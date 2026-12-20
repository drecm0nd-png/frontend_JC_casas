import { useState, useEffect } from "react";
import { useNotifications } from "./useNotifications";
import { crearPedido, confirmarPedido, cancelarPedido, listarPedidos } from "../Services/PedidoService";
import { formatearValidationErrors } from "../Services/Api";

let sharedCarritoItems = [];
const sharedListeners = new Set();
let creandoBorrador = false;

function notifyCarritoItems(next) {
  sharedCarritoItems = next;
  try {
    localStorage.setItem("carrito_jcasas", JSON.stringify(next));
  } catch {}
  sharedListeners.forEach((fn) => fn(next));
}

export function useCarState() {
  const [direccion, setDireccion] = useState("Calle 30 Sur # 12-45");
  const [lugarBarrio, setLugarBarrio] = useState("Soacha, Prado Vegas");
  const [editandoDireccion, setEditandoDireccion] = useState(false);
  const [partesDireccion, setPartesDireccion] = useState({ via: "", numero: "", lugar: "" });
  const [notaDomiciliario, setNotaDomiciliario] = useState("");

  const cargarCarritoInicial = () => {
    try {
      const guardado = localStorage.getItem("carrito_jcasas");
      return guardado ? JSON.parse(guardado) : [];
    } catch {
      return [];
    }
  };

  const [carritoItems, setCarritoItemsLocal] = useState(cargarCarritoInicial);
  const [itemAEliminarId, setItemAEliminarId] = useState(null);
  const [itemEditandoId, setItemEditandoId] = useState(null);
  const [tempCustom, setTempCustom] = useState({ principio: "", proteina: "", acompanamiento: "", bebida: "" });
  const [modoEdicionPedido, setModoEdicionPedido] = useState(false);
  const [mostrarMiniCardCancelacion, setMostrarMiniCardCancelacion] = useState(false);

  const [modalPagoAbierto, setModalPagoAbierto] = useState(false);
  const [metodoSeleccionado, setMetodoSeleccionado] = useState("nequi");

  const [pedidosPendientes, setPedidosPendientes] = useState([]);
  const [pedidosHistorial, setPedidosHistorial] = useState([]);
  const [pedidoBorradorId, setPedidoBorradorId] = useState(() => {
    try {
      const guardado = localStorage.getItem("pedidoBorradorId");
      return guardado ? guardado : null;
    } catch {
      return null;
    }
  });

  const cargarPedidosCliente = async () => {
    try {
      const lista = await listarPedidos();
      const pendientes = lista.filter((p) => {
        const estado = String(p.estado || p.estado_actual || "").toLowerCase();
        return estado === "pendiente" || estado === "confirmado" || estado === "enviado" || estado === "preparacion";
      });
      const historial = lista.filter((p) => {
        const estado = String(p.estado || p.estado_actual || "").toLowerCase();
        return estado === "entregado" || estado === "cancelado";
      });
      setPedidosPendientes(pendientes);
      setPedidosHistorial(historial);
    } catch (err) {
      console.error("Error cargando pedidos del cliente:", err);
    }
  };

  useEffect(() => {
    sharedListeners.add((next) => setCarritoItemsLocal(next));
    return () => sharedListeners.delete((next) => setCarritoItemsLocal(next));
  }, []);

  useEffect(() => {
    cargarPedidosCliente();

    const intervalo = setInterval(cargarPedidosCliente, 5000);

    const handleActualizados = () => {
      cargarPedidosCliente();
    };
    window.addEventListener("jcasas:pedidos_actualizados", handleActualizados);

    return () => {
      clearInterval(intervalo);
      window.removeEventListener("jcasas:pedidos_actualizados", handleActualizados);
    };
  }, []);

  useEffect(() => {
    const crearPedidoBorrador = async () => {
      if (
        carritoItems.length === 0 ||
        localStorage.getItem("pedidoBorradorId") ||
        creandoBorrador
      ) {
        return;
      }
      creandoBorrador = true;
      try {
        const creado = await crearPedido({
          direccion,
          metodo_pago: "efectivo",
          notas: notaDomiciliario,
          items: carritoItems
        });
        if (creado && creado.id) {
          setPedidoBorradorId(creado.id);
          try {
            localStorage.setItem("pedidoBorradorId", String(creado.id));
          } catch {}
        }
      } catch (err) {
        console.error("Error creando pedido borrador:", err);
      } finally {
        creandoBorrador = false;
      }
    };
    crearPedidoBorrador();
  }, [carritoItems.length, pedidoBorradorId, direccion, notaDomiciliario]);

  const setCarritoItems = (next) => {
    if (typeof next === "function") {
      notifyCarritoItems(next(sharedCarritoItems));
    } else {
      notifyCarritoItems(next);
    }
  };

  const subtotalCarrito = carritoItems.reduce((acc, item) => acc + Number(item.precio || 0) * Number(item.qty || 1), 0);
  const costoEnvio = carritoItems.length > 0 ? 1500 : 0;
  const totalConEnvio = subtotalCarrito + costoEnvio;

  const confirmarEliminar = (id) => {
    setCarritoItems((prev) => prev.filter((item) => item.id !== id));
    setItemAEliminarId(null);
  };

  const modificarCantidad = (id, delta) => {
    setCarritoItems((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const nuevaQty = item.qty + delta;
          return nuevaQty > 0 ? { ...item, qty: nuevaQty } : null;
        })
        .filter(Boolean)
    );
  };

  const iniciarEdicionPlato = (item) => {
    setItemEditandoId(item.id);
    setTempCustom({
      principio: item.principio || "",
      proteina: item.proteina || "",
      acompanamiento: item.acompanamiento || "",
      bebida: item.bebida || ""
    });
  };

  const guardarPersonalizacion = (id) => {
    setCarritoItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...tempCustom } : item))
    );
    setItemEditandoId(null);
  };

  const { agregarNotificacion } = useNotifications();

  const ejecutarCancelacionTotal = async () => {
    const pedidoId =
      carritoItems.length > 0 ? carritoItems[0].id : null;
    if (pedidoBorradorId) {
      try {
        await cancelarPedido(pedidoBorradorId, "Cancelado desde el carrito");
      } catch (err) {
        console.error("Error cancelando pedido borrador:", err);
      }
    }
    setCarritoItems([]);
    setPedidoBorradorId(null);
    try {
      localStorage.removeItem("pedidoBorradorId");
    } catch {}
    setModoEdicionPedido(false);
    setMostrarMiniCardCancelacion(false);
    agregarNotificacion({
      pedidoId: pedidoBorradorId || pedidoId,
      estado: "cancelado",
      titulo: `Pedido #${pedidoId || "desconocido"} cancelado`,
      mensaje: "El pedido fue cancelado por el cliente."
    });
    alert("Pedido cancelado. Se ha notificado al domiciliario y a cocina para detener el proceso de entrega.");
  };

  const confirmarPagoFinal = async (detalleEfectivo) => {
    try {
      let creado;
      if (pedidoBorradorId) {
        try {
          await confirmarPedido(pedidoBorradorId);
          creado = { id: pedidoBorradorId, total: totalConEnvio, estado: "confirmado" };
        } catch (confirmErr) {
          const ve = confirmErr.validationErrors;
          const mensajeReal =
            (ve && ve.error && ve.error.message) ||
            (ve && ve.detail) ||
            confirmErr.message ||
            (ve ? JSON.stringify(ve) : "") ||
            "No se pudo confirmar el pedido.";
          alert(mensajeReal);
          return;
        }
      } else {
        creado = await crearPedido({
          direccion,
          metodo_pago: metodoSeleccionado,
          notas: notaDomiciliario,
          items: carritoItems
        });

        await confirmarPedido(creado.id);

        setPedidoBorradorId(null);
        try {
          localStorage.removeItem("pedidoBorradorId");
        } catch {}
      }

      setPedidosPendientes((prev) => [
        {
          id: creado.id || `JC-${Math.floor(1000 + Math.random() * 9000)}`,
          titulo: "Nuevo Pedido Reciente",
          total: creado.total || totalConEnvio,
          estado: creado.estado || "confirmado",
          tiempo: "20 - 30 min"
        },
        ...prev
      ]);
      setCarritoItems([]);
      setModalPagoAbierto(false);
      const notificacionPedido = {
        id: Date.now(),
        titulo: "Pedido confirmado",
        mensaje: `Tu pedido #${creado.id} fue confirmado correctamente.`,
        fecha: new Date().toISOString(),
        leida: false
      };
      try {
        const previas = JSON.parse(localStorage.getItem("notificaciones_jcasas") || "[]");
        localStorage.setItem("notificaciones_jcasas", JSON.stringify([notificacionPedido, ...previas]));
      } catch {}
      window.dispatchEvent(new Event("jcasas:notificaciones"));
      await cargarPedidosCliente();
      alert(`¡Pedido creado con éxito! Total: ${(creado.total || totalConEnvio).toLocaleString()} $`);
    } catch (error) {
      const ve = error.validationErrors;
      let mensaje =
        error.message ||
        (ve && ve.error && ve.error.message) ||
        (ve && ve.detail) ||
        (ve ? JSON.stringify(ve) : "") ||
        "No se pudo crear el pedido. Intenta de nuevo.";
      if (!error.message && ve && ve.error && ve.error.details) {
        mensaje = `Error de validación:\n${formatearValidationErrors({ error: { details: ve.error.details } })}`;
      }
      alert(mensaje);
    }
  };

  const guardarDireccion = (e) => {
    e.preventDefault();
    const dirPrincipal = `${partesDireccion.via} ${partesDireccion.numero}`.trim();
    const lugarSecundario = partesDireccion.lugar.trim();

    if (dirPrincipal) {
      setDireccion(dirPrincipal);
      setLugarBarrio(lugarSecundario);
      setEditandoDireccion(false);
      setPartesDireccion({ via: "", numero: "", lugar: "" });
    }
  };

  const abrirGoogleMaps = () => {
    const query = encodeURIComponent(`${direccion}, Soacha, Cundinamarca`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, "_blank");
  };

  return {
    direccion,
    lugarBarrio,
    editandoDireccion,
    setEditandoDireccion,
    partesDireccion,
    setPartesDireccion,
    notaDomiciliario,
    setNotaDomiciliario,
    carritoItems,
    setCarritoItems,
    itemAEliminarId,
    setItemAEliminarId,
    itemEditandoId,
    setItemEditandoId,
    tempCustom,
    setTempCustom,
    modoEdicionPedido,
    setModoEdicionPedido,
    mostrarMiniCardCancelacion,
    setMostrarMiniCardCancelacion,
    modalPagoAbierto,
    setModalPagoAbierto,
    metodoSeleccionado,
    setMetodoSeleccionado,
    pedidosPendientes,
    pedidosHistorial,
    pedidoBorradorId,
    setPedidoBorradorId,
    subtotalCarrito,
    costoEnvio,
    totalConEnvio,
    confirmarEliminar,
    modificarCantidad,
    iniciarEdicionPlato,
    guardarPersonalizacion,
    ejecutarCancelacionTotal,
    confirmarPagoFinal,
    cargarPedidosCliente,
    guardarDireccion,
    abrirGoogleMaps
  };
}