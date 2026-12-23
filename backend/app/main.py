
import asyncio
import logging
from collections.abc import AsyncIterator, Awaitable, Callable
from contextlib import asynccontextmanager
from datetime import UTC, datetime
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.routes.notifications import router as notifications_router
from app.api.routes.owner import router as owner_router
from app.api.routes.reservations import router as reservations_router
from app.api.routes.spots import router as spots_router
from app.core.config import settings
from app.db.session import AsyncSessionLocal, get_db
from app.repositories.sql_spots import SqlSpotRepository

logger = logging.getLogger(__name__)
CODE_RELEASE_INTERVAL_SECONDS = 10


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


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    if settings.DATA_SOURCE == "mock":
        from app.api.deps import memory_spot_repository

        release = memory_spot_repository.release_due_entry_codes
    else:
        release = _release_in_database
    release_task = asyncio.create_task(_release_due_codes(release))
    try:
        yield
    finally:
        release_task.cancel()
        try:
            await release_task
        except asyncio.CancelledError:
            pass


app = FastAPI(title="ParkPoint", lifespan=lifespan)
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
