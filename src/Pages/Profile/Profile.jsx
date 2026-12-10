import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useProfileState } from "../../Hooks/useProfileState";
import { useAuth } from "../../Hooks/UseAuth.js";
import { ProfileIcon } from "./components/ProfileIcons";
import ProfileMainSection from "./components/ProfileMainSection/ProfileMainSection";
import ProfileSecuritySection from "./components/ProfileSecuritySection/ProfileSecuritySection";
import ProfilePreferencesSection from "./components/ProfilePreferencesSection/ProfilePreferencesSection";
import ProfileModals from "./components/ProfileModals/ProfileModals";
import "./Profile.css";

const STORAGE_KEY = "jcasas_profile_v1";
const VALID_TABS = ["perfil", "seguridad", "preferencias"];

const DEFAULT_USER = {
  name: "",
  email: "",
  phone: "",
  role: "Cliente",
  avatar: null,
  banner: null,
};

function getRoleName(user) {
  if (user?.roles?.includes("administrador")) return "Administrador";
  if (user?.roles?.includes("cliente")) return "Cliente";
  return "Usuario";
}

function normalizeTab(raw) {
  if (raw === "notificaciones") return "preferencias";
  if (raw === "cuenta") return "seguridad";
  return VALID_TABS.includes(raw) ? raw : "perfil";
}

export default function Profile() {
  const location = useLocation();
  const hookState = useProfileState();
  const { user } = useAuth();

  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    } catch {
      return null;
    }
  })();

  const resolveExternalTab = () => {
    const fromState = location.state?.tab;
    const fromQuery = new URLSearchParams(location.search).get("tab");
    let fromStorage = null;
    try {
      fromStorage = JSON.parse(localStorage.getItem("cfg:section") || "null");
    } catch {
      fromStorage = null;
    }
    return normalizeTab(fromState || fromQuery || fromStorage || "perfil");
  };

  const [activeTab, setActiveTab] = useState(resolveExternalTab);

  useEffect(() => {
    setActiveTab(resolveExternalTab());
  }, [location.pathname, location.search, location.state]);

  useEffect(() => {
    const onTabChange = (event) => {
      if (event?.detail) {
        setActiveTab(normalizeTab(event.detail));
      }
    };
    window.addEventListener("cfg:tab-change", onTabChange);
    return () => window.removeEventListener("cfg:tab-change", onTabChange);
  }, []);

  const [userData, setUserData] = useState(() => ({
    ...DEFAULT_USER,
    ...(hookState.userData || {}),
    ...(saved?.userData || {}),
    ...(user ? {
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      role: getRoleName(user),
    } : {}),
  }));

  useEffect(() => {
    if (!user) return;
    setUserData((prev) => ({
      ...prev,
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      role: getRoleName(user),
    }));
  }, [user]);

  const [prefs, setPrefs] = useState(
    saved?.prefs ||
      hookState.prefs || {
        idioma: "es",
        moneda: "COP",
        hora: "12",
        inicio: "dashboard",
      }
  );

  const [notifs, setNotifs] = useState(
    saved?.notifs ||
      hookState.notifs || {
        orderAlerts: true,
        orderSound: true,
        orderCancelled: true,
        reservations: true,
        lowStock: true,
        emailWeekly: false,
      }
  );

  const [twoFactor, setTwoFactor] = useState(
    saved?.twoFactor ?? Boolean(hookState.twoFactor)
  );

  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  function showToast(msg, type = "ok") {
    const id = Date.now();
    setToast({ id, msg, type });
  }

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ userData, prefs, notifs, twoFactor })
      );
    } catch {
      // Ignorado si no hay acceso a localStorage
    }
  }, [userData, prefs, notifs, twoFactor]);

  function handleSaveProfile(updatedFields) {
    setUserData((prev) => {
      const next = { ...prev, ...updatedFields };
      hookState.setUserData?.(next);
      return next;
    });
    setModal(null);
    showToast("Información actualizada");
  }

  function handleSavePreferences({ prefs: nextPrefs, notifs: nextNotifs }) {
    setPrefs(nextPrefs);
    setNotifs(nextNotifs);
    showToast("Preferencias guardadas");
  }

  function handleToggleTwoFactor() {
    const next = !twoFactor;
    setTwoFactor(next);
    if (hookState.toggleTwoFactor) {
      hookState.toggleTwoFactor();
    }
    showToast(
      next
        ? "Verificación en dos pasos activada"
        : "Verificación en dos pasos desactivada"
    );
  }

  return (
    <div className="cfg">
      <div className="cfg-layout">
        <main className="cfg-panel" role="tabpanel" key={activeTab}>
          {activeTab === "perfil" && (
            <ProfileMainSection
              userData={userData}
              onOpenEdit={() => setModal("edit")}
              onOpenAvatar={() => setModal("avatar")}
              onOpenBanner={() => setModal("banner")}
            />
          )}

          {activeTab === "seguridad" && (
            <ProfileSecuritySection
              twoFactor={twoFactor}
              onToggleTwoFactor={handleToggleTwoFactor}
              onOpenPassword={() => setModal("password")}
              onOpenRecovery={() => setModal("recovery")}
              onOpenLogout={() => setModal("logout")}
              onOpenDelete={() => setModal("delete")}
            />
          )}

          {activeTab === "preferencias" && (
            <ProfilePreferencesSection
              prefs={prefs}
              notifs={notifs}
              onSavePreferences={handleSavePreferences}
            />
          )}
        </main>
      </div>

      <ProfileModals
        modal={modal}
        userData={userData}
        onClose={() => setModal(null)}
        onSaveProfile={handleSaveProfile}
        onSaveAvatar={(url) => {
          setUserData((prev) => ({ ...prev, avatar: url }));
          setModal(null);
          showToast("Foto de perfil actualizada");
        }}
        onRemoveAvatar={() => {
          setUserData((prev) => ({ ...prev, avatar: null }));
          setModal(null);
          showToast("Foto de perfil eliminada");
        }}
        onSaveBanner={(url) => {
          setUserData((prev) => ({ ...prev, banner: url }));
          setModal(null);
          showToast("Banner actualizado");
        }}
        onRemoveBanner={() => {
          setUserData((prev) => ({ ...prev, banner: null }));
          setModal(null);
          showToast("Banner eliminado");
        }}
        onSavePassword={() => {
          setModal(null);
          showToast("Contraseña actualizada");
        }}
        onSendRecovery={(email) => {
          showToast(`Recuperación enviada a ${email}`);
        }}
        onConfirmLogout={() => {
          setModal(null);
          hookState.notify?.("Sesión cerrada");
          showToast("Sesión cerrada");
        }}
        onConfirmDelete={() => {
          localStorage.removeItem(STORAGE_KEY);
          setUserData(DEFAULT_USER);
          setModal(null);
          showToast("Cuenta restablecida", "error");
        }}
      />

      {toast && (
        <div
          className={`cfg-toast ${toast.type === "error" ? "is-error" : ""}`}
          role="status"
          key={toast.id}
        >
          <ProfileIcon name="check" size={16} />
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
}
