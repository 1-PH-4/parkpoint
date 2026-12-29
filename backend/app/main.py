
import asyncio
import logging
from collections.abc import AsyncIterator, Awaitable, Callable
from contextlib import asynccontextmanager
from datetime import UTC, datetime
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.routes.notifications import router as notifications_router
from app.api.routes.owner import router as owner_router
from app.api.routes.predictions import router as predictions_router
from app.api.routes.reservations import router as reservations_router
from app.api.routes.spots import router as spots_router
from app.api.routes.vehicles import router as vehicles_router
from app.core.config import settings
from app.db.session import AsyncSessionLocal, get_db
from app.repositories.sql_spots import SqlSpotRepository
from app.services.availability_history import record_finished_hours
from app.services.availability_prediction import load_model

logger = logging.getLogger(__name__)
CODE_RELEASE_INTERVAL_SECONDS = 10
HISTORY_INTERVAL_SECONDS = 300


async def _release_in_database(now: datetime) -> None:
    # Its own session and transaction on every pass, like a request.
    async with AsyncSessionLocal() as session, session.begin():
        await SqlSpotRepository(session).release_due_entry_codes(now)


async def _release_due_codes(release: Callable[[datetime], Awaitable[None]]) -> None:
    while True:
        try:
            await release(datetime.now(UTC))
        except Exception:
            # Without this, one bad reservation would stop every later code release without a trace.
            logger.exception("Releasing due entry codes failed")
        await asyncio.sleep(CODE_RELEASE_INTERVAL_SECONDS)


async def _record_history() -> None:
    async with AsyncSessionLocal() as session, session.begin():
        added = await record_finished_hours(session, datetime.now(UTC))
    if added:
        logger.info("Added %s rows to the availability history", added)


async def _keep_recording_history() -> None:
    while True:
        try:
            await _record_history()
        except Exception:
            # The next pass adds the missed hours, so nothing is lost.
            logger.exception("Recording the availability history failed")
        await asyncio.sleep(HISTORY_INTERVAL_SECONDS)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    app.state.availability_model = load_model()
    if settings.DATA_SOURCE == "mock":
        from app.api.deps import memory_spot_repository

        release = memory_spot_repository.release_due_entry_codes
    else:
        release = _release_in_database
    tasks = [asyncio.create_task(_release_due_codes(release))]
    if settings.DATA_SOURCE == "db":  # mock bookings are not in the database
        tasks.append(asyncio.create_task(_keep_recording_history()))
    try:
        yield
    finally:
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)


app = FastAPI(title="ParkPoint", lifespan=lifespan)
# The prediction of the whole country is about ten times smaller this way.
app.add_middleware(GZipMiddleware, minimum_size=2000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin
        for origin in ("http://localhost:5173", settings.FRONTEND_ORIGIN)
        if origin
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(spots_router)
app.include_router(notifications_router)
app.include_router(reservations_router)
app.include_router(owner_router)
app.include_router(predictions_router)
app.include_router(vehicles_router)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/health/db")
async def health_db(db: Annotated[AsyncSession, Depends(get_db)]):
    try:
        await db.execute(text("SELECT 1"))
    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed",
        ) from None

    return {
        "status": "ok",
        "database": "connected",
    }
