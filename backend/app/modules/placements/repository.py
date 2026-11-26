from typing import Any, Optional

from app.database.supabase import get_supabase_admin


def list_placements() -> list[dict[str, Any]]:
    try:
        res = (
            get_supabase_admin()
            .table("advertisement_placements")
            .select("*")
            .execute()
        )
        items = res.data or []
        for item in items:
            item.setdefault("slug", item.get("code"))
            item.setdefault("max_active", item.get("max_active_campaigns", 1))
        return items
    except Exception:
        return []


def get_placement_by_slug(slug: str) -> Optional[dict[str, Any]]:
    try:
        res = (
            get_supabase_admin()
            .table("advertisement_placements")
            .select("*")
            .execute()
        )
        row = next(
            (
                item for item in (res.data or [])
                if item.get("code") == slug or item.get("slug") == slug
            ),
            None,
        )
        if row:
            row.setdefault("slug", row.get("code"))
            row.setdefault("max_active", row.get("max_active_campaigns", 1))
        return row
    except Exception:
        return None
