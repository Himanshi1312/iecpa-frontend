# IECPA Frontend AI Maintenance Guide

## Purpose

This file is the practical playbook for AI tools when editing, debugging, or extending the frontend.

## Where to Look First

- Route changes: `src/app/app.routes.ts`
- SSR route changes: `src/app/app.routes.server.ts`
- Shell and root behavior: `src/app/app.html`, `src/app/app.ts`
- Public shell: `src/app/components/layout-web`
- Homepage: `src/app/components/homepage/home`
- Auth: `src/app/components/auth`, `src/app/guard/authenticate-guard.ts`
- Dashboard: `src/app/components/dashboard`
- Payment: `src/app/components/dashboard/payment`, `src/app/services/payment-services`
- Contact form: `src/app/components/contact-us`, `src/app/services/home-services`
- Shared detail access: `src/app/shared/guards/detail-access.guard.ts`
- Shared detail tabs: `src/app/shared/components/profile-detail-tabs`
- Shared partner slider: `src/app/components/shared/partner-slider`
- Shared API error parsing: `src/app/shared/utils/api-error-utils.ts`
- SEO/meta: `src/app/resolvers/meta-resolver.ts`

## Safe Change Workflow

1. Identify the route and component first.
1. Check whether the screen is lazy-loaded from `src/app/app.routes.ts`.
1. Check whether the page uses a service, guard, or resolver.
1. Check whether the page is SSR-rendered or browser-only.
1. Update the component and service together when API data changes.
1. Update the route table and flow docs if the user journey changes.
1. Verify the homepage and dashboard still load without console errors.

## Common Change Patterns

### Public page

- Add or update a component under `src/app/components`.
- Fetch data through an injected service.
- Keep `Layout` intact.
- Add metadata if the page is SEO-sensitive.
- Reuse `PartnerSliderComponent` instead of duplicating partner-logo carousel markup on marketing pages.

### Listing/detail

- Listing pages show items in a card/grid/list form.
- Detail pages show one item and may use `DetailAccessGuard` from `src/app/shared/guards/detail-access.guard.ts`.
- Keep route names explicit and easy to trace.
- Normalize asset URLs through shared helpers.
- Reuse `ProfileDetailTabsComponent` when a profile-style detail page needs tabbed personal/professional/institution data sections.
- For practitioner, assistant, and manufacturer listings, use `Number(paymentStatus) === 1` with active `status` when deciding whether a detail route should be enabled.
- The shared detail guard should also use `Number(paymentStatus) === 1` with active `status` so listing and detail access stay in sync.
- For `Centers`, keep the search state, pagination state, and profile-status gating aligned between the component and the template.
- If a center entry is hidden behind status checks, keep the card visible but disable the detail action consistently.

### Auth

- Use `Auth` for login, registration, reset, and logout.
- Use **AES-encrypted storage** (via `CryptoUtils`) for auth tokens and user data.
- Keep auth routes under `authenticateGuard`.
- Route the user to the dashboard after success. Use the `authService.triggerFirstLoginModal(true)` reactive method for post-registration success messaging.
- Use `showApiValidationErrors(...)` from `src/app/shared/utils/api-error-utils.ts` when backend validation errors need to be surfaced through toasts.
- Treat 401/419 API responses as session expiry events handled by `error.interceptor.ts`.
- Clear encrypted auth state, purge profile cache, and redirect to `/login` when unauthorized.
- Sync the `authenticateGuard` check with `CryptoUtils.getAuthToken()`.

### Contact form

- Keep the mobile field wired through `ngx-intl-tel-input`.
- Submit the raw number and the selected dial code separately.
- After a successful submit, reset both the template form state and the reactive phone control state.

### Dashboard

- Add user pages under the dashboard child route.
- Keep `SidebarLayout` as the shared dashboard shell.
- Reuse dashboard services for member/payment data.
- Preserve auth and payment checks before showing sensitive content.

### Header navigation

- Use `routerLinkActive` for route highlighting in the public header.
- Use exact matching for simple links like `Home`, `Blogs`, and `About Us`.
- Use non-exact matching for dropdown parents so nested routes keep the parent highlighted.
- Keep dropdown child active styles high-contrast so the selected item remains visible against the menu background.

### Phone inputs

- When a screen uses `ngx-intl-tel-input`, keep the raw number, dial code, and meta object separate in the form model.
- Use the backend `*_country_code_meta` object to restore the selected country flag.
- Submit digits only for the phone value and serialize the meta object separately when the API expects it.
- Prefer a shared helper in `src/app/shared/utils/phone-utils.ts` for syncing, validation, and country resolution.

## Behavioral Rules

- Keep public pages readable without login.
- Keep auth pages blocked for already logged-in users.
- Keep dashboard pages behind `authenticateGuard`.
- Preserve SSR-safe code paths and browser checks.
- Avoid duplicating API calls inside components when a service already exists. Use `shareReplay(1)` for caching expensive dashboard lookups.
- Preserve loading and toast feedback patterns.
- **Security Update (2026-04-09)**: We use **Bearer Token** authentication with **AES Encryption** for client-side storage. The `authInterceptor` injects the `Authorization` header. Do NOT revert to purely cookie-based auth without verifying cross-domain persistence constraints.
- Location lookups (Country/State/City) must use `POST` requests and pass IDs in the request body.

## Regression Checklist

Before shipping a change, verify:

- The app still boots on `http://localhost:4200/`.
- The homepage renders with header, footer, and content sections.
- Login/register routes behave correctly for logged-in and logged-out users.
- Dashboard routes remain protected.
- Payment and membership state still load correctly.
- Contact form still submits successfully.
- SSR pages still render without browser-only errors.
- Mobile layout and navigation still work.
- No duplicate or broken route exists in `app.routes.ts`.
- Header navigation highlighting remains readable for both parent and child menu items.
- Directory pages such as `Centers` still support search, pagination, and detail gating after UI edits.
- Practitioner, assistant, and manufacturer listing cards still honor `Number(paymentStatus) === 1` and active status.
- Practitioner, assistant, and manufacturer detail pages still honor `Number(paymentStatus) === 1` and active status through the shared guard.

## Glossary

- IECPA: International ECP Association
- ECP: External Counterpulsation
- SSR: Server-Side Rendering
- Dashboard: authenticated member area
- Directory: public listing of member or institution types
- Detail page: single-record view for a listing item
- Scope PDF: the project document stored in `docs/`
