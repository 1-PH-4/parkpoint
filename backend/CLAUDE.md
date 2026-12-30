# ParkPoint — backend

FastAPI + PostgreSQL API for ParkPoint. Shared project rules (screens, language, git and PR workflow) are in the root `../CLAUDE.md`; read it first. The frontend (`../frontend/`, see its `CLAUDE.md`) uses mock data until this API is ready, so the shape of every response must match that mock data.

## Stack

- Python 3.12+, FastAPI, Uvicorn. Pydantic v2 for input and output schemas.
- SQLAlchemy 2.0 in **async** style (`asyncpg`, `Mapped[...]` models). Sessions come only from the `get_db` dependency.
- PostgreSQL with **PostGIS**, through GeoAlchemy2 (`Geography("POINT", srid=4326)`). Distances are in meters, queried with `ST_DWithin`. PostGIS and MapLibre both use `(longitude, latitude)` order. Spot coordinates in API responses use `position: [longitude, latitude]`, matching the frontend mock data. Never mix up coordinate order or send raw PostGIS values to the client.
- Alembic for migrations (async template).
- scikit-learn + joblib for the only AI feature: the suggested ideal price for a spot.
- pytest + httpx for tests, ruff for lint.
- API: every route lives under `/api` (for example `GET /api/health` returns `{"status": "ok"}`). Field names are `snake_case`. Prices are **numbers** in JSON (Pydantic v2 sends `Decimal` as a string, so use `float` in response schemas). Dates and times are ISO 8601 and timezone-aware: store and compare them in UTC, and send them in responses with the Europe/Bratislava offset (`2026-12-15T08:00:00+01:00`, `+02:00` in summer), so the date and clock time in the string are local Košice time. Input may use any offset. Agree the JSON shape with the frontend owner before building on it, and match the mock data in `../frontend/src/api/mock/`. Do not guess field names.
- The API never returns Slovak text. UI text lives in the frontend; errors are English messages or codes.
- No authentication in the prototype: no login, tokens or password handling. Where an owner or renter is needed, use one fixed demo user. The demo owner's registration starts incomplete in memory and is marked complete by `POST /api/spots/owner/registration/complete` only when all mock registration steps are marked complete; this saves the account-wide provider type and applies it to pending spots, but does not perform identity or Stripe verification. Spot creation gets provider type only from completed registration. No real payment code either: payments in the app are mock data.
- Settings come only from `app/core/config.py`. The shared `.env` lives in the repo root, not in `backend/`, so the settings class uses `env_file="../.env"` and the server is started from `backend/`. Never hard-code secrets, URLs or keys.
- `DATA_SOURCE` selects `mock` (default) or `db`. `db` uses `SqlSpotRepository` (`app/repositories/sql_spots.py`, with the row mapping in `sql_rows.py`), which stores everything in PostgreSQL. In `db` mode, `get_spot_repository` gives every request its own session and transaction, committed when the route succeeds and rolled back when it raises. The pinned FastAPI 0.115 ends a `yield` dependency before sending the response, so the commit happens first; newer FastAPI versions end it after the response by default, so an upgrade must add `scope="function"` to every `Depends(get_spot_repository)`. Repository methods never commit by themselves. The demo owner and customer are user 1, as in the seed, and a spot's `provider_type` comes from its owner's account.
- Public nearby-search results include the exact position stored with each listing, returned in `position: [longitude, latitude]`. Keep the street address, description and entry code out of public results; release the address after payment and the code only at its release time. The public schedule is exposed both as per-day `weekly_windows` for booking and `availability.windows` for filtering; legacy `days`/`from`/`to` remain for mock compatibility. With `DATA_SOURCE=mock`, availability changes live in memory and are lost when the process restarts; with `db` they are stored. Device GPS coordinates must never be sent to the API; coordinates from an address the customer explicitly selects may be used as the nearby-search center.
- Availability windows (weekly and one-off, also in spot creation) use 30-minute steps, validated by one shared helper, `validate_window_times` in `app/schemas/availability.py`. A window whose end is before its start continues into the next day. `"00:00"` to `"00:00"` is the all-day window: the whole calendar day in Košice time, which is 23 or 25 hours on daylight-saving change days. It is the only case where start and end may be equal, and responses keep it as `"00:00"`/`"00:00"`. `window_bounds` treats an end at or before the start as the next day, so the confirmed-reservation checks see the full window. A spot always has at least one weekly window (specification 32a, open point 9): `POST /api/spots` without one, `PUT .../availability/weekly` with an empty list and `PUT .../status` to `active` for a spot without one answer 422; the owner pauses a spot instead of switching off its last day.
- The spot description is optional: `""` when the owner wrote none, never `null`, at most 200 characters, stored as sent. Owner and reservation responses return `""` in that case.
- `GET /api/spots/{id}` returns one active listing in the nearby-search shape (404 for paused, pending or deleted ones). Spots carry `city` (the municipality) next to `district`: `POST /api/spots` takes an optional `city` from the address lookup, and a missing or empty one is `null` in every response.
- Owner endpoints follow the frontend mocks `ownerIncome.js`, `ownerReservations.js` and `ownerSpotReservations.js`. `GET /api/owner/overview` returns `income` (`days`: the last seven Košice days, today last; `week_total` from Monday and `month_total` from the 1st, both up to today) and `reservations` of the demo owner's spots, without cancelled ones. A reservation's earnings are the owner's share (price × hours), stored at booking and counted on the Košice date it starts. `vehicle` has only `plate` for now (`name`, `color`, `photo` are `null`: a reservation does not store them yet), and `customer` comes from fixed mock customer records. `customer.phone` becomes `null` 24 hours after the reservation ends; the 24 hours are a placeholder until the team decides specification open point 7 (GDPR). `GET /api/spots/{id}/reservations` lists the confirmed reservations of one owner spot as `starts_at`, `ends_at`, `plate`. The running app (not the tests) starts with demo reservations at the owner's spots, placed around the real start time (`app/mock/reservations.py`).
- `DELETE /api/spots/{id}` is a soft delete of one of the demo owner's listings: it disappears from the owner list, search, the public detail and the calendar, while past reservations still show it. It answers 409 while the spot has an upcoming or in-progress confirmed reservation.
- Customer notifications use the frontend mock shape (`id`, `kind`, `title`, `body`, `created_at`, `is_read`) via `GET` and `PATCH /api/notifications`; notifications are scoped to the fixed demo customer, kept in memory in mock mode and stored in `db` mode.
- Vehicles of the fixed demo customer (`app/services/vehicles.py`, its own `VehicleRepository` from `get_vehicle_repository`; in memory in mock mode, starting with `app/mock/vehicles.py`, stored in `db` mode): `GET`/`POST /api/vehicles`, `PUT`/`DELETE /api/vehicles/{id}` and `PUT /api/vehicles/{id}/default` (returns the whole list). The shape follows `frontend/src/api/mock/vehicles.js` without `card_gradient` (the frontend picks card colours itself); `name` is `brand model`, `color` is `""` when empty, never `null`, and the API field `photo` is the `photo_url` column. Only Slovak plates (`AA 999 AA`), normalized like the frontend's `normalizePlate`; a plate appears once per user (409). `year` is 1950 to the current Košice year. Exactly one default vehicle while the user has any: the first one added, and after deleting the default the remaining one with the lowest `id`; the list has the default first. Every change locks the user's row first (`SELECT ... FOR UPDATE`), so these checks see every committed change. Deleting a vehicle keeps reservations unchanged (they store their own copy of name and plate).
- Reservations (in memory in mock mode, stored in `db` mode): `POST /api/reservations` confirms an immediately successful mock payment, while a server-side task releases entry codes five minutes before start and records the matching notification. `POST /api/reservations/{id}/cancel` cancels free of charge until 60 minutes before the start (409 after that or when it is already cancelled) and frees the slot. The mock price uses the same 12 % fee and half-up rounding as `frontend/src/lib/bookingPrice.js`. The demo owner's listings are spots 1 and 6, the same as `frontend/src/api/mock/ownerSpots.js`. Reservation `status` is `upcoming`, `completed` or `cancelled`, the same values as the frontend mock; "in progress" is an upcoming reservation whose start has passed. No real payment is made; in mock mode this state is lost when the process restarts.
- CORS: allow `http://localhost:5173` and the production frontend address from settings. Never `*`.
- Approved dependencies: `fastapi`, `uvicorn[standard]`, `sqlalchemy`, `asyncpg`, `alembic`, `pydantic-settings`, `tzdata`, `geoalchemy2`, `scikit-learn`, `joblib`, `pytest`, `httpx`, `ruff`. Do NOT add any other dependency without asking first.

## Project structure

```
backend/
  app/
    main.py       creates the app, CORS, includes routers, loads the ML model at startup
    api/
      deps.py     shared dependencies (get_db)
      routes/     one thin file per resource: spots.py, bookings.py, ...
    core/         config.py (settings)
    db/           base.py, session.py, seed.py (demo data)
    domain/       plain-Python domain objects and geographic helpers
    mock/         in-memory fixtures, including private fields
    models/       SQLAlchemy models
    repositories/ repository Protocols and data-source implementations
    schemas/      Pydantic schemas (SpotCreate, SpotRead, ...)
    services/     business logic and database queries (nearby search, bookings, price suggestion)
    ml/           train.py, predict.py, model.joblib
    tests/
  alembic/        migrations (alembic.ini is in backend/)
  requirements.txt
```

Where does new code go? A route only reads the request, calls a service, and returns a schema: it goes to `api/routes/`. Anything that decides something or queries the database goes to `services/`. A table goes to `models/`, with a migration. The JSON shape goes to `schemas/`. Anything about the price model stays in `ml/`.

## Code rules

- Routes are thin. No business logic and no database queries inside route functions.
- Use separate schemas for input and output. Never return SQLAlchemy objects or password-like fields; always return a schema.
- Use `async def` for routes and services that touch the database. Add type hints.
- Raise `HTTPException` with the right status (404 not found, 400 or 422 invalid input). Do not swallow errors silently.
- Use `logging`, not `print`.
- Prefer the simplest solution that works. No clever abstractions, no premature optimization. If a file grows past ~150 lines, propose a split.
- Every new route gets tests: at least one success case and one error case. Tests must not touch the developer's real data: use a separate test database or a mocked session.
- `SqlSpotRepository` is tested against a real database: set `TEST_DATABASE_URL` (see `.env.example`) to a local database whose name ends with `_test`. The tests refuse any other host or name, take the schema from `alembic downgrade base` and `upgrade head` (never `create_all`), and are skipped when it is not set. CI sets it to its own PostGIS service container, so there they always run. The `spot_repository_factory` fixture runs the nearby-search endpoint tests on both repositories.
- Keep `requirements.txt` in sync with what the code imports. CI installs from it.

## Database

- Every schema change is an Alembic migration. Never use `create_all`, and never change tables by hand.
- Create migrations with `alembic revision --autogenerate -m "..."`, then **read** the file before keeping it (autogenerate misses things, especially PostGIS columns and indexes).
- Never edit a migration that is already merged: create a new one.
- The first migration enables PostGIS: `CREATE EXTENSION IF NOT EXISTS postgis`.
- Add a spatial index to every geography column used for searching.
- Prices are `Numeric(8, 2)` in the database.
- Local database: Docker Compose service `db` (`docker compose up -d db` from the repo root). Never run `docker compose down -v` or delete data without asking first.
- `app/db/seed.py` fills the database with demo spots, so everyone's map has data.
- Bookings and capacity: `spots.capacity` is 1 to 10 (NOT NULL, default 1). The database does not stop overbooking, because an exclusion constraint cannot count to N. Every action that changes what can be booked runs in one transaction that first locks the spot row with `SELECT ... FOR UPDATE`: creating a booking (count the confirmed bookings overlapping each 30-minute slot and insert only if every slot stays below capacity), deleting a spot (refused while a confirmed booking has not ended), pausing a spot (confirmed bookings stay; pausing never cancels them), lowering capacity (refused if confirmed overlapping bookings would exceed it) and blocking an availability window (refused if it covers a confirmed booking). No other code path inserts bookings (the seed fills an empty database only). This is `get_by_id_for_update` in the repository: the services above call it before they read or change bookings, and `SqlSpotRepository` reads the spot's bookings only after the lock is held, so the capacity check sees every booking committed before it. A booking takes the lock before its `attempt_id` lookup, so a retried payment cannot book twice, and a cancellation re-reads the reservation after the lock, so it notifies once. Capacity cannot be edited yet; when it can, lowering it follows the same rule. `app/tests/test_sql_spot_repository_writes.py` runs these actions in parallel transactions (for example two bookings for the last free place: exactly one succeeds); it needs `TEST_DATABASE_URL`, which CI sets.
- Deleted spots: `spots.deleted_at` is set instead of deleting the row, so past bookings keep their spot. Every query for spots filters on `deleted_at IS NULL`, except views of past bookings; the location index is partial on the same condition. A spot cannot be deleted while a confirmed booking has not ended, and a deleted spot cannot be booked, so its address and entry code never reach anyone new.
- Users: `email` is stored as typed but unique without regard to case (`uq_users_email_lower` on `lower(email)`), so every lookup by email uses `lower(email) = lower(:email)`. `provider_type` is account-wide and saved when the owner registration is completed (`owner_registration_completed_at`); a public spot's `provider_type` comes from its owner through a join. Spots of an owner without a completed registration stay `pending` and cannot become `active`.
- `notifications` stores the API's notification shape. `kind` is plain text without a CHECK; the backend uses `booking_cancelled`, `code_released` and `code_changed` today.
- The seed's users 1 to 4 are the same people as `app/mock/customers.py`. User 1 owns spots 1 and 6, user 5 the other private spots and user 6 the business ones, because a spot's provider type comes from its owner. It also seeds the demo owner reservations from `app/mock/reservations.py`, placed around the time it runs.

## AI

- Train offline with `ml/train.py`. The app loads `model.joblib` once at startup (in the lifespan function), never per request.
- Keep the model file small (a few MB) and never commit real personal data.
- Until a trained model exists, the price suggestion endpoint returns a simple rule-based price in the final response shape, so the frontend can already use it.
- Availability prediction (the Predikcia map layer): `ml/train_availability.py` trains `ml/availability_model.joblib` offline from `parking_prediction_data` joined with `spots` and `bookings` (`TRAINING_QUERY` in `db/export_training_data.py`). It is loaded once at startup, so restart the backend after training. `GET /api/predictions/availability?at=` (ISO 8601 with an offset, default now) returns `at`, `is_day_off`, `cell_size`, `trained_at`, `is_mock` and `cells` (`position`, `taken` 0 to 1, `confidence` 0 to 1). The numbers are about ParkPoint spots only, not about parking on the street, and the UI must not promise more. Spots anywhere in Slovakia count (`in_slovakia` in `ml/features.py`). One answer covers the whole country, so the client never has to send where the user is looking (see the GPS rule above); its size grows with the number of spots, about 260 KB compressed for 1000. Places without enough history at that time of day are missing. It answers 503 while no model is trained and 422 for a time without an offset or more than a year away.
- `ml/holidays.py` lists the Slovak days off by law; check it when the law changes. `db/seed_prediction.py` fills a LOCAL database with mock spots, bookings and history and refuses any other: the spots are bookable and the history is append-only, so they must never reach Supabase.
- `python -m app.ml.train_availability --mock` trains on made-up data without a database, for a demo on a server. Such a model (and one trained on a database with mock bookings, `PP-T...`) has `is_mock` and the map shows "Ukážkové dáta". Its scores describe the simulation and say nothing about real parking.
- Real history: with `DATA_SOURCE=db` a background task (`services/availability_history.py`) adds the state of every spot for each finished hour to `parking_prediction_data`: `reserved` when no place was left, `available`, `blocked` or `inactive`, and no row when the spot was not offered. An hour is split into more rows at the exact minute when the state changed, so any booking time works and the booking `STEP` does not matter; the training weighs every row by its length. A pause between bookings must never be stored in a booking's `starts_at` and `ends_at`, or the history would count it as taken. It writes after the hour ends, so a cancelled booking never counts as taken; missed hours are added after a restart, at most 7 days back. An advisory lock keeps two backends from writing the same hour. Train again to use the new rows.

## Workflow

- Commands (run inside `backend/` with the `.venv` active): `pip install -r requirements.txt`, `uvicorn app.main:app --reload`, `ruff check .`, `python -m pytest`, `alembic upgrade head`. API docs: http://127.0.0.1:8000/docs
- CI runs `ruff check .`, `alembic upgrade head` and `alembic check` on an empty PostGIS database (`postgis/postgis:16-3.4`, as in `docker-compose.yml`), and `python -m pytest` with the database tests, on every pull request, so all must pass. Render starts the app with `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Migrations never run automatically, neither on deploy nor at app startup: run `alembic upgrade head` by hand, first on a copy of the database, then on the shared one.
- Before saying a task is done: run `ruff check .` and `python -m pytest`, check a changed route on the `/docs` page, and report what you checked. If you changed a model, confirm that the migration exists and `alembic upgrade head` works.
- Changes to models and migrations need review from the database owner, changes to `ml/` from the AI owner.
- Git and PR rules are in the root `../CLAUDE.md`.
