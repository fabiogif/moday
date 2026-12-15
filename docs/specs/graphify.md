# Graphify First Workflow

Graphify is usually the cheapest way to understand how a flow connects across files. Run it from `backend/` or `frontend/` (each has its own `graphify-out/`):

graphify query "<request>"

or

graphify explain "<concept>"

or

graphify path "<A>" "<B>"

For a single known file or a quick lookup, reading the file directly is fine.

---

## Discovery

Identify:

- Controllers
- Services
- Repositories
- Models
- Routes
- Middleware
- Form Requests
- Policies
- Resources
- React Pages
- Components
- Hooks
- API Services

---

## Dependency Analysis

Always identify:

- incoming dependencies
- outgoing dependencies
- related modules

---

## Impact Analysis

Before implementing:

- affected files
- affected APIs
- affected database
- frontend impact
- security impact
- performance impact

---

After implementation, so the graph doesn't go stale, run from the modified app folder (`backend/` or `frontend/`):

graphify update .
