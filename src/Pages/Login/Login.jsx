import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../Hooks/UseAuth.js";
import { Eye, EyeOff } from "lucide-react";
import Button from "../../Components/Button/Button.jsx";
import AuthTabs from "../../Components/Auth/AuthTabs/AuthTabs.jsx";
import RecuperarContrasena from "./RecuperarContrasena.jsx";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login } = useAuth();
  const destination = location.state?.from?.pathname ?? "/";
  const [email, setEmail] = useState(location.state?.registroExitoso ? location.state.email ?? "" : "");
  const [contrasena, setContrasena] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [shakeBtn, setShakeBtn] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={destination} replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await login(email.trim(), contrasena);
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message || "No fue posible iniciar sesión.");
      setShakeBtn(true);
      setTimeout(() => setShakeBtn(false), 500);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-form-section">
          <div className="form-wrapper">
            <header className="login-header">
              <img className="brand-logo" src="/src/assets/img/logo.png" alt="Logo Restaurante JCasas" />
              <h1 className="brand-title">JCasas</h1>
              <p className="brand-subtitle">Ingresa para pedir tus platos favoritos</p>
            </header>
            <AuthTabs activeTab="login" onTabChange={(tab) => tab === "register" && navigate("/registro")} />
            {location.state?.registroExitoso && (
              <p className="auth-feedback auth-feedback--success" role="status">
                Tu cuenta fue creada. Inicia sesión con tu correo y contraseña.
              </p>
            )}
            <form className="form-wrapper login-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="email-input">Correo electrónico</label>
                <div className="input-box">
                  <div className="input-content-left">
                    <img src="/src/assets/icons/mail.png" alt="" className="field-icon" />
                    <input id="email-input" type="email" className="input-field" placeholder="correo@ejemplo.com" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={250} autoComplete="username" autoCapitalize="none" spellCheck="false" required />
                  </div>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="password-input">Contraseña</label>
                <div className="input-box password-input-box">
                  <div className="input-content-left">
                    <img src="/src/assets/icons/icons8-candado-24.png" alt="" className="field-icon" />
                    <input id="password-input" type={mostrarContrasena ? "text" : "password"} className="input-field password-dots password-input" placeholder="••••••••" value={contrasena} onChange={(event) => setContrasena(event.target.value)} autoComplete="current-password" maxLength={128} required />
                  </div>
                  <button type="button" className="password-visibility-button" aria-label={mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"} aria-pressed={mostrarContrasena} onClick={() => setMostrarContrasena((visible) => !visible)}>
                    {mostrarContrasena ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                  </button>
                </div>
              </div>
              <div className="forgot-password-container">
                <button type="button" className="forgot-password-link" onClick={() => setIsModalOpen(true)}>¿Olvidaste tu contraseña?</button>
              </div>
              {error && <p className="auth-feedback auth-feedback--error" role="alert">{error}</p>}
              <Button type="submit" className={`btn-submit ${shakeBtn ? "btn-shake" : ""}`} disabled={isSubmitting}>
                {isSubmitting ? "Ingresando..." : "Ingresar"}
              </Button>
            </form>
          </div>
        </div>
        <div className="login-image-section">
          <img className="login-bg-image" src="/src/assets/img/imagen_registro.png" alt="Interior del Restaurante" />
        </div>
      </div>
      <RecuperarContrasena isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}

export default Login;
