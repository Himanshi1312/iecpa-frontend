# IECPA Frontend Docs

This folder contains the AI-friendly documentation set for the IECPA frontend.

## Read First

1. [AI_PROJECT_REFERENCE.md](./AI_PROJECT_REFERENCE.md)
2. [architecture.md](./architecture.md)
3. [flows.md](./flows.md)
4. [routes.md](./routes.md)
5. [ai-maintenance.md](./ai-maintenance.md)
6. [CHANGELOG.md](./CHANGELOG.md)
7. [DECISIONS.md](./DECISIONS.md)

## What Each File Is For

- `AI_PROJECT_REFERENCE.md` - index and source hierarchy
- `architecture.md` - app structure, runtime, SSR, services, and scope alignment
- `flows.md` - user journeys and document-to-code mapping
- `routes.md` - route table, guards, resolvers, and SSR routes
- `ai-maintenance.md` - safe edit workflow, common patterns, and regression checks
- `CHANGELOG.md` - change history for notable updates
- `DECISIONS.md` - durable architecture and workflow decisions

## Source Hierarchy

Use these sources in this order:

1. The scope PDF in this folder
2. The live app and codebase
3. The docs in this folder
4. Inference only when needed

## Notes for AI Tools

- Prefer the route table before editing navigation or access control.
- Prefer the flow doc before changing user journeys.
- Prefer the architecture doc before changing shared infrastructure.
- Prefer the maintenance doc before implementing a bug fix or enhancement.
- Update `CHANGELOG.md` after meaningful changes.
- Record long-lived architectural choices in `DECISIONS.md`.
