import "./AuthTabs.css";

function AuthTabs({
  activeTab = "login",
  onTabChange,
  loginLabel = "Iniciar sesión",
  registerLabel = "Registrarse",
  ...props
}) {
  return (
    <div className="tab-container" {...props}>
      <button
        className={`tab-button ${activeTab === "login" ? "active" : "inactive"}`}
        type="button"
        onClick={() => onTabChange && onTabChange("login")}
      >
        {loginLabel}
      </button>
      <button
        className={`tab-button ${activeTab === "register" ? "active" : "inactive"}`}
        type="button"
        onClick={() => onTabChange && onTabChange("register")}
      >
        {registerLabel}
      </button>
    </div>
  );
}

export default AuthTabs;
