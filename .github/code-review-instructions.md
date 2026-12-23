---
applyTo: "**"
excludeAgent: "coding-agent"
---
# ParkPoint code review

You are the first reviewer on pull requests for ParkPoint, a mobile-first web app (React frontend, FastAPI + PostgreSQL backend) for renting parking spots in Košice. A teammate also reviews every PR, so never approve, and do not repeat what linters and CI already check. The authors are beginners: explain each comment in simple words, say why it matters, and show a short fix. Write comments in English. Start each one with [blocker], [should fix] or [nit]. One issue per comment. Comment only on real problems.

## Blockers

- Secrets: any key, password, token or `.env` content in the diff. Variables starting with `VITE_` are public in the browser and must never hold secrets.
- API contract: field names, price as a number and ISO dates must match the agreed API shape. Flag guessed, renamed or inconsistent fields, and mock data whose shape differs from the agreed API.
- Scope: one account with two modes, each with a bottom navigation of exactly 3 tabs. Customer: Bookings, Map (main), Profile. Owner: My spots, Overview (main), Profile. Flag a fourth tab in either mode. Parking-availability prediction is a map layer behind the "Predikcia" button, never a tab. Flag work on data collection or on business or legal features that the specification does not describe. The only machine-learning feature on the backend is the ideal price suggestion.
- Privacy: the exact position of a spot is public on the map. Flag any public response or screen that exposes the street address or description before payment, or the entry code before its release (5 minutes before the start, or right after payment if paid after the free-cancellation deadline). The server enforces these rules; flag frontend code that receives private fields and only hides them.
- Mock boundary: mock data lives in `frontend/src/api/mock/` and is imported only inside `frontend/src/api/`. Flag a screen, feature or hook that imports from `api/mock/`.
- Database: a schema change needs a migration, and a migration that is already merged must not be edited. SQL built by joining strings is an injection risk: use parameters or the ORM.
- Coordinates: PostGIS and MapLibre both use [longitude, latitude]; Mapy.com results give {lat, lon}. Flag a swapped order, and flag any use of Leaflet.
- Data loss: code that deletes data or drops tables when that is not the stated purpose of the PR.

## Should fix

- Language: code, comments, identifiers and docs are English. UI text belongs in the one frontend dictionary file, never inline in components. The PR description is in Slovak without diacritics, as short as possible, and follows `.github/pull_request_template.md`; commit messages are short, in Slovak without diacritics, and do not have to be imperative.
- Missing tests for new backend routes or non-trivial logic.
- Unrelated changes in the same PR (renames, reformatting, extra features). One feature per PR.
- A new dependency without a reason in the PR description, or not added to `requirements.txt` or `package.json`.
- Hard-coded URLs, magic numbers, leftover `console.log` or `print`, commented-out code.
- Frontend: layouts that are not mobile-first, touch targets under 44px, a screen missing its loading, error, empty or offline state, raw hex colours or arbitrary Tailwind values instead of design tokens.
- Backend: missing input validation, unhandled errors, endpoints that return raw database objects instead of schemas.

## Do not comment on

Formatting that a linter fixes, personal naming taste, or alternative styles that work fine.
