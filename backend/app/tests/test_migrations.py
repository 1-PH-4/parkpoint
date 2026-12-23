from alembic.config import Config

import app.models  # noqa: F401  (registers every table on Base)
from alembic import command
from app.db.base import Base


def _offline_sql(capsys) -> str:
    # Offline mode prints the SQL of every migration without a database.
    command.upgrade(Config("alembic.ini"), "head", sql=True)
    return capsys.readouterr().out


def test_every_table_has_row_level_security(capsys):
    sql = _offline_sql(capsys)

    for table in [*Base.metadata.tables, "alembic_version"]:
        assert f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY" in sql, table


def test_bookings_have_no_overlap_constraint(capsys):
    # Capacity is checked by the backend; an exclusion constraint would allow only one car.
    sql = _offline_sql(capsys)

    assert "ex_bookings_no_overlap" not in sql
    assert "EXCLUDE" not in sql
