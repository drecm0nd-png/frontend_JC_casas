import { useState, useEffect } from "react";

const STORAGE_KEY = "notificaciones_jcasas";

const horaActual = () =>
  new Date().toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

export function useNotifications() {
  const [notificaciones, setNotificaciones] = useState(() => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY);
      return guardado ? JSON.parse(guardado) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notificaciones));
    } catch {}
  }, [notificaciones]);

  useEffect(() => {
    const handleNotificaciones = () => {
      setNotificaciones((prev) => {
        try {
          const guardado = localStorage.getItem(STORAGE_KEY);
          return guardado ? JSON.parse(guardado) : prev;
        } catch {
          return prev;
        }
      });
    };
    window.addEventListener("jcasas:notificaciones", handleNotificaciones);
    return () => window.removeEventListener("jcasas:notificaciones", handleNotificaciones);
  }, []);

  const agregarNotificacion = ({
    pedidoId,
    estado,
    titulo,
    mensaje
  }) => {
    const notificacion = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      titulo,
      mensaje,
      estado,
      pedidoId,
      hora: horaActual(),
      leida: false
    };
    setNotificaciones((prev) => [notificacion, ...prev]);
    window.dispatchEvent(new Event("jcasas:notificaciones"));
  };

  const marcarTodasLeidas = () => {
    setNotificaciones((prev) => {
      const siguiente = prev.map((n) => ({ ...n, leida: true }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(siguiente));
      return siguiente;
    });
    window.dispatchEvent(new Event("jcasas:notificaciones"));
  };

  const limpiarNotificaciones = () => {
    setNotificaciones([]);
    window.dispatchEvent(new Event("jcasas:notificaciones"));
  };

  const tieneSinLeer = notificaciones.some((n) => !n.leida);

  return {
    notificaciones,
    tieneSinLeer,
    agregarNotificacion,
    marcarTodasLeidas,
    limpiarNotificaciones
  };
}
