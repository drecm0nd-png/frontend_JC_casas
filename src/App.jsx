import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./Hooks/UseAuth.js";
import Sidebar from "./Components/Sidebar/Sidebar";
import Header from "./Components/Header/Header";
import Footer from "./Components/Footer/Footer";
import AppRoutes from "./Routes/AppRoutes";

const PUBLIC_UNAUTH_ROUTES = new Set([
  "/",
  "/inicio",
  "/configuracion",
  "/config",
  "/login",
  "/registro",
]);

export default function App() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const isAuthPage = pathname === "/login" || pathname === "/registro";

  const [sidebarHovered, setSidebarHovered] = useState(false);
  const [welcomeVisible, setWelcomeVisible] = useState(!isAuthenticated);

  // Cierra el sidebar automáticamente al cambiar de ruta
  useEffect(() => {
    setSidebarHovered(false);
  }, [pathname]);

  const openSidebar = () => setSidebarHovered(true);
  const closeSidebar = () => setSidebarHovered(false);

  const handleWelcomeClose = () => setWelcomeVisible(false);

  // Protección de rutas privadas
  useEffect(() => {
    if (!isAuthenticated && !PUBLIC_UNAUTH_ROUTES.has(pathname)) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, pathname, navigate]);

  // Sincronización global del modo oscuro
  useEffect(() => {
    try {
      const raw = localStorage.getItem("jcasas:config_state");
      const saved = raw ? JSON.parse(raw) : {};
      const root = document.documentElement;
      if (saved.darkMode) {
        root.setAttribute("data-theme", "dark");
        root.classList.add("dark-mode");
      } else {
        root.removeAttribute("data-theme");
        root.classList.remove("dark-mode");
      }
    } catch {
      // Ignorado
    }
  }, []);

  return (
    <div
      className={`app-with-sidebar${
        isAuthPage ? " app-with-sidebar--auth" : ""
      }${sidebarHovered ? " is-sidebar-open" : ""}${
        welcomeVisible ? " welcome-visible" : ""
      }`}
    >
      {/* Zona invisible en el borde izquierdo para activar al pasar el mouse */}
      <div
        className="sidebar-edge-trigger"
        onMouseEnter={openSidebar}
        onClick={openSidebar}
        aria-hidden="true"
      />

      {/* Pestaña semicircular café oscuro pegada al borde izquierdo */}
      <button
        type="button"
        className="home-sidebar-arrow-btn"
        aria-label={
          sidebarHovered ? "Ocultar menú lateral" : "Mostrar menú lateral"
        }
        onClick={() => setSidebarHovered((prev) => !prev)}
      >
        {sidebarHovered ? "‹" : "›"}
      </button>

      {/* Cajón lateral único */}
      <div
        className={`home-sidebar-drawer${
          sidebarHovered ? " is-open" : " is-collapsed"
        }`}
        onMouseLeave={closeSidebar}
      >
        <div
          className="sidebar-backdrop"
          onClick={closeSidebar}
          aria-hidden="true"
        />
        <Sidebar isDrawerOpen={sidebarHovered} onClose={closeSidebar} />
      </div>

      <main className="app-main-content">
        {!isAuthPage && <Header />}

        <div className="app-page-wrapper">
          <AppRoutes
            welcomeVisible={welcomeVisible}
            onWelcomeClose={handleWelcomeClose}
          />
        </div>

        {!isAuthPage && <Footer />}
      </main>
    </div>
  );
}