
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str
    FRONTEND_ORIGIN: str | None = None
    DATA_SOURCE: Literal["mock", "db"] = "mock"
    # Only for the tests of the SQL repository: a local database whose name ends
    # with _test (app/tests/sql_helpers.py). Unset, those tests are skipped.
    TEST_DATABASE_URL: str | None = None

    model_config = SettingsConfigDict(
        env_file="../.env",
        extra="ignore",
    )


settings = Settings()
