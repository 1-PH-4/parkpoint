import app.models  # noqa: F401
from app.db.base import Base


def test_all_tables_are_registered():
    assert set(Base.metadata.tables) == {
        "users",
        "spots",
        "spot_photos",
        "spot_weekly_windows",
        "spot_availability_overrides",
        "vehicles",
        "bookings",
        "parking_prediction_data",
    }


def test_spot_description_is_never_null():
    column = Base.metadata.tables["spots"].columns["description"]

    assert column.nullable is False
    assert column.server_default is not None


def test_spot_city_is_optional():
    assert Base.metadata.tables["spots"].columns["city"].nullable is True


def test_prediction_data_does_not_copy_other_tables():
    columns = set(Base.metadata.tables["parking_prediction_data"].columns.keys())

    assert columns == {
        "id",
        "spot_id",
        "booking_id",
        "starts_at",
        "ends_at",
        "status",
        "recorded_at",
    }


def test_spot_photos_are_deleted_with_their_spot():
    foreign_key = next(iter(Base.metadata.tables["spot_photos"].foreign_keys))

    assert foreign_key.ondelete == "CASCADE"
