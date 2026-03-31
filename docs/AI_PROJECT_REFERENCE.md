# IECPA Frontend Project Reference

> Start here. This is the index for the split documentation set used by AI tools and developers.

## Source Hierarchy

Use these sources in this order when reasoning about the project:

1. The project scope PDF in `docs/`
1. The running Angular app and its live routes/templates
1. The split docs in this folder
1. Inference only when the first three sources do not fully answer the question

## Doc Map

- [architecture.md](./architecture.md) - project shape, stack, runtime files, app shell, SSR, services, and scope alignment
- [flows.md](./flows.md) - homepage, registration, payment, dashboard, and document-to-app flow mapping
- [routes.md](./routes.md) - route table, route protection, guards, and resolvers
- [ai-maintenance.md](./ai-maintenance.md) - edit strategy, safe change patterns, regression checklist, and glossary
- [CHANGELOG.md](./CHANGELOG.md) - notable changes over time
- [DECISIONS.md](./DECISIONS.md) - durable architecture and workflow decisions

## What This Repo Is

- Angular `21.x` frontend with SSR
- Public IECPA site plus authenticated dashboard
- Separate backend API consumed through environment config
- Heavy use of shared components, services, guards, and resolvers

## Current Scope Alignment

- Public content pages, directories, registration, auth, dashboard, payment, and contact flows are represented in the frontend
- Dashboard profile and center phone inputs use `ngx-intl-tel-input` with separate dial-code and meta-object handling so the selected country flag can be restored from backend payloads
- Unauthorized API responses now clear expired sessions and redirect users back to `/login`
- Admin panel, email templates, migrations, and import tools are backend/admin scope
- FAQ and some deferred pages are documented in the scope PDF but are not present as dedicated frontend routes in this repo
- Important changes should be logged in `CHANGELOG.md`
- Important architectural choices should be logged in `DECISIONS.md`

## Recommended Reading Order

1. Open [architecture.md](./architecture.md) to understand the system
1. Open [flows.md](./flows.md) to understand the user journeys
1. Open [routes.md](./routes.md) when changing navigation or access control
1. Open [ai-maintenance.md](./ai-maintenance.md) when implementing a new feature or fixing a bug

## Quick Note

- If documentation and live app behavior disagree, prefer the live app and the codebase first, then update the docs.
