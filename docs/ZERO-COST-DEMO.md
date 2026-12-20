# FreshMart zero-cost local demo

This runbook is for a local sales demonstration before purchasing production hosting. It is not a public production deployment.

## Requirements

- Windows with Docker Desktop, or Linux with Docker Engine and the Compose plugin.
- A free local port 3000 (or set `POS_PORT` in the local `.env` file).
- Demo-only data. Do not import customer records or enter real sales.

## 1. Configure local secrets

From the repository root:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and set unique values for:

- `POS_INITIAL_ADMIN_PASSWORD`
- `POS_DEVELOPER_USERNAME`
- `POS_DEVELOPER_PASSWORD`

Use long, unique passwords and keep `.env` on your machine. Never commit it, send it in screenshots, or paste it into an issue. The initial administrator password is only used when the database is created for the first time.

For a demo over plain local HTTP only, set `POS_COOKIE_SECURE=false`. Restore `true` when running behind HTTPS. Do not expose the local demo directly to the public internet.

## 2. Build and start

```bash
docker compose up -d --build
docker compose ps
docker compose logs --tail=100 pos
```

Open `http://localhost:3000` and sign in with the administrator password configured in the local `.env` file.

The Compose configuration explicitly sets:

- `POS_DB_PATH=/app/data/pos.db`
- `POS_BACKUP_DIR=/app/data/backups`

Both paths are inside the named `pos-data` volume. This is important because the local-development paths in `.env.example` must not override the persistent Docker paths.

## 3. Verify health and persistence

Confirm the container reports healthy:

```bash
docker compose ps
docker compose exec pos node -e "console.log({db:process.env.POS_DB_PATH,backups:process.env.POS_BACKUP_DIR})"
```

Expected paths are `/app/data/pos.db` and `/app/data/backups`.

To stop and restart the demo without deleting its data:

```bash
docker compose down
docker compose up -d
```

**Never use `docker compose down -v` when you need to preserve the demo database**; the `-v` option removes the named volume.

## 4. Demo safety checklist

- Use fictional products, customers, suppliers, and transactions.
- Change all initial credentials before any customer pilot.
- Keep the developer console private.
- Test a manual backup and restore using a separate disposable database.
- Do not configure live payment credentials; the current checkout is cash-only.
- Do not claim centralized SaaS, cloud synchronization, multi-tenant isolation, or automatic recurring billing. The current product is a separately installed POS with installation-local licensing.
- Do not treat a local demo, an ephemeral free host, or a laptop as a production service.

## 5. Before the first paid customer

Move the installation to a maintained VPS or another host with persistent storage. Configure a domain, HTTPS reverse proxy, firewall, restricted administrator access, encrypted off-site backups, restore drills, monitoring, and a documented recovery procedure. Keep one application instance per SQLite database.

The demo is ready for sales conversations only after the operator has verified the actual workflows on the target device and clearly explains the current installation and licensing boundaries.
