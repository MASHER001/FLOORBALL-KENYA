from fastapi import APIRouter, HTTPException, status

from app.modules.officials import repository as official_repo
from app.modules.sponsors import repository as sponsor_repo


router = APIRouter(tags=["Frontend compatibility"])


@router.get("/public/home")
def public_home():
    return {
        "featured_competitions": [],
        "latest_news": [],
        "statistics": {
            "leagues": 0,
            "teams": 0,
            "players": 0,
            "counties": 47,
        },
    }


@router.get("/public/about")
def public_about():
    return {
        "title": "FloorballKenya",
        "description": "Kenya's platform for leagues, teams, players, matches, news and equipment.",
    }


@router.get("/officials")
def public_officials(limit: int = 100, offset: int = 0):
    try:
        items = official_repo.list_all(limit=limit, offset=offset)
    except RuntimeError:
        items = []
    return {"items": items, "total": len(items)}


@router.get("/partners")
def partners():
    try:
        return sponsor_repo.list_public()
    except RuntimeError:
        return []


@router.get("/partners/packages")
def partner_packages():
    try:
        return sponsor_repo.list_packages()
    except RuntimeError:
        return []


@router.get("/rules")
def rules():
    return {
        "equipment": {"title": "Equipment", "body": "Floorball is played indoors with lightweight sticks and a plastic ball."},
        "positions": {"title": "Positions", "body": "Teams field five outfield players and one goalkeeper."},
        "fouls": {"title": "Fouls", "body": "High sticks, tackling, holding and obstruction are punished under floorball rules."},
        "penalties": {"title": "Penalties", "body": "Penalty shots are awarded for fouls that prevent a clear scoring opportunity."},
        "match": {"title": "Match procedure", "body": "Matches are played in three periods with substitutions allowed throughout."},
    }


@router.get("/regions")
def regions():
    return [
        {"name": "Nairobi"}, {"name": "Mombasa"}, {"name": "Kisumu"},
        {"name": "Nakuru"}, {"name": "Kiambu"}, {"name": "Uasin Gishu"},
    ]


@router.get("/search")
def search(q: str = ""):
    if not q.strip():
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Search query is required")
    return {"query": q.strip(), "items": []}
