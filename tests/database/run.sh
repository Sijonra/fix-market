#!/bin/bash
# Только для локального PostgreSQL 17. Никаких URL или параметров удалённой БД.
set -euo pipefail
cd "$(dirname "$0")/../.."
export PATH="${PG17_BIN:-$HOME/Applications/Postgres.app/Contents/Versions/17/bin}:$PATH"
unset PGHOSTADDR PGSERVICE PGSERVICEFILE PGOPTIONS PGPASSWORD
export LC_ALL=C PGCLIENTENCODING=UTF8 PGUSER=postgres PGPORT=5432
[[ $(postgres --version) == *" 17."* ]] || { echo 'Нужен PostgreSQL 17 (PG17_BIN)' >&2; exit 1; }
work=$(mktemp -d /tmp/fix-market.XXXXXXXX)
export PGHOST="$work"
cleanup() {
  if [[ -f "$work/data/postmaster.pid" ]]; then
    pg_ctl -D "$work/data" -m fast -w stop || return 1
  fi
  rm -rf -- "$work"
}
trap cleanup EXIT
initdb -D "$work/data" -U postgres -E UTF8 --locale=C --auth-local=trust --auth-host=reject >/dev/null
pg_ctl -D "$work/data" -l "$work/log" -o "-c listen_addresses='' -k $work" -w start || {
  cat "$work/log" >&2
  exit 1
}
sql() {
  psql -X -q -v ON_ERROR_STOP=1 -v VERBOSITY=terse -d "$db" "$@"
}

db=postgres
sql -c "CREATE ROLE anon NOLOGIN NOBYPASSRLS; CREATE ROLE authenticated NOLOGIN NOBYPASSRLS;"

db=fix_market_test
createdb --maintenance-db=postgres "$db"
sql -f tests/database/auth.sql

for file in supabase/migrations/*.sql; do
  echo "Применяем ${file##*/}"
  sql -f "$file"
done
sql -f tests/database/privileges.sql
sql -f tests/database/rls.sql
