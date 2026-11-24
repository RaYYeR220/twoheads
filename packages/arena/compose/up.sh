#!/bin/bash
# Start the arena and (re)create the oracle's read-only database role.
set -euo pipefail
cd "$(dirname "$0")"
if [ ! -f .env ]; then
  {
    echo "ARENA_DB_PASSWORD=$(openssl rand -hex 24)"
    echo "ARENA_DJANGO_SECRET=$(openssl rand -hex 32)"
    echo "ARENA_WAREHOUSE_SECRET=$(openssl rand -hex 32)"
    echo "ARENA_ORACLE_DB_PASSWORD=$(openssl rand -hex 24)"
  } > .env
  chmod 600 .env
fi
set -a; . ./.env; set +a
docker compose up -d
until curl -fsS http://127.0.0.1:8000/health/liveness/ >/dev/null 2>&1; do sleep 3; done
docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U postgres -d flagsmith <<SQL
DO \$\$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'oracle_ro') THEN
    CREATE ROLE oracle_ro LOGIN PASSWORD '${ARENA_ORACLE_DB_PASSWORD}';
  ELSE
    ALTER ROLE oracle_ro LOGIN PASSWORD '${ARENA_ORACLE_DB_PASSWORD}';
  END IF;
END \$\$;
GRANT CONNECT ON DATABASE flagsmith TO oracle_ro;
GRANT USAGE ON SCHEMA public TO oracle_ro;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM oracle_ro;
GRANT SELECT ON public.experimentation_sdkexperimentationevent TO oracle_ro;
SQL
echo "arena up; oracle DB url: postgresql://oracle_ro:***@127.0.0.1:55432/flagsmith"
