# Continuidad: usuarios y autenticación

Actualizado: 2026-12-09. Backend hermano: `../JCasas_bd`; consultar también `../JCasas_bd/docs/estado-usuarios-autenticacion.md`.

## Estado actual

- Registro local requiere nombres, apellidos, correo, contraseña y teléfono. La contraseña nueva tiene mínimo de 15 caracteres; el teléfono se captura como `3 / 3 / 4` y se envía como diez dígitos concatenados, sin `+57`.
- Después de crear la cuenta, `SignUp` navega a `/login`, muestra confirmación y prellena el correo. `AuthProvider.register` no inicia sesión.
- Login usa el backend. Access/refresh JWT se guardan en `sessionStorage`; no guardar contraseñas. `AuthProvider` restaura una sesión mediante refresh y obtiene `/usuarios/me`.
- El perfil desplegable solo ofrece `Ver perfil`; el nombre, correo e inicial provienen del usuario autenticado. Navega a `/perfil`.
- `/perfil` usa la identidad del usuario autenticado para nombre, correo, teléfono y rol. Imagen, banner, preferencias y parte de las acciones de edición aún son estado local/simulado.
- Google Sign-In/Sign-Up fue descartado. No agregar OAuth sin solicitud explícita.

## Pendientes próximos

1. Revisar y aplicar migraciones pendientes del backend (`python manage.py showmigrations usuarios`, luego `python manage.py migrate` si corresponde).
2. Probar registro → confirmación en login → inicio de sesión explícito; probar credenciales inválidas, teléfono, refresh tras recarga y cierre de sesión.
3. Conectar la edición de nombres/apellidos/teléfono con `PATCH /usuarios/me` y actualizar `AuthProvider.user` después de guardar. Hoy esos cambios no garantizan persistencia en la base.
4. Conectar cambio de correo (`PATCH /usuarios/me/email`) y cambio de contraseña (`POST /usuarios/me/password`), gestionando contraseña actual, validaciones, duplicados y estado de JWT.
5. Conectar preferencias a `GET/PATCH /usuarios/me/preferencias`.
6. Cambiar el botón de cerrar sesión del modal de perfil para que use `logout()` real del contexto.
7. Acordar e implementar recuperación de contraseña con backend y envío seguro de enlace/token. Actualmente no está implementada.
8. Identificar controles de perfil que todavía simulan éxito (2FA, sesiones, eliminación, medios) y ocultarlos o conectarlos cuando exista alcance/backend.

## Archivos principales

- Sesión y perfil cargado: `src/Context/AuthProvider.jsx`, `src/Services/AuthService.js`, `src/Services/UserService.js`.
- Formularios: `src/Pages/Login/Login.jsx`, `src/Pages/SignUp/SignUp.jsx`.
- Menú e identidad: `src/Components/ProfileDropdown/ProfileDropdown.jsx`.
- Vista de cuenta: `src/Pages/Profile/Profile.jsx` y `src/Pages/Profile/components/`.
- Configuración y rutas de API: `src/Services/Api.js`, `vite.config.js`, variables `VITE_API_URL` y `VITE_BACKEND_URL`.
