from typing import Optional
from uuid import UUID

from pydantic import BaseModel


class PlacementPublic(BaseModel):
    id: UUID
    name: str
    description: Optional[str] = None
    slug: Optional[str] = None
    code: Optional[str] = None
    max_active: int = 1
    max_active_campaigns: Optional[int] = None
