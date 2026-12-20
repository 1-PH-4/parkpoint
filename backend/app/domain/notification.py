from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class Notification:
    id: int
    kind: str
    title: str
    body: str
    created_at: datetime
    is_read: bool = False
