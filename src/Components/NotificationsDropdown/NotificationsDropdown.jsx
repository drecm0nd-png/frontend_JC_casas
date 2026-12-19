import React from "react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../../Hooks/useNotifications";
import "./NotificationsDropdown.css";

export default function NotificationsDropdown({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { notificaciones, tieneSinLeer, marcarTodasLeidas } = useNotifications();

  const handleVerHistorial = () => {
    onClose();
    navigate("/car");
  };

  const handleCerrarNotificaciones = () => {
    marcarTodasLeidas();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="notifications-dropdown-container">
      <div className="notifications-header">
        <h4>Notificaciones</h4>
        <span className="notif-count">{tieneSinLeer ? "Tienes notificaciones sin leer" : "Sin notificaciones nuevas"}</span>
      </div>

      <div className="notifications-list">
        {notificaciones.length > 0 ? (
          notificaciones.map((item) => (
            <div key={item.id} className="notification-item" onClick={handleVerHistorial}>
              <div className="notif-icon-wrapper">
                <span role="img" aria-label="notificacion">🔔</span>
              </div>
              <div className="notif-content">
                <h5>{item.titulo}</h5>
                <p>{item.mensaje}</p>
                <span className="notif-time">{item.hora}</span>
              </div>
            </div>
          ))
        ) : (
          <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>Sin notificaciones por ahora.</p>
        )}
      </div>

      <div className="notifications-footer">
        <button type="button" onClick={handleCerrarNotificaciones} className="btn-view-all">
          Cerrar y marcar leídas
        </button>
      </div>
    </div>
  );
}
