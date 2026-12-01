import { useEffect, useState } from "react";
import { ProfileIcon } from "../ProfileIcons";
import "./ProfileModals.css";

const DELETE_CONFIRM_WORD = "ELIMINAR";

export default function ProfileModals({
  modal,
  userData,
  onClose,
  onSaveProfile,
  onSaveAvatar,
  onRemoveAvatar,
  onSaveBanner,
  onRemoveBanner,
  onSavePassword,
  onSendRecovery,
  onConfirmLogout,
  onConfirmDelete,
}) {
  const currentRole = userData?.role || "Administrador";

  const [editForm, setEditForm] = useState({
    name: userData?.name || "",
    email: userData?.email || "",
    phone: userData?.phone || "",
  });

  const [avatarPreview, setAvatarPreview] = useState(userData?.avatar || "");
  const [bannerPreview, setBannerPreview] = useState(userData?.banner || "");

  const [passForm, setPassForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passError, setPassError] = useState("");
  const [showPass, setShowPass] = useState(false);

  const [recoveryEmail, setRecoveryEmail] = useState(userData?.email || "");
  const [recoverySent, setRecoverySent] = useState(false);

  const [deletePhrase, setDeletePhrase] = useState("");
  const [deleteChecked, setDeleteChecked] = useState(false);

  useEffect(() => {
    setEditForm({
      name: userData?.name || "",
      email: userData?.email || "",
      phone: userData?.phone || "",
    });
    setAvatarPreview(userData?.avatar || "");
    setBannerPreview(userData?.banner || "");
    setRecoveryEmail(userData?.email || "");
    setPassError("");
    setRecoverySent(false);
    setDeletePhrase("");
    setDeleteChecked(false);
    setPassForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  }, [modal, userData]);

  if (!modal) return null;

  function readImageFile(file, setter) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setter(String(reader.result || ""));
    };
    reader.readAsDataURL(file);
  }

  function handleEditSubmit(e) {
    e.preventDefault();
    onSaveProfile({
      name: editForm.name.trim(),
      email: editForm.email.trim(),
      phone: editForm.phone.trim(),
    });
  }

  function handlePasswordSubmit(e) {
    e.preventDefault();
    if (!passForm.currentPassword || !passForm.newPassword) {
      setPassError("Completa la contraseña actual y la nueva.");
      return;
    }
    if (passForm.newPassword.length < 6) {
      setPassError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (passForm.newPassword !== passForm.confirmPassword) {
      setPassError("Las contraseñas nuevas no coinciden.");
      return;
    }
    onSavePassword(passForm);
  }

  function handleRecoverySubmit(e) {
    e.preventDefault();
    if (!recoveryEmail.trim()) return;
    onSendRecovery(recoveryEmail.trim());
    setRecoverySent(true);
  }

  const isDeleteReady =
    deleteChecked &&
    deletePhrase.trim().toUpperCase() === DELETE_CONFIRM_WORD;

  return (
    <div
      className="cfg-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className={`cfg-modal ${modal === "delete" ? "is-delete-modal" : ""} ${
          modal === "edit" ? "is-edit-modal" : ""
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="cfg-modal-header">
          <div className="cfg-modal-title-group">
            <span className="cfg-modal-kicker">
              {modal === "edit" && "Identidad y contacto"}
              {modal === "avatar" && "Apariencia del perfil"}
              {modal === "banner" && "Portada del perfil"}
              {modal === "password" && "Seguridad de acceso"}
              {modal === "recovery" && "Restablecimiento"}
              {modal === "logout" && "Control de sesión"}
              {modal === "delete" && "Cierre definitivo de cuenta"}
            </span>
            <h3>
              {modal === "edit" && "Editar datos personales"}
              {modal === "avatar" && "Foto de perfil"}
              {modal === "banner" && "Banner de perfil"}
              {modal === "password" && "Cambiar contraseña"}
              {modal === "recovery" && "Recuperar contraseña"}
              {modal === "logout" && "Cerrar sesión"}
              {modal === "delete" && "Eliminar cuenta permanentemente"}
            </h3>
          </div>
          <button
            type="button"
            className="cfg-modal-close"
            onClick={onClose}
            aria-label="Cerrar modal"
          >
            <ProfileIcon name="x" size={18} />
          </button>
        </header>

        <div className="cfg-modal-body">
          {modal === "edit" && (
            <form className="cfg-modal-stack" onSubmit={handleEditSubmit}>
              <div className="cfg-edit-role-banner">
                <div className="cfg-edit-role-info">
                  <span className="cfg-edit-role-caption">Rol asignado</span>
                  <strong>{currentRole}</strong>
                </div>
                <span className="cfg-role-lock-tag">
                  <ProfileIcon name="shield" size={14} />
                  <span>Solo lectura</span>
                </span>
              </div>

              <label className="cfg-modal-field">
                <span>Nombre completo</span>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Tu nombre completo"
                  required
                />
              </label>

              <label className="cfg-modal-field">
                <span>Correo electrónico</span>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="correo@ejemplo.com"
                  required
                />
              </label>

              <label className="cfg-modal-field">
                <span>Número de teléfono</span>
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="+57 310 555 0194"
                />
              </label>

              <p className="cfg-modal-note">
                El rol de la cuenta lo administra el sistema y no puede modificarse desde este formulario.
              </p>

              <div className="cfg-modal-footer">
                <button
                  type="button"
                  className="cfg-btn-ghost"
                  onClick={onClose}
                >
                  Cancelar
                </button>
                <button type="submit" className="cfg-btn-save">
                  <ProfileIcon name="save" size={16} />
                  <span>Guardar cambios</span>
                </button>
              </div>
            </form>
          )}

          {modal === "avatar" && (
            <div className="cfg-modal-stack">
              <div className="cfg-modal-preview">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Vista previa de foto de perfil"
                    className="cfg-preview-avatar"
                  />
                ) : (
                  <div className="cfg-modal-placeholder cfg-preview-avatar">
                    <ProfileIcon name="camera" size={28} />
                  </div>
                )}
              </div>

              <label className="btn-add-more cfg-file-label">
                <ProfileIcon name="camera" size={16} />
                <span>Seleccionar imagen</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    readImageFile(e.target.files?.[0], setAvatarPreview)
                  }
                  hidden
                />
              </label>

              <div className="cfg-modal-footer">
                {userData?.avatar && (
                  <button
                    type="button"
                    className="cfg-btn-ghost"
                    onClick={onRemoveAvatar}
                  >
                    Restablecer defecto
                  </button>
                )}
                <button
                  type="button"
                  className="cfg-btn-ghost"
                  onClick={onClose}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="cfg-btn-save"
                  disabled={!avatarPreview}
                  onClick={() => onSaveAvatar(avatarPreview)}
                >
                  Guardar foto
                </button>
              </div>
            </div>
          )}

          {modal === "banner" && (
            <div className="cfg-modal-stack">
              <div className="cfg-modal-preview">
                {bannerPreview ? (
                  <img
                    src={bannerPreview}
                    alt="Vista previa del banner"
                    className="cfg-preview-banner"
                  />
                ) : (
                  <div className="cfg-modal-placeholder cfg-preview-banner">
                    <ProfileIcon name="camera" size={28} />
                  </div>
                )}
              </div>

              <label className="btn-add-more cfg-file-label">
                <ProfileIcon name="camera" size={16} />
                <span>Seleccionar banner</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    readImageFile(e.target.files?.[0], setBannerPreview)
                  }
                  hidden
                />
              </label>

              <div className="cfg-modal-footer">
                {userData?.banner && (
                  <button
                    type="button"
                    className="cfg-btn-ghost"
                    onClick={onRemoveBanner}
                  >
                    Restablecer defecto
                  </button>
                )}
                <button
                  type="button"
                  className="cfg-btn-ghost"
                  onClick={onClose}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="cfg-btn-save"
                  disabled={!bannerPreview}
                  onClick={() => onSaveBanner(bannerPreview)}
                >
                  Guardar banner
                </button>
              </div>
            </div>
          )}

          {modal === "password" && (
            <form className="cfg-modal-stack" onSubmit={handlePasswordSubmit}>
              <label className="cfg-modal-field">
                <span>Contraseña actual</span>
                <input
                  type={showPass ? "text" : "password"}
                  value={passForm.currentPassword}
                  onChange={(e) => {
                    setPassError("");
                    setPassForm((prev) => ({
                      ...prev,
                      currentPassword: e.target.value,
                    }));
                  }}
                  placeholder="••••••••"
                />
              </label>

              <label className="cfg-modal-field">
                <span>Nueva contraseña</span>
                <input
                  type={showPass ? "text" : "password"}
                  value={passForm.newPassword}
                  onChange={(e) => {
                    setPassError("");
                    setPassForm((prev) => ({
                      ...prev,
                      newPassword: e.target.value,
                    }));
                  }}
                  placeholder="Mínimo 6 caracteres"
                />
              </label>

              <label className="cfg-modal-field">
                <span>Confirmar nueva contraseña</span>
                <input
                  type={showPass ? "text" : "password"}
                  value={passForm.confirmPassword}
                  onChange={(e) => {
                    setPassError("");
                    setPassForm((prev) => ({
                      ...prev,
                      confirmPassword: e.target.value,
                    }));
                  }}
                  placeholder="Repite la nueva contraseña"
                />
              </label>

              <button
                type="button"
                className="cfg-btn-ghost cfg-toggle-vis"
                onClick={() => setShowPass((v) => !v)}
              >
                <ProfileIcon name={showPass ? "eyeOff" : "eye"} size={16} />
                <span>
                  {showPass ? "Ocultar contraseñas" : "Mostrar contraseñas"}
                </span>
              </button>

              {passError && <p className="cfg-modal-feedback">{passError}</p>}

              <div className="cfg-modal-footer">
                <button
                  type="button"
                  className="cfg-btn-ghost"
                  onClick={onClose}
                >
                  Cancelar
                </button>
                <button type="submit" className="cfg-btn-save">
                  Guardar contraseña
                </button>
              </div>
            </form>
          )}

          {modal === "recovery" && (
            <form className="cfg-modal-stack" onSubmit={handleRecoverySubmit}>
              <p className="cfg-modal-copy">
                Ingresa tu correo electrónico para recibir las instrucciones de
                recuperación de contraseña.
              </p>

              <label className="cfg-modal-field">
                <span>Correo electrónico</span>
                <input
                  type="email"
                  value={recoveryEmail}
                  onChange={(e) => {
                    setRecoverySent(false);
                    setRecoveryEmail(e.target.value);
                  }}
                  placeholder="correo@ejemplo.com"
                  required
                />
              </label>

              {recoverySent && (
                <p className="cfg-modal-success">
                  Instrucciones enviadas a {recoveryEmail}.
                </p>
              )}

              <div className="cfg-modal-footer">
                <button
                  type="button"
                  className="cfg-btn-ghost"
                  onClick={onClose}
                >
                  Cerrar
                </button>
                <button type="submit" className="cfg-btn-save">
                  Enviar recuperación
                </button>
              </div>
            </form>
          )}

          {modal === "logout" && (
            <div className="cfg-modal-stack">
              <p className="cfg-modal-copy">
                ¿Seguro que deseas cerrar tu sesión actual? Deberás volver a
                ingresar tus datos para acceder.
              </p>

              <div className="cfg-modal-footer">
                <button
                  type="button"
                  className="cfg-btn-ghost"
                  onClick={onClose}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="cfg-btn-save"
                  onClick={onConfirmLogout}
                >
                  <ProfileIcon name="logout" size={16} />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            </div>
          )}

          {modal === "delete" && (
            <div className="cfg-modal-stack">
              <div className="cfg-delete-callout">
                <div className="cfg-delete-callout-head">
                  <span className="cfg-delete-icon-badge" aria-hidden="true">
                    <ProfileIcon name="shield" size={18} />
                  </span>
                  <div>
                    <strong>Esta acción revoca el acceso de inmediato</strong>
                    <p>
                      Al cerrar la cuenta de <span>{userData?.email || "tu usuario"}</span>, perderás el acceso activo y la configuración guardada en este equipo.
                    </p>
                  </div>
                </div>

                <ul className="cfg-delete-impacts">
                  <li>Se cerrará la sesión en curso y se limpiarán los datos locales del perfil.</li>
                  <li>Las preferencias personalizadas y configuraciones asociadas no se recuperarán automáticamente.</li>
                  <li>Si necesitas volver a operar más adelante, deberás habilitar o registrar una cuenta nueva.</li>
                </ul>
              </div>

              <label className="cfg-delete-checkbox">
                <input
                  type="checkbox"
                  checked={deleteChecked}
                  onChange={(e) => setDeleteChecked(e.target.checked)}
                />
                <span>
                  Entiendo que esta operación es irreversible y que el acceso quedará inhabilitado.
                </span>
              </label>

              <label className="cfg-modal-field">
                <span>
                  Escribe <strong>{DELETE_CONFIRM_WORD}</strong> para confirmar
                </span>
                <input
                  type="text"
                  value={deletePhrase}
                  onChange={(e) => setDeletePhrase(e.target.value)}
                  placeholder={DELETE_CONFIRM_WORD}
                  autoComplete="off"
                />
              </label>

              <div className="cfg-modal-footer">
                <button
                  type="button"
                  className="cfg-btn-ghost"
                  onClick={onClose}
                >
                  Conservar cuenta
                </button>
                <button
                  type="button"
                  className="cfg-delete-confirm-btn"
                  disabled={!isDeleteReady}
                  onClick={onConfirmDelete}
                >
                  <ProfileIcon name="trash" size={16} />
                  <span>Confirmar cierre de cuenta</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}