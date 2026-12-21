# ADR-003: Frontend Authentication, Session Transport & RBAC Enforcement

- **Status:** Accepted
- **Date:** 2026-12-21
- **Phase:** Phase 1 — Foundation, Auth & Admin Shell (`P1-T12`)

## Context
MediCore HMS serves five distinct user roles (`admin`, `receptionist`, `doctor`, `accountant`, `patient`) from a React 19 + TypeScript SPA communicating with a Laravel 12 REST API (`/api/v1`). Because the SPA and API run on separate origins in local development (`http://localhost:5173` and `http://127.0.0.1:8000` or `http://localhost:8000`) and separate subdomains in staging/production (e.g., `app.medicore.test` and `api.medicore.test`), authentication must prevent XSS token theft while supporting seamless CSRF protection and fine-grained `resource.action` authorization.

## Decision
1. **Primary Transport — Laravel Sanctum SPA Stateful Cookies:**
   - Before `POST /api/v1/auth/login` or `POST /api/v1/auth/register`, the client calls `GET /sanctum/csrf-cookie` with `withCredentials: true`.
   - Axios is configured with `withCredentials: true` and `withXSRFToken: true` so the `XSRF-TOKEN` cookie is automatically echoed in the `X-XSRF-TOKEN` header on all state-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`).
   - Session cookies are `HttpOnly`, `SameSite=Lax`, and `Secure` in staging/production, shared across subdomains via `SESSION_DOMAIN=.medicore.test`.
2. **Secondary Fallback — In-Memory Bearer Token:**
   - If the login response includes a plaintext API token (for non-cookie/mobile/staging environments where top-level domains differ), `tokenStore` holds it strictly in memory (never `localStorage`) and attaches `Authorization: Bearer <token>` via the Axios request interceptor.
3. **Session Bootstrap & Expiry Handling:**
   - On initial app load, `AuthProvider` queries `GET /api/v1/auth/me` to hydrate `user`, `roles`, and `permissions`.
   - Any `401` response outside `/auth/me` clears in-memory auth state, redirects the user to `/login` (preserving the intended `from` route), and surfaces a session-expired toast.
4. **Role & Permission Authorization:**
   - Routes under `/admin`, `/reception`, `/doctor`, `/finance`, and `/portal` are wrapped in `<ProtectedRoute />` and `<PermissionRoute permission="..." />`, redirecting unauthorized authenticated users to `/403`.
   - Sidebar navigation items (`navigation.ts`) and inline action buttons (`<Can permission="..." />`) are driven dynamically by the `permissions` array from `/auth/me`, while the Laravel backend remains the authoritative enforcement layer via Policies and Gates.

## Consequences
- **Positive:** Eliminates `localStorage` XSS token exposure; native browser cookie rotation and CSRF protection work out of the box across subdomains; permission changes on `/auth/me` immediately update UI visibility.
- **Trade-offs:** Requires matching `SANCTUM_STATEFUL_DOMAINS`, `SESSION_DOMAIN`, and `CORS_ALLOWED_ORIGINS` (with `supports_credentials => true`) across local and staging environments.