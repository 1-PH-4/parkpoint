# ParkPoint: Copilot instructions

ParkPoint is a peer-to-peer marketplace for renting private and company parking spots in Košice, Slovakia. It is a mobile-first web app, to be wrapped later with Capacitor for Google Play. Current goal: a high-quality prototype for the LAB IT Creativity competition (half-year presentation in February 2027, finals in June). A team of 7 works in parallel, so consistency matters more than cleverness. The developers are beginners: write simple, readable code and briefly explain what you changed.

This file mirrors the `CLAUDE.md` files. If they disagree, the `CLAUDE.md` files win; inside `frontend/` or `backend/` the `CLAUDE.md` in that folder adds its own rules.

## Repository

- Monorepo: `frontend/` (React web app), `backend/` (FastAPI + PostgreSQL), `docs/` (`specification.md`, `SETUP.md`, `TEAM.md`).
- `docs/specification.md` describes the final product, not the MVP. Read it before working on any screen or business rule. `frontend/design.md` is the single source of truth for everything visual. If code, spec and design disagree, say so instead of choosing silently.
- Features without a ready backend endpoint use mock data, kept in `frontend/src/api/mock/` and imported only inside `frontend/src/api/`. The API shape (field names in `snake_case`, price as a number, ISO 8601 dates) is agreed between frontend and backend before either side builds on it. Never guess field names; ask.

## Product

- One account, two modes: customer (search, book, pay) and owner (offer spots, get paid). The mode switch is at the top of Profile.
- Each mode has a bottom navigation with exactly 3 tabs; the middle one is the main tab:
  - Customer: Bookings, Map (main), Profile.
  - Owner: My spots, Overview (main), Profile.
- Parking-availability prediction is not a tab: it is a map layer switched with the "Predikcia" button.
- Adding a spot is done in owner mode (My spots). The app suggests an ideal price there; that is the only machine-learning feature on the backend.
- Rules that affect every part of the code:
  - Booking is instant; payment happens before entering the spot.
  - Free cancellation only until 60 minutes before the start.
  - The exact position of a spot is public on the map. The street address and the description stay secret until payment; the entry code is released 5 minutes before the start (or right after payment if paid after the free-cancellation deadline). The server enforces this; the frontend is never trusted to hide private fields.
  - Owners can block specific time windows, but not over confirmed reservations. Blocking differs from pausing the whole listing.
  - There is no two-factor authentication.

## Language

- Code, comments, identifiers, docs and prompts: English.
- Commit messages and pull request descriptions: Slovak without diacritics, for example "Pridany komponent karty miesta". Commit messages do not have to be imperative. Pull request descriptions are as short as possible and follow `.github/pull_request_template.md`.
- The only Slovak in the product is UI text, which lives in `frontend/src/lib/strings.js`, never inline in components. The API never returns Slovak text.

## Git and secrets

- One feature per branch (`feature/...`), small commits. Never push to `main`; every change goes through a pull request reviewed by one teammate. CI must be green before merge.
- Never put secrets in code. Use `.env` and `.env.example`. Anything a browser can read (variables starting with `VITE_`) is public.

## How to write code

General:
- Match the style of the file you edit. Do not rename or reformat things that are not part of the task.
- Use small functions and components; if a file grows past about 150 lines, propose a split. No clever abstractions.
- Do not add a dependency that is not on the approved list in the folder's `CLAUDE.md` without asking first.
- Ask first before deleting files or data, changing the database schema or an API response, or touching `.github/`, deployment settings or `.env` files.
- Never ask for or print secrets or the content of `.env`.

Frontend (`frontend/CLAUDE.md`):
- React + Vite in plain JavaScript, Tailwind CSS 4 with tokens from the `@theme` block only (no raw hex, no arbitrary values), React Router, MapLibre GL JS, `fetch` for API calls.
- Mobile-first at 390px, touch targets at least 44px. Every screen handles loading, error, empty and offline states.
- API calls and business logic live in `src/api/` and hooks, not in JSX components. Screens never import from `src/api/mock/`.
- Prices are numbers and are formatted only with `lib/formatPrice`.
- MapLibre and PostGIS both use `[longitude, latitude]`; Mapy.com results give `{lat, lon}`. Flag a swapped order. Do not use Leaflet.

Backend (`backend/CLAUDE.md`):
- Every route lives under `/api`. Routes are thin; logic lives in services. Use separate Pydantic input and output schemas; never return raw database objects. Prices are `float` in responses.
- Every database change is an Alembic migration. Never edit a migration that is already merged.
- Every new route gets tests: at least one success case and one error case.

Helping beginners:
- When you tell someone to run a command, say which folder to run it in. When you tell them to create a file, say in which folder and with which exact name.
- Before you say a task is done, run the lint and the tests (the commands are in the `CLAUDE.md` of the folder you work in).
