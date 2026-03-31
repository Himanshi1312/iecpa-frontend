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

