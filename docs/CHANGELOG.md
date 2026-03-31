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
