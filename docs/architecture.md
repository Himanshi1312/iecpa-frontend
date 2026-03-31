# IECPA Frontend Architecture

## Overview

- Project: `iecpa-frontend`
- Type: Angular `21.x` frontend with server-side rendering
- Purpose: public IECPA site plus authenticated member dashboard
- Backend: separate API service configured through environment files

## Runtime Files

- `src/main.ts` - browser bootstrap
- `src/main.server.ts` - server bootstrap
- `src/server.ts` - Express SSR server
- `src/app/app.ts` - root app component
- `src/app/app.config.ts` - client providers
- `src/app/app.config.server.ts` - server providers
- `src/app/app.routes.ts` - app routes
- `src/app/app.routes.server.ts` - SSR route rendering rules

## App Shell

- `src/app/app.html` renders the global loader and active route.
- Public pages use `Layout` as the outer shell.
- Dashboard pages use `SidebarLayout` as the authenticated shell.
- The root component manages loading state, scroll reset, flash messages, and favicon updates.

## Top-Level Structure

- Public marketing and content area
- Authentication and onboarding area
- Logged-in dashboard area
- API-backed listing and detail pages
- Membership and payment area

## SSR Behavior

- Server rendering is enabled.
- SSR routes:
  - `/`
  - `/committee-members`
  - `/centers`
  - `/blogs`
- All other routes use client rendering.

## Global HTTP Behavior

- `provideHttpClient(withFetch())` is used.
- Interceptors:
  - `loaderInterceptor`
  - `authInterceptor`
- `authInterceptor` injects `Auth` and `Router` to clear expired sessions and redirect unauthorized users to `/login`.
- Toasts use `ngx-toastr`.
- Browser-only code is guarded with `isPlatformBrowser(...)`.

## Environment and Backend

- `src/environments/environment.ts` and `src/environments/environment.development.ts` define the backend base URL.
- Important values:
  - `BACKEND_API_BASE_URL`
  - `STORAGE_PATH`
  - `LOGO_PATH`
  - `PAYPAL_CLIENT_ID`

## Core Services

### HomeServices

- Loads home content
- Loads settings
- Loads country/state/city data
- Submits contact form data

### Auth

- Handles login, logout, registration, forgot password, reset password, and change password
- Stores auth state in browser storage
- Exposes a session-clearing helper used by the auth interceptor and guard

### Dashboard

- Loads member profile and dashboard data

### Payment

- Loads plan and payment-related data

### Meta

- Loads route metadata for SEO-sensitive pages

### MemberServices

- Loads membership plans and related member-facing data

## Shared Utilities

- `GlobalLoaderComponent`
- `DetailPageStateComponent`
- `GlobalLoaderService`
- `src/app/shared/utils/asset-url.ts`
- `src/app/shared/utils/protected-detail-page.ts`
- `src/app/shared/utils/phone-utils.ts` for sync, validation, and country-code/meta handling on phone inputs

## Scope Alignment

- This frontend covers the public site, registration, auth, dashboard, payment, and content browsing flows.
- Backend/admin responsibilities such as mail templates, migrations, imports, and activation workflows are outside this repo.
