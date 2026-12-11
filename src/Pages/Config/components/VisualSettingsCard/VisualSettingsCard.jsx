import { FaSliders } from "react-icons/fa6";
import SectionCard from "../../../../Components/SectionCard/SectionCard";
import "./VisualSettingsCard.css";

export default function VisualSettingsCard({
  darkMode,
  setDarkMode,
  textSize,
  setTextSize,
  brightness,
  setBrightness,
  colorBlindMode,
  setColorBlindMode,
  hapticFeedback,
  setHapticFeedback,
  compactMode,
  setCompactMode,
  orderAlerts,
  setOrderAlerts,
  autoScrollMenu,
  setAutoScrollMenu,
  onSave,
}) {
  return (
    <SectionCard
      title="Configuración visual y general"
      className="cfg-visual-card"
      action={<FaSliders className="cfg-card-icon" size={18} />}
    >
      <div className="config-options-list">
        <div className={`config-option-row is-featured ${compactMode ? "compact" : ""}`}>
          <div className="config-option-info">
            <span className="config-option-title">Modo nocturno</span>
            <span className="config-option-desc">Aplica tonos oscuros cálidos de café y beige.</span>
          </div>
          <label className="custom-switch">
            <input
              type="checkbox"
              checked={darkMode}
              onChange={() => setDarkMode(!darkMode)}
            />
            <span className="custom-slider" />
          </label>
        </div>

        <div className={`config-option-row column-layout ${compactMode ? "compact" : ""}`}>
          <div className="config-option-info config-mb-sm">
            <span className="config-option-title">Tamaño de fuente</span>
            <span className="config-option-desc">Escala de lectura en las pantallas.</span>
          </div>
          <select
            className="config-select"
            value={textSize}
            onChange={(e) => setTextSize(e.target.value)}
          >
            <option value="small">Pequeña</option>
            <option value="normal">Normal (Estándar)</option>
            <option value="large">Grande (Accesible)</option>
          </select>
        </div>

        <div className={`config-option-row column-layout ${compactMode ? "compact" : ""}`}>
          <div className="config-option-info config-mb-xs">
            <span className="config-option-title">Brillo de interfaz ({brightness}%)</span>
            <span className="config-option-desc">Ajusta la intensidad visual de los paneles.</span>
          </div>
          <input
            type="range"
            min="80"
            max="120"
            value={brightness}
            onChange={(e) => setBrightness(Number(e.target.value))}
            className="config-range-input"
          />
        </div>

        <div className={`config-option-row ${compactMode ? "compact" : ""}`}>
          <div className="config-option-info">
            <span className="config-option-title">Filtro para daltónicos</span>
            <span className="config-option-desc">Adapta el contraste de acentos en pantalla.</span>
          </div>
          <label className="custom-switch">
            <input
              type="checkbox"
              checked={colorBlindMode}
              onChange={() => setColorBlindMode(!colorBlindMode)}
            />
            <span className="custom-slider" />
          </label>
        </div>

        <div className={`config-option-row ${compactMode ? "compact" : ""}`}>
          <div className="config-option-info">
            <span className="config-option-title">Vista compacta</span>
            <span className="config-option-desc">Reduce el espacio interno entre controles.</span>
          </div>
          <label className="custom-switch">
            <input
              type="checkbox"
              checked={compactMode}
              onChange={() => setCompactMode(!compactMode)}
            />
            <span className="custom-slider" />
          </label>
        </div>

        <div className={`config-option-row ${compactMode ? "compact" : ""}`}>
          <div className="config-option-info">
            <span className="config-option-title">Alertas de actividad</span>
            <span className="config-option-desc">Muestra avisos cuando cambie el estado.</span>
          </div>
          <label className="custom-switch">
            <input
              type="checkbox"
              checked={orderAlerts}
              onChange={() => setOrderAlerts(!orderAlerts)}
            />
            <span className="custom-slider" />
          </label>
        </div>

        <div className={`config-option-row ${compactMode ? "compact" : ""}`}>
          <div className="config-option-info">
            <span className="config-option-title">Desplazamiento suave</span>
            <span className="config-option-desc">Transiciones fluidas al cambiar de vista.</span>
          </div>
          <label className="custom-switch">
            <input
              type="checkbox"
              checked={autoScrollMenu}
              onChange={() => setAutoScrollMenu(!autoScrollMenu)}
            />
            <span className="custom-slider" />
          </label>
        </div>

        <div className={`config-option-row ${compactMode ? "compact" : ""}`}>
          <div className="config-option-info">
            <span className="config-option-title">Confirmación sonora o táctil</span>
            <span className="config-option-desc">Señal ligera al activar acciones.</span>
          </div>
          <label className="custom-switch">
            <input
              type="checkbox"
              checked={hapticFeedback}
              onChange={() => setHapticFeedback(!hapticFeedback)}
            />
            <span className="custom-slider" />
          </label>
        </div>

        <button
          type="button"
          className="config-btn-action"
          onClick={() => onSave("Preferencias guardadas.")}
        >
          Guardar preferencias
        </button>
      </div>
    </SectionCard>
  );
}