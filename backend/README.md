FloorballKenya Backend
======================

FastAPI backend for competitions, teams, players, officials, marketplace, news,
payments, advertising, and administration.

## Run locally

```powershell
cd backend
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API documentation:

- Swagger: http://127.0.0.1:8000/docs
- Health: http://127.0.0.1:8000/health
- API prefix: http://127.0.0.1:8000/api/v1

Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and
`SUPABASE_JWT_SECRET` in `.env` before testing protected endpoints.
For production, set `ALLOWED_ORIGINS` in the backend deployment environment to
the exact frontend origin (for example,
`https://floorball-kenya-frontend.vercel.app`) plus any required local origins.