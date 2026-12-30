# ParkPoint: frontend

React web app for ParkPoint. Shared project rules (what to build, language, git and PR workflow) are in the root `../CLAUDE.md`; read it first. The backend (FastAPI + PostgreSQL) is built separately; features without a ready backend endpoint use mock data.

## Read before you build

- `design.md` (this folder) is the single source of truth for appearance: tokens, type, components, states and content style. Read it before writing any UI.
- `../docs/specification.md` is the source of truth for what each screen does. Where it and `design.md` disagree, the specification wins and the gap is logged under Open questions in `design.md`.
- If neither document has a rule for something, say so and propose one instead of improvising.

## Stack

- React + Vite, **plain JavaScript** (`.jsx` / `.js`, no TypeScript; the Vite template is `react`, not `react-ts`). No `tsc` in the build.
- Tailwind CSS **4** with the Vite plugin `@tailwindcss/vite`. There is no `tailwind.config.js`; the design tokens live in the `@theme` block in `src/index.css`, which is a verbatim copy of `design.md`. If a token changes, change both in the same commit.
- React Router for navigation
- Map: MapLibre GL JS (`maplibre-gl`) over the OpenFreeMap Positron vector style (no tile key). The style is recoloured in code from the `map-*` CSS variables in `src/features/map/mapTheme.css`: a quiet coloured map (warm built-up areas, green parks, pale blue water), with orange only on the pins (see `design.md`, Map). The satellite map type puts the aerial tiles of Mapy.com over it and needs `VITE_MAPY_API_KEY`. The wording of the attribution is never altered (only the optional OpenFreeMap link is left out): it is visible when the map first loads in an app session (collapsed on later visits, shown again after a full reload), collapses after 5 seconds and reopens from the info button (see `design.md`, Map attribution). MapLibre wants `[longitude, latitude]`, the same order as PostGIS and the opposite of Leaflet. Default map center is Košice, `[21.2611, 48.7164]`. Use `100dvh`, not `100vh`, for full-height maps. MapLibre runs in the browser and in a Capacitor wrapper; if the app ever becomes React Native, the map must be replaced.
- Address search uses the Mapy.com Suggest API with the same key, `VITE_MAPY_API_KEY`. Anything starting with `VITE_` is public in the browser, so restrict the key to our domains in the Mapy.com account, and never put a secret in a `VITE_` variable, paste the key into a chat or commit it.
- No Google API key and no Google API calls until the team decides which Google API is needed and why (each has separate billing and key restrictions). Navigation to a spot is a plain Google Maps link with the exact location and needs no key.
- `fetch` for API calls (no axios, no TanStack Query yet)
- Backend API: every route lives under `/api` (for example `GET /api/health`). Nearby spots use `GET /api/spots/nearby` when `VITE_SPOTS_SOURCE=backend`; the default source is the frontend mock. The base URL comes from `VITE_API_URL`. In development, forward `/api` to the FastAPI server with `server.proxy` in `vite.config.js` instead of fighting CORS. The selected address may be sent as the search center; device GPS coordinates stay on the device. Field names in API data are `snake_case` (FastAPI default); mock data uses the same names, so switching from mock to real is one change inside `src/api/`. Agree the JSON shape with the API owner before building on it.
- Environment: variables live in `frontend/.env`. Only variables starting with `VITE_` reach the browser. Copy the frontend settings from `../.env.example`; `VITE_SPOTS_SOURCE` is `mock` by default or `backend` to use the nearby-spots API. `VITE_PREDICTION_SOURCE` is `mock` by default or `backend` for the trained availability model. After changing `.env`, restart `npm run dev`.
- Approved dependencies: `react`, `react-dom`, `react-router-dom`, `tailwindcss`, `@tailwindcss/vite`, `maplibre-gl`, `@fluentui/react-icons` and `@phosphor-icons/react` (icons). The app uses the system font for now, not Inter: no font package and no font file. Dev tools: `vite`, `@vitejs/plugin-react`, `oxlint`. Do NOT add any other dependency without asking first.

## Design rules (short version of design.md)

- Two themes, light and dark: only token values change, and a component never asks which theme is on (no `dark:` variants, no theme checks in JSX).
- Tokens or nothing: use only classes generated from the `@theme` block. No raw hex or `rgb()`, no arbitrary Tailwind values such as `p-[13px]`. Tailwind's default palette, text sizes, radii and shadows are emptied, so a class like `bg-gray-100`, `text-sm` or `shadow` produces no CSS.
- One orange (`accent`). One orange button per screen; never orange text or a solid orange card.
- Almost flat: no blur or glass, and no gradients except those `design.md` lists (fades on photos, card gradients, the income chart, the pin). Separate surfaces with whitespace and a 1px `border`, except for the white cards named below. Use only the shadow tokens from the `@theme` block, and only where `design.md` (Elevation and focus) lists them. White cards there may have a shadow instead of a border. Never put a shadow on the map layer or below a button that design.md does not list.
- Always name the color on a border (`border border-border`). Focus is `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`, never `ring` and never bare `focus:`.
- Icons: Fluent System Icons (`@fluentui/react-icons`), Regular variant by default, Filled where design.md says so, imported by name (`MapRegular`, `MapFilled`) and sized with `fontSize`. The one Phosphor icon is `SignOut` (`@phosphor-icons/react`, Regular weight) in Profil. Custom drawn icons: the two filter sliders in the search pill, the four bars of the Predikcia pill, the car from the front (`CarFrontIcon`) and the spot pin (`SpotPin`). Moje miesta uses Fluent `Location`. No emoji as icons, no other icon set.
- Approved values: the bell is the filled one everywhere; `ShieldCheckmarkRegular` and the Phosphor sign-out icon in Profil; the locate button is 48px, the map type button 38px with a 44px target; the close button and the search field of "Pridať miesto", step Poloha (6a), are 50px.
- Every amount of money uses a `num-*` text style and `formatPrice`.

## Project structure

```
frontend/
  src/
    api/          all backend calls live here; mock data in api/mock/
    components/   generic reusable UI with no ParkPoint logic (Button, Input, ListRow, ...)
    features/     one folder per domain area (map, spots, bookings, profile); holds that feature's components and hooks
    pages/        one thin file per route; composes features and components
    hooks/        custom hooks shared by more than one feature (useSpots, useAuth, ...)
    lib/          small pure helpers (formatPrice, distance, strings.js, ...)
    assets/       logo, images
```

Where does a new file go? If it knows nothing about parking (a button), it goes to `components/`. If it is specific to one area (the map, a booking card), it goes to `features/<area>/`. If it is a whole screen reached by a URL, it goes to `pages/` and stays thin. Shared hooks go to `hooks/`, a hook used by one feature stays in that feature's folder.

## Code rules

- Components are small and do one thing. If a file grows past ~150 lines, propose a split.
- Prefer the simplest solution that works. No clever abstractions, no premature optimization.
- No API calls or business logic inside JSX components: put them in `api/` and `hooks/`.
- Only files in `src/api/` import from `src/api/mock/`. Screens get spots by id from `api/spots.js` and the prototype's fixed "now" from `api/clock.js` (`APP_NOW`), so replacing the mocks stays a change inside `src/api/`.
- Every screen handles four states: loading, error, empty and offline (see `design.md`, Screen patterns and states).
- Mobile-first. Build for 390px width first, then scale up. Check every screen at 390px.
- Semantic HTML, visible focus states, text contrast at least 4.5:1, touch targets at least 44px.
- UI text (Slovak) lives in one dictionary file, `src/lib/strings.js`, never inline in components.
- Times from the API carry the Europe/Bratislava offset. Read them only through `lib/formatDate` (`localDate`, `formatTime`, `minutesOfDay`), never by cutting the string, and build times you send with `localIso`, never with a fixed `+01:00`.
- Prices are numbers in code and formatted in one helper (`lib/formatPrice`) as Slovak currency, e.g. `0,80 €` (use `Intl.NumberFormat('sk-SK', ...)`).
- Do not store anything important in localStorage.
- CI runs `npm ci` and `npm run build` on every pull request, so `package-lock.json` must be committed in sync with `package.json`, and the build must pass.

## Workflow

- Commands (run inside `frontend/`): `npm run dev`, `npm run build`, `npm run lint`
- After `git pull`, run `npm install` if `package.json` or `package-lock.json` changed.
- Before saying a task is done: run lint and build, and report what you checked.
- Git and PR rules are in the root `../CLAUDE.md`.
