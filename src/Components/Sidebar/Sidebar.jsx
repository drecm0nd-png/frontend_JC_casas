import { useEffect, useRef } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import {
  FaUserGroup,
  FaUtensils,
  FaChartPie,
  FaCartShopping,
  FaGear,
  FaLock,
  FaArrowRightToBracket,
  FaHouse,
} from "react-icons/fa6";
import { useAuth } from "../../Hooks/UseAuth.js";
import Logo from "../../assets/img/logo.png";
import "./Sidebar.css";

export default function Sidebar({ isOpen, onClose }) {
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  const isAuthRoute = pathname === "/login" || pathname === "/registro";
  const sidebarRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event) => {
      if (window.innerWidth > 959) return;
      const target = event.target;
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(target) &&
        !target.closest(".home-sidebar-arrow-btn")
      ) {
        if (onClose) onClose();
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [isOpen, onClose]);

  const handleLinkClick = () => {
    if (onClose) onClose();
  };

  return (
    <aside ref={sidebarRef} className="app-sidebar">
      <Link
        to="/"
        className="sidebar-brand"
        title="Inicio"
        aria-label="Inicio"
        onClick={handleLinkClick}
      >
        <img src={Logo} alt="Logo JC Casas" className="sidebar-logo-img" />
        <span className="sidebar-mobile-home-icon" aria-hidden="true">
          <FaHouse size={20} />
        </span>
      </Link>

      {isAuthenticated ? (
        <nav className="sidebar-nav">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={handleLinkClick}
            end
          >
            <FaUserGroup size={20} />
            <span>Inicio</span>
          </NavLink>

          <NavLink
            to="/menu"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={handleLinkClick}
          >
            <FaUtensils size={20} />
            <span>Menú</span>
          </NavLink>

          <NavLink
            to="/panel"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={handleLinkClick}
          >
            <FaChartPie size={20} />
            <span>Panel</span>
          </NavLink>

          <NavLink
            to="/car"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={handleLinkClick}
          >
            <FaCartShopping size={20} />
            <span>Carrito</span>
          </NavLink>
        </nav>
      ) : (
        <div className="sidebar-nav">
          <div className="sidebar-locked-box" role="status">
            <div className="sidebar-locked-icon" aria-hidden="true">
              <FaLock size={18} />
            </div>
            <p className="sidebar-locked-text">
              Para acceder a la navegación completa del sistema primero debes
              iniciar sesión.
            </p>
            <Link
              to="/login"
              className="sidebar-locked-btn"
              onClick={handleLinkClick}
            >
              <FaArrowRightToBracket size={14} />
              <span>Iniciar sesión</span>
            </Link>
          </div>

          <NavLink
            to="/login"
            className={({ isActive }) =>
              `sidebar-link sidebar-compact-link sidebar-login-link ${
                isActive || isAuthRoute ? "active" : ""
              }`
            }
            title="Iniciar sesión"
            aria-label="Iniciar sesión"
            onClick={handleLinkClick}
          >
            <FaArrowRightToBracket size={20} />
            <span>Iniciar sesión</span>
          </NavLink>
        </div>
      )}

      {isAuthenticated && (
        <div className="sidebar-footer">
          <NavLink
            to="/configuracion"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={handleLinkClick}
          >
            <FaGear size={20} />
            <span>Configuración</span>
          </NavLink>
        </div>
      )}
    </aside>
  );
}