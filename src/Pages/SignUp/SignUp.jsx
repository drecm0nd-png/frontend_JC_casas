import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../Hooks/UseAuth.js";
import AuthTabs from "../../Components/Auth/AuthTabs/AuthTabs.jsx";
import "./SignUp.css";

function SignUp() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [aceptado, setAceptado] = useState(false);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [nombres, setNombres] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [email, setEmail] = useState("");
  const [telefonoPrefijo, setTelefonoPrefijo] = useState("");
  const [telefonoCentro, setTelefonoCentro] = useState("");
  const [telefonoNumero, setTelefonoNumero] = useState("");
  const [password, setPassword] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const digitosPassword = password.length;
  const fuerzaPassword = digitosPassword >= 20 ? 3 : digitosPassword >= 15 ? 2 : digitosPassword > 0 ? 1 : 0;
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (password !== confirmacion) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    const telefonoNacional = `${telefonoPrefijo}${telefonoCentro}${telefonoNumero}`;
    if (telefonoNacional.length !== 10) {
      setError("Completa el teléfono con 3, 3 y 4 dígitos.");
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        email: email.trim(),
        password,
        telefono: telefonoNacional,
      });
      navigate("/login", {
        replace: true,
        state: {
          registroExitoso: true,
          email: email.trim(),
        },
      });
    } catch (requestError) {
      setError(requestError.message || "No fue posible crear la cuenta.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtrarDigitos = (value, limite) => value.replace(/\D/g, "").slice(0, limite);

  return (
    <div className="signup-container">
      <div className="signup-card">
        <div className="signup-form-section">
          <div className="signup-form-wrapper">
            <header className="signup-header">
              <img className="signup-logo" src="/src/assets/img/logo_restaurante.png" alt="Logo Restaurante JCasas" />
              <h1 className="brand-title">JCasas</h1>
              <p className="brand-subtitle">Crea tu cuenta para hacer pedidos</p>
            </header>

            <AuthTabs activeTab="register" onTabChange={(tab) => tab === "login" && navigate("/login")} />

            <form className="signup-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="register-nombres">Nombres</label>
                  <div className="input-box">
                    <input id="register-nombres" type="text" className="input-field" placeholder="María José" value={nombres} onChange={(event) => setNombres(event.target.value)} maxLength={60} autoComplete="given-name" autoCapitalize="words" required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="register-apellidos">Apellidos</label>
                  <div className="input-box">
                    <input id="register-apellidos" type="text" className="input-field" placeholder="Pérez García" value={apellidos} onChange={(event) => setApellidos(event.target.value)} maxLength={60} autoComplete="family-name" autoCapitalize="words" required />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="register-email">Correo electrónico</label>
                <div className="input-box">
                  <img src="/src/assets/icons/mail.png" alt="" className="field-icon" />
                  <input id="register-email" type="email" className="input-field" placeholder="correo@ejemplo.com" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={250} autoComplete="email" autoCapitalize="none" spellCheck="false" required />
                </div>
              </div>

              <fieldset className="form-group phone-fieldset">
                <legend className="form-label">Teléfono</legend>
                <div className="phone-segments" aria-label="Teléfono dividido en tres grupos de dígitos">
                  <input aria-label="Primeros tres dígitos del teléfono" type="tel" className="phone-segment phone-segment--prefix" placeholder="3xx" value={telefonoPrefijo} onChange={(event) => setTelefonoPrefijo(filtrarDigitos(event.target.value, 3))} inputMode="numeric" autoComplete="off" maxLength={3} required />
                  <input aria-label="Siguientes tres dígitos del teléfono" type="tel" className="phone-segment phone-segment--middle" placeholder="2xx" value={telefonoCentro} onChange={(event) => setTelefonoCentro(filtrarDigitos(event.target.value, 3))} inputMode="numeric" autoComplete="off" maxLength={3} required />
                  <input aria-label="Últimos cuatro dígitos del teléfono" type="tel" className="phone-segment phone-segment--number" placeholder="4xxx" value={telefonoNumero} onChange={(event) => setTelefonoNumero(filtrarDigitos(event.target.value, 4))} inputMode="numeric" autoComplete="off" maxLength={4} required />
                </div>
              </fieldset>

              <div className="form-group">
                <label className="form-label" htmlFor="register-password">Contraseña</label>
                <div className="input-box password-input-box">
                  <img src="/src/assets/icons/icons8-candado-24.png" alt="" className="field-icon" />
                  <input id="register-password" type={mostrarPassword ? "text" : "password"} className="input-field password-input" placeholder="•••••••••••••••" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={15} maxLength={128} required />
                  <button type="button" className="password-visibility-button" onClick={() => setMostrarPassword((visible) => !visible)} aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"} aria-pressed={mostrarPassword}>
                    {mostrarPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                  </button>
                </div>
                <div className="password-strength" role="meter" aria-label="Longitud de contraseña" aria-valuemin={0} aria-valuemax={3} aria-valuenow={fuerzaPassword} aria-valuetext={`Nivel ${fuerzaPassword} de 3`}>
                  <span className={fuerzaPassword >= 1 ? "is-active" : ""} />
                  <span className={fuerzaPassword >= 2 ? "is-active" : ""} />
                  <span className={fuerzaPassword >= 3 ? "is-active" : ""} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="register-password-confirm">Confirma tu contraseña</label>
                <div className="input-box password-input-box">
                  <img src="/src/assets/icons/icons8-candado-24.png" alt="" className="field-icon" />
                  <input id="register-password-confirm" type={mostrarConfirmacion ? "text" : "password"} className="input-field password-input" placeholder="•••••••••••••••" value={confirmacion} onChange={(event) => setConfirmacion(event.target.value)} autoComplete="new-password" maxLength={128} required />
                  <button type="button" className="password-visibility-button" onClick={() => setMostrarConfirmacion((visible) => !visible)} aria-label={mostrarConfirmacion ? "Ocultar confirmación" : "Mostrar confirmación"} aria-pressed={mostrarConfirmacion}>
                    {mostrarConfirmacion ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                  </button>
                </div>
                {confirmacion && password !== confirmacion && <span className="field-help field-help--error">Las contraseñas no coinciden.</span>}
              </div>

              <div className="terms-container">
                <label className="checkbox-label">
                  <input type="checkbox" className="checkbox-input" checked={aceptado} onChange={(event) => setAceptado(event.target.checked)} />
                  <span className="checkbox-text">Acepto los <button type="button" className="link-btn-terms" onClick={() => setMostrarModal(true)}>términos y condiciones</button></span>
                </label>
              </div>

              {error && <p className="auth-feedback auth-feedback--error" role="alert">{error}</p>}
              <button type="submit" className="btn-submit" disabled={!aceptado || isSubmitting}>
                {isSubmitting ? "Creando cuenta..." : "Crear cuenta"}
              </button>
            </form>
          </div>
        </div>
        <div className="signup-image-section">
          <img className="signup-bg-image" src="/src/assets/img/imagen_registro.png" alt="Interior del Restaurante" />
        </div>
      </div>

      {mostrarModal && (
        <div className="modal-overlay" onClick={() => setMostrarModal(false)}>
          <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="terms-modal-title" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-header-titles">
                <span className="modal-badge">JCasas Restaurante</span>
                <h3 id="terms-modal-title">Términos y Condiciones</h3>
              </div>
              <button type="button" className="close-btn" aria-label="Cerrar términos y condiciones" onClick={() => setMostrarModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="terms-item"><h4>1. Horarios de Servicio y Pedidos</h4><p>Los pedidos solo se recibirán y procesarán dentro del horario operativo del restaurante (7:00 a.m. a 4:30 p.m.).</p></div>
              <div className="terms-item"><h4>2. Estructura del Pedido</h4><p>Todo almuerzo solicitado debe estar compuesto obligatoriamente por un (1) principio, una (1) proteína y un (1) acompañamiento. Los ingredientes adicionales solo podrán agregarse a un pedido base.</p></div>
              <div className="terms-item"><h4>3. Precios y Tarifas de Domicilio</h4><p>El valor del almuerzo en el local es de $13.000 COP y a domicilio de $14.500 COP (incluyendo la tarifa de domicilio de $1.500 COP).</p></div>
              <div className="terms-item"><h4>4. Disponibilidad de Menú</h4><p>Los almuerzos y sus ingredientes están sujetos a la disponibilidad de inventario en tiempo real dentro del restaurante.</p></div>
              <div className="terms-item"><h4>5. Protección de Datos</h4><p>Los datos personales registrados (nombres, apellidos, teléfono y correo) serán utilizados para gestionar y procesar los pedidos.</p></div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-modal-cancel" onClick={() => setMostrarModal(false)}>Cerrar</button>
              <button type="button" className="btn-modal-accept" onClick={() => { setAceptado(true); setMostrarModal(false); }}>Aceptar términos</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SignUp;
