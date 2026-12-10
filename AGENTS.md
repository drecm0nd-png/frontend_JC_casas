## Developer Commands

- `npm run dev` — starts Vite dev server
- `npm run build` — production build (Vite)
- `npm run lint` — `eslint .` (flat config in `eslint.config.js`; `dist` ignored). Baseline lint errors already exist in `src/` — do not introduce new ones.
- `npm run preview` — locally preview the production build
- No tests, no typecheck, no `.env` required. `node_modules/` present.

## Architecture & Routing

- Chain: `index.html` → `src/main.jsx` (`BrowserRouter` → `AuthProvider` → `App`) → `src/App.jsx` → `src/Routes/AppRoutes.jsx`.
- `App.jsx` is the root shell: renders `Sidebar` + `Header` + `Footer` + routes (except landing `/`).
- Landing `/`: no Sidebar/Header/Footer. On `/login` and `/registro`: Header/Footer hidden; Sidebar is a collapsible drawer.
- **Global guard** in `App.jsx:29-37`: unauthenticated + route not in `PUBLIC_UNAUTH_ROUTES` (`/`, `/inicio`, `/configuracion`, `/config`, `/login`, `/registro`) → redirects to `/`. So `/menu`, `/car`, `/pedidos`, `/perfil` require auth even without `ProtectedRoute`.
- `ProtectedRoute` additionally guards `/dashboard` (unauth → `/login`).
- Panel `/panel`: single route driven by `?tab=inventario|pedidos|permisos|impresion` (`src/Pages/Panel/Panel.jsx:12`, default `inventario`).
- `*` catch-all → 404 "Página no encontrada".

## State & Data

- Auth local integrada con Django: `src/Services/Api.js`, `AuthService.js`, `UserService.js` llaman `/api/v1`; Vite proxy usa `VITE_BACKEND_URL`. Registro crea la cuenta y redirige a `/login`; la persona debe autenticarse por separado.
- `AuthProvider` conserva access/refresh únicamente en `sessionStorage`, rota refresh al restaurar la sesión y consulta `/usuarios/me`. `Api.js` también intenta renovar una vez ante `401` en rutas protegidas. Nunca persistir contraseñas en navegador. Google Auth no forma parte del flujo.
- `useAuth` (`src/Hooks/UseAuth.js`) lanza error si se usa fuera de `AuthProvider`.
- Carro state (`src/Hooks/useCarState.js`): fully hardcoded (`INITIAL_ITEMS`, `INITIAL_PENDING`, `INITIAL_HISTORY`); does not sync with backend or LunchBuilder. Payment confirmation/cancellation use `alert()`.
- localStorage persistence:
  - Theme/config under `jcasas:config_state` (`src/Hooks/useConfigState.js`, aliased as `useSettings`). Applied via `dark-mode` class + `data-theme` on `<html>` in `App.jsx:39-54` and `useConfigState` effect. Note `index.html:12` also reads a separate `theme` key on load.
  - Profile tabs under `cfg:section` (`src/Hooks/useProfileState.js:90`). Also `cfg:userData`, `cfg:twoFactor`, `cfg:sessions`, `cfg:notifs`, `cfg:prefs`.
- Menu duplication: option data is defined in three places — `src/Pages/Menu/Menu.jsx`, `src/Components/LunchBuilder/LunchBuilder.jsx`, and `src/Hooks/useMenuState.js` — keep them in sync manually.

## Assets & Gotchas

- `Login` and `SignUp` use literal `/src/assets/...` paths (no `import`). Vite does **not** hash these → **404 in production** outside of dev. Prefer proper `import` or files under `public/`.
- `index.html:6` references `/favicon.svg` (missing) and loads Roboto via Google Fonts (requires network at runtime). Google Fonts y Google Maps son usos visuales/funcionales independientes del inicio de sesión.

## Usuarios y autenticación: continuidad 2026-12

- Estado, archivos principales y pendientes de la próxima sesión: `docs/usuarios-autenticacion.md`.
- Backend hermano: `../JCasas_bd`. Contratos y configuración compartida en `../JCasas_bd/docs/integracion-frontend.md`; contrato detallado en `../JCasas_bd/docs/api.md`.
- En desarrollo, `VITE_API_URL` vacío usa `/api/v1` a través del proxy Vite y `VITE_BACKEND_URL` apunta al backend (por defecto `http://127.0.0.1:8000`).
- Flujo vigente: registro con nombres, apellidos, correo, contraseña y teléfono obligatorio; el teléfono se muestra `3 / 3 / 4` y se envían 10 dígitos concatenados sin `+57`. Contraseñas nuevas requieren 15 caracteres y confirmación. Al terminar, registro va a `/login`, prellena el correo y no crea una sesión.
- Login local entrega JWT. `AuthProvider` conserva access/refresh en `sessionStorage`, restaura sesión con refresh y carga `/usuarios/me`. No persistir contraseñas.
- El desplegable de perfil muestra el nombre, correo e inicial del usuario autenticado; solo mantiene el botón “Ver perfil”, que lleva a `/perfil`. El perfil consume del usuario autenticado nombre, correo, teléfono y rol. La foto/banner y preferencias siguen siendo locales.
- Las acciones de editar datos, cambiar correo/contraseña, preferencias, recuperar contraseña, 2FA, sesiones y eliminación de cuenta aún no están integradas de punta a punta. Aunque hay funciones en `src/Services/UserService.js`, hay que conectarlas a UI y revisar respuestas/errores. El cierre de sesión en el modal del perfil también debe invocar `logout()` real.
- Próxima sesión: (1) comprobar con `showmigrations usuarios` y aplicar migraciones pendientes en la base de desarrollo; (2) verificar registro → login requerido → sesión y perfil del usuario real; (3) conectar edición de nombre/teléfono, correo con contraseña actual, y cambio de contraseña con invalidación/renovación de sesión; (4) conectar preferencias a `/usuarios/me/preferencias`; (5) decidir/implementar recuperación de contraseña en backend y frontend; (6) retirar o etiquetar controles de perfil que todavía sean simulados; (7) revisar pruebas de seguridad, throttling, CORS, expiración/rotación JWT y comportamiento de errores.
- Google Sign-In/Sign-Up se retiró por decisión del usuario. No volver a agregar OAuth, botones ni variables de Google hasta solicitud explícita.



# REGLAS OBLIGATORIAS DE FRONTEND - RESTAURANTE JC CASAS

Eres un desarrollador Frontend experto trabajando en el proyecto React de **Restaurante JC Casas**. Antes de crear o modificar cualquier archivo `.jsx` o `.css`, debes cumplir estrictamente estas reglas:

## 1. Lectura Previa Obligatoria
- Antes de escribir CSS o componentes nuevos, lee siempre `src/styles/variables.css` y un componente hermano existente para mantener coherencia visual y estructural.
- **PROHIBIDO** recortar archivos con comentarios como `// ... resto del código` o `/* ... */`. Cuando edites un archivo existente, entrega siempre el código completo sin eliminar clases ni importaciones previas.

## 2. Sistema de Diseño y Variables CSS (Prohibido Hardcodear)
- Importa siempre las variables globales en la primera línea de cada hoja de estilos de componente: `@import "../../Styles/Variables.css";` (ajusta la ruta relativa según la carpeta).
- **NUNCA** uses colores hexadecimales directos (`#fff`, `#2b2b2b`, `#bd732f`, etc.) cuando exista una variable global. Usa exclusivamente los tokens de `src/styles/variables.css`:
  - **Fondo general:** `var(--color-background)`
  - **Superficies blancas / Modales:** `var(--color-auth-surface)`
  - **Tarjetas principales y contenedores:** `var(--color-card)`
  - **Botón principal y pestañas activas:** `var(--color-button-primary)`
  - **Hover de botón principal:** `var(--color-auth-button)`
  - **Acentos y detalles:** `var(--color-accent)`
  - **Encabezados, subheaders e iconos de cierre:** `var(--color-header)`
  - **Texto principal:** `var(--color-text)` (y `var(--color-auth-text)` en formularios)
  - **Bordes y divisores:** `var(--color-stroke)`
  - **Tipografía:** `var(--font-family-base)`
  - **Pesos:** `var(--font-weight-light)`, `var(--font-weight-regular)`, `var(--font-weight-medium)`, `var(--font-weight-bold)`
  - **Tamaños de fuente:** `var(--font-size-hero)`, `var(--font-size-section-title)`, `var(--font-size-subtitle)`, `var(--font-size-card-title)`, `var(--font-size-lead)`, `var(--font-size-body)`, `var(--font-size-small)`, `var(--font-size-caption)`
  - **Espaciados:** `var(--page-padding)` y `var(--component-gap)`

## 3. Estándar de Componentes React y UI
- **Arquitectura:** Componentes funcionales en `.jsx` acompañados de su hoja de estilos `.css` al lado (`import "./NombreComponente.css";`). No usar Tailwind ni styled-components.
- **Tarjetas y Contenedores:** Fondo `var(--color-card)` o `var(--color-auth-surface)`, bordes `1px solid var(--color-stroke)` y esquinas redondeadas (`1rem` a `1.5rem`).
- **Modales:** Overlay con `background-color: rgba(58, 31, 0, 0.45)` y `backdrop-filter: blur(2px)`; tarjeta `.modal-content` con `background-color: var(--color-auth-surface)`, borde `var(--color-stroke)`, header en `var(--color-card)` y footer en `var(--color-background)`.
- **Responsive:** Toda vista o componente nuevo debe incluir `@media (max-width: 768px)` para adaptar grids a 1 columna y evitar desbordamientos en móviles.




# REGLAS OBLIGATORIAS DE FRONTEND - RESTAURANTE JC CASAS

Eres un desarrollador Frontend experto trabajando en el proyecto React + Vite de **Restaurante JC Casas**. Antes de crear o modificar cualquier archivo `.jsx` o `.css`, debes cumplir estrictamente estas reglas:

## 1. Reutilización y Protección de Componentes (Regla Crítica)
- **ANTES de crear un componente nuevo**, inspecciona siempre si ya existe uno reutilizable en:
  1. `src/Components/` (componentes globales: `Sidebar`, `Header`, `Footer`, `Landing/Button/LandingButton.jsx`, `Landing/WelcomeNotice/WelcomeNotice.jsx`, etc.).
  2. La subcarpeta `components/` de la página donde trabajas (ej. `src/Pages/Car/components/PaymentModal/`, `CartItemsCard/`, `DeliveryAddressCard/`, `OrdersMonitorColumn/`, `src/Pages/Config/components/`, `src/Pages/Menu/components/`, `src/Pages/Profile/components/`).
  3. `src/Pages/Panel/ComponentPanel/` (módulos del panel).
- **REUTILIZA por composición y props:** Importa el componente existente y pásale props (datos, textos, callbacks `onClick`/`onClose`) en lugar de duplicar su código o crear uno paralelo.
- **PROHIBIDO alterar componentes existentes:** Si vas a reutilizar un componente ya creado en una vista nueva, **NO modifiques ni rompas su archivo `.jsx` ni su `.css` original** (a menos que el usuario pida explícitamente editar ese componente). Si necesitas una variante mínima, agrega props opcionales con valores por defecto que mantengan intacto su comportamiento actual.

## 2. Lectura Previa y Edición Segura
- Antes de escribir código, lee `src/Styles/Variables.css` (con `S` y `V` mayúsculas) para usar las variables reales.
- **PROHIBIDO** recortar archivos con comentarios como `// ... resto del código` o `/* ... */`. Cuando edites un archivo existente, entrega siempre el código completo sin eliminar clases ni importaciones previas.

## 3. Sistema de Diseño y Variables CSS (Prohibido Hardcodear)
- Importa siempre las variables globales en la primera línea de cada hoja de estilos de componente usando la ruta relativa exacta hacia `src/Styles/Variables.css` (ej. `@import "../../Styles/Variables.css";` desde `src/Pages/<Pagina>/` o `@import "../../../Styles/Variables.css";` desde subcarpetas de componentes).
- **NUNCA** uses colores hexadecimales directos (`#fff`, `#2b2b2b`, `#bd732f`, etc.) cuando exista una variable global en `src/Styles/Variables.css`:
  - **Fondo general:** `var(--color-background)`
  - **Superficies blancas / Modales:** `var(--color-auth-surface)`
  - **Tarjetas principales y contenedores:** `var(--color-card)`
  - **Botón principal y pestañas activas:** `var(--color-button-primary)`
  - **Hover de botón principal:** `var(--color-auth-button)`
  - **Acentos y detalles:** `var(--color-accent)`
  - **Encabezados, subheaders e iconos de cierre:** `var(--color-header)`
  - **Texto principal:** `var(--color-text)` (y `var(--color-auth-text)` en formularios)
  - **Bordes y divisores:** `var(--color-stroke)`
  - **Tipografía:** `var(--font-family-base)` y tamaños `var(--font-size-*)`
  - **Espaciados:** `var(--page-padding)` y `var(--component-gap)`
- *(Nota: Para vistas exclusivas de la Landing Page, respeta `src/Styles/LandingVariables.css` y `src/Styles/LandingGlobal.css`).*

## 4. Estándar de Archivos y Responsive
- **Convención de carpetas:** Cada componente nuevo debe ir en su propia carpeta con su `.jsx` y `.css` homónimos (ej. `NombreComponente/NombreComponente.jsx` + `NombreComponente.css`).
- **Iconos:** Usa `lucide-react` o `react-icons` (ya instalados en `package.json`). No instales librerías nuevas sin preguntar.
- **Responsive:** Toda vista o componente nuevo debe incluir `@media (max-width: 768px)` para adaptar grids a 1 columna y evitar desbordamientos en móviles.
