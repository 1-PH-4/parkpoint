# The colours of the circle with a user's initials (specification, open point 25). The client only shows the
# colour the server sends. Never reorder or rename these names: every user would change colour.
AVATAR_COLORS = (
    "indigo",
    "teal",
    "forest",
    "burgundy",
    "ocean",
    "plum",
    "slate",
    "umber",
    "emerald",
    "magenta",
)


def avatar_color(user_id: int) -> str:
    """Depends only on the stable user id, never on the name, so renaming never changes the colour."""
    return AVATAR_COLORS[user_id % len(AVATAR_COLORS)]
