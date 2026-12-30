import unicodedata
from dataclasses import dataclass


@dataclass(frozen=True)
class CustomerContact:
    """What an owner may see about the customer of a reservation (specification 9a), and the last name
    the initial is taken from. The full last name never leaves the server."""

    first_name: str
    last_name: str
    # None when the user has no phone number saved.
    phone: str | None


def last_initial(last_name: str) -> str | None:
    """The first letter of the last name in upper case ("Horváthová" gives "H", "žiak" gives "Ž").

    Always exactly one character: NFC joins a letter typed as a base letter and a combining mark
    ("Z" + caron) into one, and a letter whose upper case is longer ("ß" gives "SS") stays as it is.
    None when the last name is empty.
    """
    name = unicodedata.normalize("NFC", last_name).strip()
    if not name:
        return None
    upper = name[0].upper()
    return upper if len(upper) == 1 else name[0]
