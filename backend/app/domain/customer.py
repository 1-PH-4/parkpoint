from dataclasses import dataclass


@dataclass(frozen=True)
class CustomerContact:
    """What an owner may see about the customer of a reservation (specification 9a)."""

    first_name: str
    # None when the user has no phone number saved.
    phone: str | None
