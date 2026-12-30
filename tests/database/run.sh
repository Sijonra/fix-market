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

files=(supabase/migrations/*.sql)
products=supabase/migrations/20261122184214_add_products_constraints.sql
brands=supabase/migrations/20261123173218_create_brands_table.sql
# Фиксируем границу t25, чтобы будущие миграции не меняли предмет аудита.
for db in original_order fix_market_test; do
  createdb --maintenance-db=postgres "$db"
  sql -f tests/database/auth.sql
  for file in "${files[@]}"; do
    [[ "$file" != "$products" ]] || break
    sql -f "$file"
  done
  if [[ "$db" == original_order ]]; then
    if sql -v VERBOSITY=verbose -f "$products" 2>"$work/error" || ! grep -Fq '42P01: relation "public.brands" does not exist' "$work/error"; then
      cat "$work/error" >&2
      echo 'Ожидалась ошибка зависимости products от brands' >&2
      exit 1
    fi
    echo "Ожидаемая ошибка исходного порядка подтверждена (42P01, public.brands)"
    [[ $(sql -Atc "SELECT is_nullable FROM information_schema.columns WHERE table_schema='public' AND table_name='products' AND column_name='is_active'") == YES ]]
  else
    sql -f "$brands"
    sql -f "$products"
    sql -f tests/database/rls.sql
  fi
done
