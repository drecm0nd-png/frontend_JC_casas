import { useEffect, useState } from "react";
import SectionCard from "../../../../Components/SectionCard/SectionCard";
import { ProfileIcon, ProfileSectionHead } from "../ProfileIcons";
import "./ProfileMainSection.css";

const LIGHT_BANNER_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" preserveAspectRatio="none">
  <defs>
    <linearGradient id="lightCafeBanner" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f5ead8"/>
      <stop offset="55%" stop-color="#e5cfb0"/>
      <stop offset="100%" stop-color="#c89b6e"/>
    </linearGradient>
    <pattern id="lightCafeGrid" width="44" height="44" patternUnits="userSpaceOnUse">
      <path d="M 44 0 L 0 0 0 44" fill="none" stroke="rgba(110, 64, 32, 0.12)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="320" fill="url(#lightCafeBanner)"/>
  <rect width="1200" height="320" fill="url(#lightCafeGrid)"/>
  <circle cx="1010" cy="72" r="145" fill="rgba(138, 82, 42, 0.16)"/>
  <circle cx="230" cy="255" r="115" fill="rgba(248, 240, 226, 0.45)"/>
</svg>
`)}`;

const DARK_BANNER_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" preserveAspectRatio="none">
  <defs>
    <linearGradient id="darkBeigeCafeBanner" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3a2315"/>
      <stop offset="52%" stop-color="#5c3923"/>
      <stop offset="100%" stop-color="#8c5a37"/>
    </linearGradient>
    <pattern id="darkBeigeCafeGrid" width="44" height="44" patternUnits="userSpaceOnUse">
      <path d="M 44 0 L 0 0 0 44" fill="none" stroke="rgba(232, 207, 169, 0.12)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="320" fill="url(#darkBeigeCafeBanner)"/>
  <rect width="1200" height="320" fill="url(#darkBeigeCafeGrid)"/>
  <circle cx="1010" cy="72" r="145" fill="rgba(224, 184, 134, 0.2)"/>
  <circle cx="230" cy="255" r="115" fill="rgba(245, 227, 198, 0.14)"/>
</svg>
`)}`;

const LIGHT_AVATAR_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <rect width="200" height="200" rx="100" fill="#f5ead8"/>
  <circle cx="100" cy="100" r="88" fill="none" stroke="#8a522a" stroke-width="4" stroke-opacity="0.35"/>
  <circle cx="100" cy="75" r="33" fill="#8a522a"/>
  <path d="M36 176c9-31 34-49 64-49s55 18 64 49" fill="#4f2e17"/>
</svg>
`)}`;

const DARK_AVATAR_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <rect width="200" height="200" rx="100" fill="#4b2e1c"/>
  <circle cx="100" cy="100" r="88" fill="none" stroke="#e8cfa9" stroke-width="4" stroke-opacity="0.45"/>
  <circle cx="100" cy="75" r="33" fill="#d9a66c"/>
  <path d="M36 176c9-31 34-49 64-49s55 18 64 49" fill="#e8cfa9"/>
</svg>
`)}`;

function detectDarkMode() {
  if (typeof document === "undefined") return false;
  const root = document.documentElement;
  const body = document.body;
  return (
    root.getAttribute("data-theme") === "dark" ||
    body?.getAttribute("data-theme") === "dark" ||
    root.classList.contains("dark") ||
    root.classList.contains("dark-theme") ||
    root.classList.contains("theme-dark") ||
    body?.classList.contains("dark") ||
    body?.classList.contains("dark-theme") ||
    body?.classList.contains("theme-dark") ||
    Boolean(document.querySelector(".cfg.is-dark"))
  );
}

export default function ProfileMainSection({
  userData,
  onOpenEdit,
  onOpenAvatar,
  onOpenBanner,
}) {
  const [isDark, setIsDark] = useState(detectDarkMode);

  useEffect(() => {
    const updateTheme = () => setIsDark(detectDarkMode());
    updateTheme();

    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    if (document.body) {
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ["class", "data-theme"],
      });
    }

    return () => observer.disconnect();
  }, []);

  const name = userData?.name || "Camila Herrera";
  const email = userData?.email || "camila.herrera@correo.com";
  const phone = userData?.phone || "+57 312 480 9210";
  const role = userData?.role || "Operadora";

  const bannerSrc =
    userData?.banner || (isDark ? DARK_BANNER_SVG : LIGHT_BANNER_SVG);
  const avatarSrc =
    userData?.avatar || (isDark ? DARK_AVATAR_SVG : LIGHT_AVATAR_SVG);

  return (
    <section className="cfg-section cfg-profile-section" aria-label="Perfil">
      <ProfileSectionHead
        title="Perfil"
        desc="Visualiza y edita el banner, la foto y los datos de la cuenta."
      />

      <div className="cfg-profile-stack">
        <SectionCard
          title="Banner y foto de perfil"
          className="cfg-media-card"
          action={
            <div className="cfg-inline-actions">
              <button
                type="button"
                className="cfg-btn-ghost"
                onClick={onOpenBanner}
              >
                <ProfileIcon name="camera" size={16} />
                <span>Editar banner</span>
              </button>
              <button
                type="button"
                className="btn-add-more"
                onClick={onOpenAvatar}
              >
                <ProfileIcon name="camera" size={16} />
                <span>Editar foto</span>
              </button>
            </div>
          }
        >
          <div className="cfg-cover-stage">
            <div
              className="cfg-banner-box"
              role="button"
              tabIndex={0}
              aria-label="Cambiar imagen de banner"
              onClick={onOpenBanner}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpenBanner();
                }
              }}
            >
              <img
                src={bannerSrc}
                alt="Banner de perfil"
                className="cfg-banner-img"
              />
            </div>

            <div className="cfg-overlay-identity">
              <div
                className="cfg-avatar-trigger"
                role="button"
                tabIndex={0}
                aria-label="Cambiar foto de perfil"
                onClick={onOpenAvatar}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onOpenAvatar();
                  }
                }}
              >
                <img
                  src={avatarSrc}
                  alt="Foto de perfil"
                  className="cfg-avatar-img"
                />
                <span className="cfg-avatar-badge" aria-hidden="true">
                  <ProfileIcon name="camera" size={14} />
                </span>
              </div>

              <div className="cfg-avatar-meta">
                <strong>{name}</strong>
                <span>{role}</span>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Información del usuario"
          variant="subcard"
          className="cfg-info-card"
          action={
            <button
              type="button"
              className="btn-add-more"
              onClick={onOpenEdit}
            >
              <ProfileIcon name="edit" size={16} />
              <span>Editar</span>
            </button>
          }
        >
          <div className="cfg-info-grid">
            <div className="cfg-info-tile is-featured">
              <span className="cfg-info-label">Nombre</span>
              <strong className="cfg-info-value is-primary-value">{name}</strong>
              <span className="cfg-info-hint">Identidad visible en la cuenta</span>
            </div>

            <div className="cfg-info-tile is-featured">
              <span className="cfg-info-label">Rol</span>
              <span className="cfg-role-pill">{role}</span>
              <span className="cfg-info-hint">Nivel de acceso asignado</span>
            </div>

            <div className="cfg-info-tile">
              <span className="cfg-info-label">Correo</span>
              <strong className="cfg-info-value">{email}</strong>
              <span className="cfg-info-hint">Correo principal de contacto</span>
            </div>

            <div className="cfg-info-tile">
              <span className="cfg-info-label">Número</span>
              <strong className="cfg-info-value">{phone}</strong>
              <span className="cfg-info-hint">Teléfono de contacto directo</span>
            </div>
          </div>
        </SectionCard>
      </div>
    </section>
  );
}