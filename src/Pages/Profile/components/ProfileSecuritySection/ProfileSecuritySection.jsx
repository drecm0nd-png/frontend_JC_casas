import SectionCard from "../../../../Components/SectionCard/SectionCard";
import {
  ProfileIcon,
  ProfileRow,
  ProfileSectionHead,
  ProfileToggle,
} from "../ProfileIcons";
import "./ProfileSecuritySection.css";

export default function ProfileSecuritySection({
  twoFactor,
  onToggleTwoFactor,
  onOpenPassword,
  onOpenRecovery,
  onOpenLogout,
  onOpenDelete,
}) {
  return (
    <section className="cfg-section cfg-security-section" aria-label="Seguridad">
      <ProfileSectionHead
        title="Seguridad"
        desc="Protege tu acceso, recupera tu clave y gestiona tu sesión."
        badge={twoFactor ? "2FA activo" : "2FA inactivo"}
      />

      <div className="cfg-security-stack">
        <SectionCard
          title="Contraseña y acceso"
          className="cfg-sec-card"
        >
          <div className="cfg-sec-items">
            <div className="cfg-sec-tile">
              <ProfileRow
                title="Cambiar contraseña"
                desc="Actualiza tu contraseña actual por una nueva."
              >
                <button
                  type="button"
                  className="btn-add-more"
                  onClick={onOpenPassword}
                >
                  <ProfileIcon name="key" size={16} />
                  <span>Cambiar</span>
                </button>
              </ProfileRow>
            </div>

            <div className="cfg-sec-tile">
              <ProfileRow
                title="Recuperar contraseña"
                desc="Envía un enlace o código de recuperación a tu correo."
              >
                <button
                  type="button"
                  className="cfg-btn-ghost"
                  onClick={onOpenRecovery}
                >
                  <ProfileIcon name="mail" size={16} />
                  <span>Recuperar</span>
                </button>
              </ProfileRow>
            </div>

            <div className="cfg-sec-tile is-highlight">
              <ProfileRow
                title="Verificación en dos pasos"
                desc="Pide un código adicional al iniciar sesión."
              >
                <ProfileToggle
                  checked={twoFactor}
                  label="Verificación en dos pasos"
                  onChange={onToggleTwoFactor}
                />
              </ProfileRow>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Sesión y cuenta"
          variant="subcard"
          className="cfg-sec-card"
        >
          <div className="cfg-sec-items">
            <div className="cfg-sec-tile">
              <ProfileRow
                title="Cerrar sesión"
                desc="Finaliza tu sesión activa en este equipo."
              >
                <button
                  type="button"
                  className="btn-add-more"
                  onClick={onOpenLogout}
                >
                  <ProfileIcon name="logout" size={16} />
                  <span>Cerrar sesión</span>
                </button>
              </ProfileRow>
            </div>

            <div className="cfg-danger-box">
              <div className="cfg-row-text">
                <span className="cfg-row-title is-danger-text">Eliminar cuenta</span>
                <p className="cfg-row-desc">
                  Borra de forma permanente tu cuenta y tus datos. Esta acción no se puede deshacer.
                </p>
              </div>
              <button
                type="button"
                className="cfg-btn-danger"
                onClick={onOpenDelete}
              >
                <ProfileIcon name="trash" size={16} />
                <span>Eliminar</span>
              </button>
            </div>
          </div>
        </SectionCard>
      </div>
    </section>
  );
}