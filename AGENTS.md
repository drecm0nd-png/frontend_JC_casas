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
