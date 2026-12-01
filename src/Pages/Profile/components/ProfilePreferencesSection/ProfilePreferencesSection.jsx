import { useEffect, useState } from "react";
import SectionCard from "../../../../Components/SectionCard/SectionCard";
import {
  ProfileIcon,
  ProfileRow,
  ProfileSectionHead,
  ProfileToggle,
} from "../ProfileIcons";
import "./ProfilePreferencesSection.css";

export default function ProfilePreferencesSection({
  prefs,
  notifs,
  onSavePreferences,
}) {
  const [draftPrefs, setDraftPrefs] = useState({
    idioma: prefs?.idioma || "es",
    moneda: prefs?.moneda || "COP",
    hora: prefs?.hora || "12",
    inicio: prefs?.inicio || "dashboard",
  });

  const [draftNotifs, setDraftNotifs] = useState({
    orderAlerts: Boolean(notifs?.orderAlerts),
    orderSound: Boolean(notifs?.orderSound),
    orderCancelled: Boolean(notifs?.orderCancelled),
    reservations: Boolean(notifs?.reservations),
    lowStock: Boolean(notifs?.lowStock),
    emailWeekly: Boolean(notifs?.emailWeekly),
  });

  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setDraftPrefs({
      idioma: prefs?.idioma || "es",
      moneda: prefs?.moneda || "COP",
      hora: prefs?.hora || "12",
      inicio: prefs?.inicio || "dashboard",
    });
  }, [prefs]);

  useEffect(() => {
    setDraftNotifs({
      orderAlerts: Boolean(notifs?.orderAlerts),
      orderSound: Boolean(notifs?.orderSound),
      orderCancelled: Boolean(notifs?.orderCancelled),
      reservations: Boolean(notifs?.reservations),
      lowStock: Boolean(notifs?.lowStock),
      emailWeekly: Boolean(notifs?.emailWeekly),
    });
  }, [notifs]);

  function handlePrefChange(key) {
    return (e) => {
      const value = e.target.value;
      setDraftPrefs((prev) => ({ ...prev, [key]: value }));
      setDirty(true);
    };
  }

  function handleNotifToggle(key) {
    setDraftNotifs((prev) => ({ ...prev, [key]: !prev[key] }));
    setDirty(true);
  }

  function handleSaveAll() {
    onSavePreferences({
      prefs: draftPrefs,
      notifs: draftNotifs,
    });
    setDirty(false);
  }

  return (
    <section
      className="cfg-section cfg-prefs-section"
      aria-label="Preferencias"
    >
      <ProfileSectionHead
        title="Preferencias"
        desc="Ajusta tus opciones de visualización y avisos, y guarda tus cambios."
        badge={dirty ? "Cambios sin guardar" : "Guardado"}
      />

      <div className="cfg-prefs-grid">
        <SectionCard
          title="Visualización y formato"
          className="cfg-pref-card"
        >
          <div className="cfg-pref-list">
            <div className="cfg-pref-tile">
              <ProfileRow title="Idioma" desc="Idioma de menús y mensajes.">
                <select
                  className="cfg-select"
                  value={draftPrefs.idioma}
                  onChange={handlePrefChange("idioma")}
                >
                  <option value="es">Español</option>
                  <option value="en">English</option>
                </select>
              </ProfileRow>
            </div>

            <div className="cfg-pref-tile">
              <ProfileRow title="Moneda" desc="Se usa en precios, montos y reportes.">
                <select
                  className="cfg-select"
                  value={draftPrefs.moneda}
                  onChange={handlePrefChange("moneda")}
                >
                  <option value="COP">Peso colombiano (COP)</option>
                  <option value="USD">Dólar (USD)</option>
                </select>
              </ProfileRow>
            </div>

            <div className="cfg-pref-tile is-accent">
              <ProfileRow title="Formato de hora" desc="Cómo se muestran las horas.">
                <select
                  className="cfg-select"
                  value={draftPrefs.hora}
                  onChange={handlePrefChange("hora")}
                >
                  <option value="12">12 horas (3:30 p. m.)</option>
                  <option value="24">24 horas (15:30)</option>
                </select>
              </ProfileRow>
            </div>

            <div className="cfg-pref-tile is-accent">
              <ProfileRow title="Pantalla de inicio" desc="Vista inicial al entrar.">
                <select
                  className="cfg-select"
                  value={draftPrefs.inicio}
                  onChange={handlePrefChange("inicio")}
                >
                  <option value="dashboard">Resumen</option>
                  <option value="pedidos">Pedidos</option>
                  <option value="cocina">Vista principal</option>
                </select>
              </ProfileRow>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Notificaciones"
          variant="subcard"
          className="cfg-pref-card"
        >
          <div className="cfg-pref-list">
            <div className="cfg-pref-tile">
              <ProfileRow
                title="Alertas de nuevos pedidos"
                desc="Aviso emergente cuando ingresa un pedido."
              >
                <ProfileToggle
                  checked={draftNotifs.orderAlerts}
                  onChange={() => handleNotifToggle("orderAlerts")}
                  label="Alertas de nuevos pedidos"
                />
              </ProfileRow>
            </div>

            <div className="cfg-pref-tile">
              <ProfileRow
                title="Sonido de pedido nuevo"
                desc="Reproduce un sonido al recibir un aviso."
              >
                <ProfileToggle
                  checked={draftNotifs.orderSound}
                  onChange={() => handleNotifToggle("orderSound")}
                  label="Sonido de pedido nuevo"
                />
              </ProfileRow>
            </div>

            <div className="cfg-pref-tile">
              <ProfileRow
                title="Pedidos cancelados"
                desc="Aviso cuando se cancela un pedido en curso."
              >
                <ProfileToggle
                  checked={draftNotifs.orderCancelled}
                  onChange={() => handleNotifToggle("orderCancelled")}
                  label="Pedidos cancelados"
                />
              </ProfileRow>
            </div>

            <div className="cfg-pref-tile">
              <ProfileRow
                title="Reservas"
                desc="Recordatorios de reservas nuevas y próximas."
              >
                <ProfileToggle
                  checked={draftNotifs.reservations}
                  onChange={() => handleNotifToggle("reservations")}
                  label="Reservas"
                />
              </ProfileRow>
            </div>

            <div className="cfg-pref-tile">
              <ProfileRow
                title="Inventario bajo"
                desc="Aviso cuando un producto está por agotarse."
              >
                <ProfileToggle
                  checked={draftNotifs.lowStock}
                  onChange={() => handleNotifToggle("lowStock")}
                  label="Inventario bajo"
                />
              </ProfileRow>
            </div>

            <div className="cfg-pref-tile is-accent">
              <ProfileRow
                title="Reporte semanal"
                desc="Resumen semanal enviado al correo."
              >
                <ProfileToggle
                  checked={draftNotifs.emailWeekly}
                  onChange={() => handleNotifToggle("emailWeekly")}
                  label="Reporte semanal"
                />
              </ProfileRow>
            </div>
          </div>
        </SectionCard>

        <div className="cfg-save-bar">
          <button
            type="button"
            className="cfg-btn-save"
            onClick={handleSaveAll}
          >
            <ProfileIcon name="save" size={16} />
            <span>Guardar preferencias</span>
          </button>
        </div>
      </div>
    </section>
  );
}