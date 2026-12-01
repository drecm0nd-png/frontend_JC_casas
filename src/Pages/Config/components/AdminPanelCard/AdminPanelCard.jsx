import { FaLock, FaUserShield } from "react-icons/fa6";
import SectionCard from "../../../../Components/SectionCard/SectionCard";
import "./AdminPanelCard.css";

export default function AdminPanelCard({
  adminModeUnlocked,
  setAdminModeUnlocked,
  screenSaverMode,
  setScreenSaverMode,
  sleepTimeout,
  setSleepTimeout,
  autoBackup,
  setAutoBackup,
  maintenanceMode,
  onToggleMaintenance,
  autoPrintTickets,
  setAutoPrintTickets,
  auditLogLevel,
  setAuditLogLevel,
  onSave,
}) {
  return (
    <SectionCard
      title="Seguridad y control avanzado"
      variant="subcard"
      className="admin-card"
      action={<FaUserShield className="cfg-card-icon" size={18} />}
    >
      <div className="master-admin-switch">
        <div className="config-option-info">
          <span className="config-option-title">Desbloquear controles avanzados</span>
          <span className="config-option-desc">Habilita opciones sensibles de operación y estado.</span>
        </div>
        <label className="custom-switch admin-switch">
          <input
            type="checkbox"
            checked={adminModeUnlocked}
            onChange={() => setAdminModeUnlocked(!adminModeUnlocked)}
          />
          <span className="custom-slider" />
        </label>
      </div>

      <div
        className={`config-dev-wrapper ${
          adminModeUnlocked ? "unlocked" : "locked"
        }`}
      >
        <div
          className={`config-lock-overlay ${
            adminModeUnlocked ? "is-dismissed" : ""
          }`}
        >
          <div className="config-lock-icon-wrap">
            <FaLock size={22} />
          </div>
          <span>
            Activa el interruptor superior para ajustar seguridad, reposo y respaldo.
          </span>
        </div>

        <div className="config-options-list admin-options">
          <div className="config-option-row is-featured">
            <div className="config-option-info">
              <span className="config-option-title">
                Modo mantenimiento {maintenanceMode ? "(Activo)" : "(Inactivo)"}
              </span>
              <span className="config-option-desc">
                {maintenanceMode
                  ? "El sistema está pausado temporalmente."
                  : "Pausa temporalmente las operaciones activas."}
              </span>
            </div>
            <label className="custom-switch admin-switch">
              <input
                type="checkbox"
                checked={maintenanceMode}
                disabled={!adminModeUnlocked}
                onChange={onToggleMaintenance}
              />
              <span className="custom-slider" />
            </label>
          </div>

          <div className="config-option-row">
            <div className="config-option-info">
              <span className="config-option-title">Impresión automática</span>
              <span className="config-option-desc">Genera comprobante al confirmar cada acción.</span>
            </div>
            <label className="custom-switch admin-switch">
              <input
                type="checkbox"
                checked={autoPrintTickets}
                disabled={!adminModeUnlocked}
                onChange={() => setAutoPrintTickets(!autoPrintTickets)}
              />
              <span className="custom-slider" />
            </label>
          </div>

          <div className="config-option-row column-layout">
            <div className="config-option-info config-mb-sm">
              <span className="config-option-title">Nivel de auditoría</span>
              <span className="config-option-desc">Alcance del registro de eventos del sistema.</span>
            </div>
            <select
              className="config-select admin-select"
              value={auditLogLevel}
              disabled={!adminModeUnlocked}
              onChange={(e) => setAuditLogLevel(e.target.value)}
            >
              <option value="basic">Básico (Errores y cambios clave)</option>
              <option value="detailed">Detallado (Actividad y sesiones)</option>
              <option value="debug">Diagnóstico completo</option>
            </select>
          </div>

          <div className="config-option-row">
            <div className="config-option-info">
              <span className="config-option-title">Bloqueo por inactividad</span>
              <span className="config-option-desc">Activa reposo tras un tiempo sin uso.</span>
            </div>
            <label className="custom-switch admin-switch">
              <input
                type="checkbox"
                checked={screenSaverMode}
                disabled={!adminModeUnlocked}
                onChange={() => setScreenSaverMode(!screenSaverMode)}
              />
              <span className="custom-slider" />
            </label>
          </div>

          <div className="config-option-row column-layout">
            <div className="config-option-info config-mb-sm">
              <span className="config-option-title">Tiempo de espera</span>
              <span className="config-option-desc">Minutos antes de entrar en reposo.</span>
            </div>
            <select
              className="config-select admin-select"
              value={sleepTimeout}
              disabled={!adminModeUnlocked}
              onChange={(e) => setSleepTimeout(e.target.value)}
            >
              <option value="5">5 minutos</option>
              <option value="15">15 minutos</option>
              <option value="30">30 minutos</option>
            </select>
          </div>

          <div className="config-option-row">
            <div className="config-option-info">
              <span className="config-option-title">Respaldo automático</span>
              <span className="config-option-desc">Guarda copias periódicas del estado local.</span>
            </div>
            <label className="custom-switch admin-switch">
              <input
                type="checkbox"
                checked={autoBackup}
                disabled={!adminModeUnlocked}
                onChange={() => setAutoBackup(!autoBackup)}
              />
              <span className="custom-slider" />
            </label>
          </div>

          <div className="config-option-row column-layout">
            <div className="config-option-info config-mb-md">
              <span className="config-option-title">Estado del entorno</span>
              <span className="config-option-desc">Resumen técnico de la sesión actual.</span>
            </div>

            <div className="system-info-box">
              <div className="system-info-row">
                <span>Versión:</span>
                <strong>v2.4.1</strong>
              </div>
              <div className="system-info-row">
                <span>Entorno:</span>
                <strong>Web / Vite</strong>
              </div>
              <div className="system-info-row">
                <span>Conexión:</span>
                <strong className="status-connected">Activa</strong>
              </div>
              <div className="system-info-row">
                <span>Almacenamiento:</span>
                <strong>Sincronizado</strong>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="config-btn-action admin-btn"
            disabled={!adminModeUnlocked}
            onClick={() => onSave("Ajustes de seguridad guardados.")}
          >
            Guardar seguridad
          </button>
        </div>
      </div>
    </SectionCard>
  );
}