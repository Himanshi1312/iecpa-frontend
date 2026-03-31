# IECPA Frontend

Angular frontend for the IECPA public site and member dashboard.

## Entry Point

Use this README as the first stop for setup and orientation.

- If you are a human, read this file first, then open `docs/README.md`
- If you are an AI tool, read this file first, then follow the docs entry flow
- If you are changing code, use the docs folder as the working guide for architecture, flows, routes, and maintenance

## Overview

- Public IECPA website
- Member registration and authentication
- Member dashboard and payment flow
- SSR-enabled Angular application
- Separate backend API for data and business logic

## Requirements

- Node.js `20.x` or newer
- npm `10.x` or newer
- Angular CLI available through `npm install`
- A running backend API configured through the environment files
- Access to the project scope PDF and docs folder for reference

## Environment Setup

This project uses environment files to point the frontend at the backend API and configure runtime values.

1. Review `src/environments/environment.development.ts`
1. Review `src/environments/environment.ts`
1. Update `BACKEND_API_BASE_URL` for local or production backend access
1. Confirm `STORAGE_PATH`, `LOGO_PATH`, and `PAYPAL_CLIENT_ID`
1. Keep browser-safe logic behind Angular guards when using environment values in components

Common environment values used by the app:

- `BACKEND_API_BASE_URL`
- `STORAGE_PATH`
- `LOGO_PATH`
- `PAYPAL_CLIENT_ID`

## Documentation

Start with the docs entry page:

- [docs/README.md](./docs/README.md)

Key docs:

- [docs/architecture.md](./docs/architecture.md)
- [docs/flows.md](./docs/flows.md)
- [docs/routes.md](./docs/routes.md)
- [docs/ai-maintenance.md](./docs/ai-maintenance.md)
- [docs/AI_PROJECT_REFERENCE.md](./docs/AI_PROJECT_REFERENCE.md)
- [docs/CHANGELOG.md](./docs/CHANGELOG.md)
- [docs/DECISIONS.md](./docs/DECISIONS.md)

## Quick Start

```bash
npm install
npm run start
```

The app runs at `http://localhost:4200/`.

If the backend API is not running or the environment base URL is incorrect, the frontend will load but data-driven pages will fail to populate correctly.

## Useful Commands

```bash
npm run build
npm run dev:ssr
npm run serve:ssr
npm run test
```

## Project Notes

- SSR is enabled.
- Public pages use a shared layout.
- Dashboard pages use a protected layout.
- Route protection is handled by `authenticateGuard`.
- Metadata for selected public pages is loaded with `MetaResolver`.
- The docs folder contains the project scope PDF and the split AI-friendly documentation set.
- The docs folder also tracks notable changes and architecture decisions.

## Change Guidance

Before making a change, read the docs in this order:

1. `docs/README.md`
2. `docs/architecture.md`
3. `docs/flows.md`
4. `docs/routes.md`
5. `docs/ai-maintenance.md`

## Source of Truth

- If the docs and the live app disagree, prefer the live app and codebase first.
- If the scope PDF and the live app disagree, record the mismatch in the docs after verifying the code.
- Keep `README.md` as the project entry and guide file.
- Keep `docs/README.md` as the documentation hub.

## Project Credits

- Project developed by: Kadam Technologies Pvt. Ltd.
- Website: [kadamtech.com](https://www.kadamtech.com/)

## Contributors

- Saurabh Sharma - TL - [LinkedIn](https://www.linkedin.com/in/coder0011/)
- Mayank Dadich
- Himanshi Bhatt
