import { useSearchParams } from "react-router-dom";
import { FaChartPie, FaClipboardList, FaUserShield, FaPrint } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import Inventario from "./ComponentPanel/Inventario/Inventario.jsx";
import Pedidos from "./ComponentPanel/Pedidos/Pedidos.jsx"; 
import Permisos from "./ComponentPanel/Permisos/Permisos.jsx";
import Impresion from "./ComponentPanel/Impresion/Impresion.jsx";

import "./Panel.css";

const PANEL_TABS = [
  { id: "inventario", label: "Inventario", icon: <FaClipboardList size={18} /> },
  { id: "pedidos", label: "Pedidos", icon: <FaChartPie size={18} /> },
  { id: "permisos", label: "Permisos", icon: <FaUserShield size={18} /> },
  { id: "impresion", label: "Impresión", icon: <FaPrint size={18} /> }
];

export default function Panel() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeTab = searchParams.get("tab") || "inventario";

  const goToTab = (id) => {
    navigate(`?tab=${id}`);
  };

  return (
    <div className="panel-page-container">
      <div className="panel-inner-wrapper">
        
        {/* Cabecera limpia integrada al fondo */}
        <div className="panel-header-section">
          <div>
            <span className="panel-subtitle">Centro Operativo</span>
            <h1 className="panel-title">Panel de Administración</h1>
            <p className="panel-description">
              Control en tiempo real para la gestión de inventarios, despachos, permisos e impresión.
            </p>
          </div>
          <div className="panel-header-badge">
            <FaChartPie className="fa-spin" size={16} />
            <span>Jcasas POS</span>
          </div>
        </div>

        {/* Barra de pestañas para cambiar de vista */}
        <div className="panel-tabs">
          {PANEL_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`panel-tab ${activeTab === tab.id ? "panel-tab--active" : ""}`}
              onClick={() => goToTab(tab.id)}
              aria-pressed={activeTab === tab.id}
            >
              <span className="panel-tab-icon">{tab.icon}</span>
              <span className="panel-tab-label">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tarjeta contenedora de la pestaña activa */}
        <section className="panel-content-box">
          {activeTab === "inventario" && <Inventario />}
          {activeTab === "pedidos" && <Pedidos />}
          {activeTab === "permisos" && <Permisos />}
          {activeTab === "impresion" && <Impresion />}
        </section>
      </div>
    </div>
  );
}