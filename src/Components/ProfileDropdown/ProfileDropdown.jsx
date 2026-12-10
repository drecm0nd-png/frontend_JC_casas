import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../Hooks/UseAuth.js";
import "./ProfileDropdown.css";

function ProfileDropdown({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        !event.target.closest(".profile-wrapper-container")
      ) {
        onClose?.();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGoToProfile = () => {
    onClose?.();
    navigate("/perfil");
  };

  const nombre = user?.name || "Mi cuenta";
  const correo = user?.email || "";
  const inicial = nombre.trim().charAt(0).toLocaleUpperCase("es") || "U";
  const rol = user?.roles?.includes("administrador") ? "ADMINISTRADOR" : "CLIENTE";

  return (
    <div className="profile-dropdown" ref={dropdownRef}>
      <div className="profile-dropdown-header">
        <div className="profile-avatar-circle">
          <span>{inicial}</span>
        </div>
        <div className="profile-user-info">
          <p className="profile-user-name">{nombre}</p>
          <p className="profile-user-email">{correo}</p>
          <span className="profile-role-badge">{rol}</span>
        </div>
      </div>

      <div className="profile-dropdown-footer">
        <button
          type="button"
          className="profile-full-link"
          onClick={handleGoToProfile}
        >
          Ver perfil
        </button>
      </div>
    </div>
  );
}

export default ProfileDropdown;
