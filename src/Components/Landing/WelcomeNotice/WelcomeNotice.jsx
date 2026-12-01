import { useEffect, useState } from "react";
import { FaUtensils } from "react-icons/fa6";
import { FaCheckCircle } from "react-icons/fa";
import "./WelcomeNotice.css";

export default function WelcomeNotice() {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState("intro");

  useEffect(() => {
    const timer = setTimeout(() => {
      setPhase("done");
    }, 1500);
    const closeTimer = setTimeout(() => {
      setVisible(false);
    }, 3000);
    return () => {
      clearTimeout(timer);
      clearTimeout(closeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="lp-welcome-backdrop">
      <div className={`lp-welcome-card ${phase === "done" ? "lp-welcome-card--done" : ""}`}>
        <div className="lp-welcome-icon">
          <FaUtensils size={34} />
        </div>
        <h2 className="lp-welcome-title">
          {phase === "intro" ? "¡Bienvenido a JC Casas!" : "¡Listo para pedir!"}
        </h2>
        <p className="lp-welcome-sub">
          {phase === "intro"
            ? "Tu comida casera está aquí. ¡Prepárate para elegir tu plato!"
            : "Todo listo. Explora el menú y arma tu almuerzo."}
        </p>
        {phase === "done" && (
          <div className="lp-welcome-ok">
            <FaCheckCircle size={16} /> Cargado
          </div>
        )}
        <button
          type="button"
          className="lp-welcome-close"
          aria-label="Cerrar aviso de bienvenida"
          onClick={() => setVisible(false)}
        >
          ×
        </button>
      </div>
    </div>
  );
}
