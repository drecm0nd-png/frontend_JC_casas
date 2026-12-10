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

- Frontend-only, no backend. `src/Services/Api.js`, `AuthService.js`, `UserService.js`, `src/Hooks/UseFetch.js` are empty stubs — no fetch/axios/env config.
- Auth: in-memory only (`src/Context/AuthProvider.jsx` + `AuthContext.jsx`, `useState`). Login accepts any non-empty email + password (`src/Pages/Login/Login.jsx:33`). `useAuth` (`src/Hooks/UseAuth.js`) throws if used outside `AuthProvider`.
- Carro state (`src/Hooks/useCarState.js`): fully hardcoded (`INITIAL_ITEMS`, `INITIAL_PENDING`, `INITIAL_HISTORY`); does not sync with backend or LunchBuilder. Payment confirmation/cancellation use `alert()`.
- localStorage persistence:
  - Theme/config under `jcasas:config_state` (`src/Hooks/useConfigState.js`, aliased as `useSettings`). Applied via `dark-mode` class + `data-theme` on `<html>` in `App.jsx:39-54` and `useConfigState` effect. Note `index.html:12` also reads a separate `theme` key on load.
  - Profile tabs under `cfg:section` (`src/Hooks/useProfileState.js:90`). Also `cfg:userData`, `cfg:twoFactor`, `cfg:sessions`, `cfg:notifs`, `cfg:prefs`.
- Menu duplication: option data is defined in three places — `src/Pages/Menu/Menu.jsx`, `src/Components/LunchBuilder/LunchBuilder.jsx`, and `src/Hooks/useMenuState.js` — keep them in sync manually.

## Assets & Gotchas

- `Login` and `SignUp` use literal `/src/assets/...` paths (no `import`). Vite does **not** hash these → **404 in production** outside of dev. Prefer proper `import` or files under `public/`.
- `index.html:6` references `/favicon.svg` (missing) and loads Roboto via Google Fonts (requires network at runtime).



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




## Reglas de Modificación Segura (Componentes y Media Queries)

### 1. Retrocompatibilidad y Extensión Segura de Componentes (`.jsx`)
- **NUNCA rompas el comportamiento, los estados ni las props actuales** de un componente existente al pedir un cambio de diseño o funcionalidad.
- **Extiende sin alterar:** Agrega siempre `props` opcionales con valores por defecto (`defaultProps` o asignación en parámetros) para que todas las vistas donde ya se usa el componente sigan funcionando exactamente igual.
- **Prohibido eliminar lógica previa:** No borres handlers, efectos (`useEffect`), clases CSS base ni importaciones existentes salvo que se indique de forma explícita.

### 2. Aislamiento Estricto en Cambios de Media Queries (`@media`)
- Cuando se solicite ajustar el diseño responsivo de una resolución o pantalla específica, **modifica única y exclusivamente las reglas dentro de ese bloque `@media`**.
- **PROHIBIDO** reescribir la estructura HTML/JSX desde cero, alterar las reglas CSS base de escritorio o modificar la paleta de colores definida en `src/Styles/Variables.css` (o `LandingVariables.css`).
- **Evita efectos colaterales:** No uses `display` o `grid-template-columns` con `!important` fuera del breakpoint exacto solicitado ni dejes reglas sueltas que deformen otras resoluciones.
- **Entrega íntegra:** Conserva intacto el resto del archivo `.css` sin recortar bloques con comentarios como `/* ... resto del código ... */`.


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
