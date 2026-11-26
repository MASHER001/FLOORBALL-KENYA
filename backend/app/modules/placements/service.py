"""
Public advertisement placement reads.
"""

from typing import Any

from app.modules.placements import repository as repo


def list_placements() -> list[dict[str, Any]]:
    return repo.list_placements()


def get_placement(slug: str) -> dict[str, Any] | None:
    return repo.get_placement_by_slug(slug)