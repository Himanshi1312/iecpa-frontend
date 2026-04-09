# Decisions

This file records durable architecture and workflow decisions.

## Current Decisions

### Split documentation into focused files

- Date: 2026-03-31
- Decision: Keep project knowledge in split docs instead of one large markdown file
- Why: AI tools learn faster when architecture, flows, routes, and maintenance rules are separated
- Impact: Future changes should update the relevant doc instead of relying only on the index

### Keep the docs folder as the source hub

- Date: 2026-03-31
- Decision: Treat `docs/` as the main documentation hub for this frontend
- Why: The scope PDF and the AI-friendly docs live together in one place
- Impact: New docs should be added under `docs/` and linked from `docs/README.md`

### Prefer live app behavior over outdated docs

- Date: 2026-03-31
- Decision: When docs and runtime behavior differ, verify the code and update the docs
- Why: The running app is the most reliable source for current behavior
- Impact: AI tools should use the docs as a guide, not as a substitute for code inspection

### Use Bearer Token Auth with AES-Encrypted Storage

- Date: 2026-04-09
- Decision: Migrate from HttpOnly cookies to Bearer Tokens stored in AES-encrypted `localStorage` (via `CryptoUtils`)
- Why: Standardizes authentication across environments and resolves cross-domain cookie persistence issues (SameSite/Secure constraints). Encryption mitigates the security risk of storing the token on the client.
- Impact: All API calls now inject `Authorization: Bearer <token>` through the `authInterceptor`.

### Reactive Global Feedback Management

- Date: 2026-04-09
- Decision: Use `BehaviorSubject` in `Auth` service to manage global modal triggers (e.g., registration success)
- Why: Solves race conditions where `localStorage`-only flags are cleared before the receiving component can render the correct state.
- Impact: Modals are now context-aware and reliably show the correct message/action depending on the current route.

### Standardize Location Lookups as POST

- Date: 2026-04-09
- Decision: Fetch Country, State, and City data using `POST` instead of `GET`
- Why: Aligns with the updated backend API standard for location-based filtering through request bodies.
- Impact: Improved consistency and robustness of location dropdowns in registration and profile forms.

