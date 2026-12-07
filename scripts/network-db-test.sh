#!/usr/bin/env bash
# KŌMØ Réseau — applies the network migration to a THROWAWAY PostgreSQL database (with a minimal stand-in for
# Supabase auth and the existing KOMO Pulse tables) and runs its behaviour tests. Never point it at Supabase.
#
#   NETWORK_TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres scripts/network-db-test.sh
set -euo pipefail

url="${NETWORK_TEST_DATABASE_URL:?set NETWORK_TEST_DATABASE_URL to a throwaway database}"
case "$url" in
  *supabase.co*|*supabase.com*|*pooler.supabase*)
    echo "Refusing to run tests against a Supabase host." >&2
    exit 2
    ;;
esac

root="$(cd "$(dirname "$0")/.." && pwd)"
psql_() { psql "$url" -v ON_ERROR_STOP=1 -q "$@"; }

psql_ -f "$root/supabase/tests/network_stub_schema.sql"
psql_ -f "$root/supabase/migrations/20261207120000_network_delegated_bilan.sql"
output="$(psql_ -f "$root/supabase/tests/network_delegated_bilan.test.sql" 2>&1)"
echo "$output" | grep -E '^(PASS|FAIL)' || true
passed="$(echo "$output" | grep -c '^PASS' || true)"
failed="$(echo "$output" | grep -c '^FAIL' || true)"
echo "network database checks: $passed passed, $failed failed"
if [ "$failed" -ne 0 ] || [ "$passed" -eq 0 ]; then
  echo "$output" | grep -vE '^(PASS|FAIL)' >&2 || true
  exit 1
fi
