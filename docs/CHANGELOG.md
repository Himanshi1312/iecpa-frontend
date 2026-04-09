# Change Log

This file records meaningful project changes for humans and AI tools.

## Format

Use a simple entry format:

```md
## 2026-03-31
- Summary:
- Type:
- Files:
- Why:
- Impact:
- Docs updated:
```

## Entries

### 2026-04-09

- Summary: Implemented Bearer Token authentication with AES-encrypted storage, optimized dashboard performance, and refactored UI feedback mechanisms.
- Type: Security / Performance / UX / Refactor
- Files: `src/app/interceptors/auth.interceptor.ts`, `src/app/interceptors/error.interceptor.ts`, `src/app/shared/utils/crypto.utils.ts`, `src/app/services/auth-services/auth.ts`, `src/app/components/dashboard/profile-detail/profile-detail.ts`, `src/app/services/home-services/home-services.ts`, `src/app/components/auth/verify-email/verify-email.ts`, `src/app/components/layout-web/footer/footer.ts`
- Why: Pivot from HttpOnly cookies to Bearer tokens to resolve cross-domain persistence issues; enhance security by encrypting client-side storage; improve dashboard responsiveness through parallelizing data fetching; and resolve race conditions in the success modal via reactive state.
- Impact: Authentication is now more portable and secure; dashboard load times are reduced; success messages are contextually accurate and reliable; and location lookups are standardized as POST requests.
- Docs updated: Yes

### 2026-04-06

- Summary: Implemented directory filters, updated location mapping in detail pages, and integrated PayPal API health check
- Type: Feature / UI / Integration
- Files: `src/app/components/*/*-detail.ts`, `src/app/components/*/directory.ts`, `src/app/components/dashboard/payment/payment.ts`, `src/app/services/payment-services/payment.ts`, `docs/CHANGELOG.md`, `docs/flows.md`
- Why: Standardize directory filtering (Country, Status), avoid displaying raw integer IDs for locations on profile pages, ensure PayPal safely blocks UI execution based on backend health
- Impact: Search directories now accept location/type filters dynamically. Profiles show human-readable text for Country, State, and City fields. Online payments conditionally halt SDK loading when API status specifies missing parameters or disabled checkout.
- Docs updated: Yes

### 2026-04-03

- Summary: Migrated to Laravel Sanctum HttpOnly cookie-based authentication with global error interception.
- Type: Security / Authentication / Architecture
- Files: `src/app/interceptors/credentials.interceptor.ts`, `src/app/services/auth-services/auth.ts`, `src/app/interceptors/error.interceptor.ts`, `src/app/app.config.ts`, `src/environments/environment.development.ts`, `docs/architecture.md`, `docs/ai-maintenance.md`
- Why: Switch from insecure client-side token storage to robust HttpOnly cookies and centralized CSRF and session expiry handling.
- Impact: Authentication now relies on cross-domain cookies and `X-XSRF-TOKEN` headers. Added global error interceptor to cleanly force logout on 401/419 API errors. Local development environment points backend to localhost to satisfy SameSite security requirements.
- Docs updated: Yes

### 2026-04-02

- Summary: Consolidated performance work, auth and detail-page fixes, homepage content updates, and About Us/header UI refinements
- Type: Frontend / Optimization / UI fixes / Content updates
- Files: `src/app/app.routes.ts`, `src/app/components/auth/register-assistant/register-assistant.html`, `src/app/components/auth/register-assistant/register-assistant.ts`, `src/app/components/auth/register-manufacture/register-manufacture.html`, `src/app/components/auth/register-practitioner/register-practitioner.html`, `src/app/components/contact-us/contact-us.html`, `src/app/components/contact-us/contact-us.ts`, `src/app/components/homepage/home/home.html`, `src/app/components/layout-web/header/header.html`, `src/app/components/about-us/about-us.html`, `src/assets/css/custom.css`, `src/app/shared/utils/api-error-utils.ts`, `src/app/shared/components/profile-detail-tabs`, `src/app/components/shared/partner-slider`, `docs/architecture.md`, `docs/flows.md`, `docs/routes.md`, `docs/ai-maintenance.md`
- Why: Improve load behavior, reduce frontend friction in auth and detail views, refresh homepage-managed content, and fix public-site layout and navigation issues
- Impact: The app gained route-level loading/build optimizations, cleaner auth form handling, improved member/detail page behavior, updated homepage sections and contact phone-country-code handling, and better About Us/menu presentation
- Docs updated: Yes

### 2026-04-01

- Summary: Moved shared detail access logic into a dedicated guard folder
- Type: Refactor / Architecture
- Files: `src/app/shared/guards/detail-access.guard.ts`, `src/app/shared/utils/protected-detail-page.ts`, `docs/ai-maintenance.md`
- Why: Keep shared access logic under a dedicated guard path instead of the services folder
- Impact: Detail access remains unchanged, but the folder structure is cleaner and easier to navigate
- Docs updated: Yes

### 2026-04-01

- Summary: Updated shared detail access to use normalized `paymentStatus`
- Type: Frontend / Data gating
- Files: `src/app/shared/services/detail-access-guard.ts`, `docs/flows.md`, `docs/ai-maintenance.md`
- Why: Keep detail pages aligned with the updated listing-card payment check while handling string values safely
- Impact: Practitioner, assistant, and manufacturer detail pages now require `Number(paymentStatus) === 1` and active status through the shared guard
- Docs updated: Yes

### 2026-04-01

- Summary: Switched member listing access checks to use `paymentStatus`
- Type: Frontend / Data gating
- Files: `src/app/components/practitioners/practitioners.ts`, `src/app/components/assistants/assistants.ts`, `src/app/components/manufacturers/manufacturers.ts`, `docs/flows.md`, `docs/ai-maintenance.md`
- Why: Use the direct payment state field instead of inferring access from the `payments` array
- Impact: Practitioner, assistant, and manufacturer cards now enable profile access only when `paymentStatus` and active status both pass
- Docs updated: Yes

### 2026-04-01

- Summary: Documented centers listing search, pagination, and detail gating behavior
- Type: Documentation
- Files: `docs/flows.md`, `docs/ai-maintenance.md`
- Why: Capture the current `Centers` component behavior so future edits keep the directory interaction consistent
- Impact: The docs now note debounced search, pagination, image normalization, and status-based detail access
- Docs updated: Yes

### 2026-04-01

- Summary: Added route-aware active highlighting to the public header navigation
- Type: Frontend / UI behavior
- Files: `src/app/components/layout-web/header/header.ts`, `src/app/components/layout-web/header/header.html`, `src/app/components/layout-web/header/header.css`, `docs/routes.md`, `docs/ai-maintenance.md`
- Why: Make the current route visible in the top navigation without the child active state blending into the dropdown background
- Impact: Header links now highlight the active route, dropdown parents stay active for nested pages, and child items use a higher-contrast active style
- Docs updated: Yes

### 2026-03-31

- Summary: Created AI-friendly split documentation and maintenance index
- Type: Documentation
- Files: `docs/AI_PROJECT_REFERENCE.md`, `docs/architecture.md`, `docs/flows.md`, `docs/routes.md`, `docs/ai-maintenance.md`, `docs/README.md`
- Why: Make project understanding and future edits easier for AI tools
- Impact: Establishes docs structure for architecture, flows, routes, and safe change patterns
- Docs updated: Yes

### 2026-03-31

- Summary: Reworked dashboard phone inputs to use `ngx-intl-tel-input` with dial-code and meta-object mapping
- Type: Feature / Frontend mapping
- Files: `src/app/components/dashboard/profile-detail/profile-detail.ts`, `src/app/components/dashboard/profile-detail/profile-detail.html`, `src/app/components/dashboard/center-detail/center-detail.ts`, `src/app/components/dashboard/center-detail/center-detail.html`, `src/app/shared/utils/phone-utils.ts`
- Why: Keep phone fields aligned with backend responses that provide `country_code` plus `country_code_meta`
- Impact: Profile and center screens now preserve the selected country flag, submit raw digits separately, and serialize meta objects for backend compatibility
- Docs updated: Yes

### 2026-03-31

- Summary: Added session-expiry handling for unauthorized API responses
- Type: Security / UX
- Files: `src/app/interceptors/auth-interceptor.ts`, `src/app/services/auth-services/auth.ts`, `src/app/guard/authenticate-guard.ts`
- Why: Redirect users cleanly to login when the token expires or becomes invalid
- Impact: 401/403 API responses now clear auth state, set a flash message, and send the user to `/login`
- Docs updated: Yes
