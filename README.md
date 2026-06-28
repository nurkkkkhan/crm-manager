# Engineer Group CRM

Corporate CRM for ТОО "Engineer Group" — client management, sales pipeline,
tasks, user roles, and notifications.

**Stack:** FastAPI + SQLAlchemy + SQLite (backend) · React + Vite + Tailwind (frontend)

## Deploy with Docker (recommended for VPS)

```bash
cp .env.example .env          # then fill in SECRET_KEY, ADMIN_EMAIL, ADMIN_PASSWORD
docker compose up -d --build
```

The database starts empty. On first boot a single admin account is created
from `ADMIN_EMAIL` / `ADMIN_PASSWORD`; log in with those and add your data.

The app is served on **port 80**. nginx serves the built React app and
reverse-proxies `/api` to the backend, so it's all same-origin — open
`http://<your-server-ip>/`.

- The backend container is **not** exposed to the host; only nginx (port 80) is
  public.
- The SQLite database persists in the `crm-data` named volume across restarts
  and rebuilds.
- Generate the secret with `openssl rand -hex 32` and put it in `.env`. The
  backend refuses to start without a real `SECRET_KEY`.

Common operations:
```bash
docker compose logs -f          # tail logs
docker compose down             # stop (keeps the data volume)
docker compose down -v          # stop and delete the database volume
```

To put it behind a domain with HTTPS, terminate TLS at a reverse proxy
(Caddy / Traefik / nginx) in front of port 80.

## Run locally (without Docker)

### Backend
```bash
cd backend
python3 -m venv venv
venv/bin/pip install -r requirements.txt
export SECRET_KEY=$(openssl rand -hex 32)
export ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=changeme
venv/bin/uvicorn main:app --reload --port 8000
```
API docs at http://localhost:8000/docs. On first start the database is created
and the admin account above is added.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
App at http://localhost:5173 (proxies `/api` → backend on :8000).

## Features
- **Auth** — JWT login, role-based access (admin / manager)
- **Clients** — CRUD, search, detail view with linked deals & tasks
- **Deals** — Kanban board across 6 stages with drag-and-drop
- **Tasks** — list with status filters, overdue highlighting, mark done
- **Users** — admin-only management
- **Notifications** — bell feed, fired on deal stage changes & task assignment
- **Dashboard** — KPIs and deals-by-stage chart

Managers see only records assigned to them; admins see everything and can
delete records and manage users.
