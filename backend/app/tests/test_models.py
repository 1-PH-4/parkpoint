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
        "notifications",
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


def test_one_off_override_times_follow_the_weekly_window_rule():
    table = Base.metadata.tables["spot_availability_overrides"]
    check = next(
        constraint
        for constraint in table.constraints
        if constraint.name == "ck_spot_availability_overrides_times"
    )
    text = str(check.sqltext)

    assert "kind = 'blocked' AND start_time IS NULL AND end_time IS NULL" in text
    assert "start_time <> end_time" in text
    assert "start_time = '00:00' AND end_time = '00:00'" in text


def test_spot_capacity_is_required_with_default_one_and_at_most_ten():
    table = Base.metadata.tables["spots"]
    column = table.columns["capacity"]
    check = next(c for c in table.constraints if c.name == "ck_spots_capacity")

    assert column.nullable is False
    assert column.server_default.arg == "1"
    assert str(check.sqltext) == "capacity BETWEEN 1 AND 10"


def test_deleted_spot_keeps_its_row_and_leaves_the_search_index():
    table = Base.metadata.tables["spots"]
    index = next(i for i in table.indexes if i.name == "idx_spots_location")

    assert table.columns["deleted_at"].nullable is True
    assert [column.name for column in index.columns] == ["location"]
    assert index.dialect_options["postgresql"]["using"] == "gist"
    assert str(index.dialect_options["postgresql"]["where"]) == "deleted_at IS NULL"


def test_user_email_is_unique_without_regard_to_case():
    table = Base.metadata.tables["users"]
    index = next(i for i in table.indexes if i.name == "uq_users_email_lower")

    assert index.unique is True
    assert [str(expression) for expression in index.expressions] == ["lower(users.email)"]
    assert not any(column.unique for column in table.columns)


def test_user_provider_type_and_registration_rules():
    table = Base.metadata.tables["users"]
    checks = {c.name: str(c.sqltext) for c in table.constraints if c.name and c.name.startswith("ck_")}

    assert table.columns["provider_type"].nullable is True
    assert table.columns["owner_registration_completed_at"].nullable is True
    assert checks["ck_users_provider_type"] == "provider_type IN ('business', 'private')"
    assert checks["ck_users_registration_provider_type"] == (
        "owner_registration_completed_at IS NULL OR provider_type IS NOT NULL"
    )


def test_notifications_match_the_api_shape():
    table = Base.metadata.tables["notifications"]
    foreign_key = next(iter(table.foreign_keys))

    assert set(table.columns.keys()) == {
        "id",
        "user_id",
        "kind",
        "title",
        "body",
        "created_at",
        "is_read",
    }
    assert foreign_key.ondelete == "CASCADE"
    assert not table.constraints - {table.primary_key, *table.foreign_key_constraints}

