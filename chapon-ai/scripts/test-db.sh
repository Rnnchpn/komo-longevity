#!/usr/bin/env bash
# Applies the CHAPON AI migrations to a THROWAWAY PostgreSQL database and runs
# the behaviour tests. Never point this at a real Supabase project.
#
#   CHAPON_TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres scripts/test-db.sh
set -euo pipefail

url="${CHAPON_TEST_DATABASE_URL:?set CHAPON_TEST_DATABASE_URL to a throwaway database}"
case "$url" in
  *supabase.co*|*supabase.com*|*pooler.supabase*)
    echo "Refusing to run tests against a Supabase host." >&2
    exit 2
    ;;
esac

here="$(cd "$(dirname "$0")/.." && pwd)"
psql_() { psql "$url" -v ON_ERROR_STOP=1 -q "$@"; }

psql_ -f "$here/supabase/tests/roles.sql"
for migration in "$here"/supabase/migrations/*.sql; do
  echo "apply $(basename "$migration")"
  psql_ -f "$migration"
done

output="$(psql_ -f "$here/supabase/tests/foundation.test.sql" 2>&1)"
echo "$output" | grep -E '^(PASS|FAIL)' || true
passed="$(echo "$output" | grep -c '^PASS' || true)"
failed="$(echo "$output" | grep -c '^FAIL' || true)"
echo "database checks: $passed passed, $failed failed"
if [ "$failed" -ne 0 ] || [ "$passed" -eq 0 ]; then
  echo "$output" | grep -vE '^(PASS|FAIL)' >&2 || true
  exit 1
fi
