import { FaTriangleExclamation, FaXmark } from "react-icons/fa6";
import "./MaintenanceModal.css";

export default function MaintenanceModal({
  isOpen,
  nextState,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  const isStarting = nextState === true;

  return (
    <div
      className="maint-modal-overlay"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div className="maint-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="maint-modal-header">
          <div className="maint-modal-title-group">
            <div className="maint-modal-icon-badge">
              <FaTriangleExclamation size={18} />
            </div>
            <span className="maint-modal-kicker">Estado del sistema</span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="maint-modal-close"
            aria-label="Cerrar modal"
          >
            <FaXmark size={17} />
          </button>
        </div>

        <div className="maint-modal-body">
          <h3>
            {isStarting
              ? "¿Activar el modo mantenimiento?"
              : "¿Desactivar el modo mantenimiento?"}
          </h3>
          <p>
            {isStarting
              ? "Se pausará temporalmente la actividad hasta que vuelvas a habilitarla."
              : "El sistema volverá a funcionar con normalidad."}
          </p>
        </div>

        <div className="maint-modal-footer">
          <button
            type="button"
            onClick={onCancel}
            className="maint-btn-cancel"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="maint-btn-confirm"
          >
            {isStarting ? "Activar" : "Desactivar"}
          </button>
        </div>
      </div>
    </div>
  );
}