import unicodedata
from dataclasses import replace
from datetime import UTC, datetime
from typing import get_args

import pytest

from app.db.seed import build_rows
from app.domain.avatar import AVATAR_COLORS, avatar_color
from app.domain.customer import last_initial
from app.mock.customers import MOCK_CUSTOMERS
from app.schemas.owner import AvatarColor, CustomerRead
from app.services.owner_reservations import _owner_reservation
from app.tests.owner_helpers import reservation as make_reservation


def test_the_colour_names_are_fixed() -> None:
    # Reordering or renaming would change every user's colour.
    assert AVATAR_COLORS == (
        "indigo", "teal", "forest", "burgundy", "ocean",
        "plum", "slate", "umber", "emerald", "magenta",
    )
    assert get_args(AvatarColor) == AVATAR_COLORS


def test_avatar_color_is_deterministic_and_from_the_tuple() -> None:
    for user_id in range(200):
        assert avatar_color(user_id) == avatar_color(user_id)
        assert avatar_color(user_id) in AVATAR_COLORS


def test_ids_1_to_20_cover_all_ten_colours() -> None:
    assert {avatar_color(user_id) for user_id in range(1, 21)} == set(AVATAR_COLORS)


def test_changing_the_name_never_changes_the_colour() -> None:
    from app.mock.spots import MOCK_SPOTS

    spot = MOCK_SPOTS[0]
    booking = make_reservation(1, spot.id, "2098-12-15T17:00:00+01:00", "2098-12-15T18:00:00+01:00")
    now = datetime(2098, 12, 1, tzinfo=UTC)
    contact = MOCK_CUSTOMERS[booking.customer_id]
    renamed = replace(contact, first_name="Zuzana", last_name="Žiaková")

    before = _owner_reservation(booking, spot, contact, now).customer
    after = _owner_reservation(booking, spot, renamed, now).customer

    assert before.avatar_color == after.avatar_color == avatar_color(booking.customer_id)
    assert after.last_initial == "Ž"


@pytest.mark.parametrize(
    ("last_name", "initial"),
    [
        ("Žiaková", "Ž"),
        ("Ľupták", "Ľ"),
        ("Čierna", "Č"),
        ("šimko", "Š"),
        ("  Horváthová ", "H"),
        (unicodedata.normalize("NFD", "Žiak"), "Ž"),  # Z typed with a separate combining caron
        ("ßmith", "ß"),  # its upper case "SS" would be two characters
        ("", None),
        ("   ", None),
    ],
)
def test_last_initial(last_name: str, initial: str | None) -> None:
    assert last_initial(last_name) == initial
    if initial is not None:
        assert len(initial) == 1


def test_customer_read_never_has_the_last_name() -> None:
    assert set(CustomerRead.model_fields) == {"first_name", "last_initial", "avatar_color", "phone"}


def test_mock_last_names_match_the_seed() -> None:
    seeded = {user.id: user.last_name for user in build_rows().users if user.id in MOCK_CUSTOMERS}

    assert seeded == {user_id: contact.last_name for user_id, contact in MOCK_CUSTOMERS.items()}
