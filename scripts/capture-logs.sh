#!/usr/bin/env bash
# Sends one request with a chosen correlation id and saves every log line that carries it.
# Needs a build first: npm run build
set -euo pipefail
cd "$(dirname "$0")/.."

ID="exam-FA23-BCS-141"
OUT="evidence/logs.txt"
LOGS="$(mktemp -d)"

(cd backend && exec env PORT=4200 DATABASE_URL= node server.js) > "$LOGS/api.log" &
API=$!
API_BASE_URL=http://localhost:4200 AUTH_SECRET=local-evidence-run node node_modules/next/dist/bin/next start -p 4201 > "$LOGS/web.log" &
WEB=$!
trap 'kill $API $WEB 2>/dev/null' EXIT

for port in 4200/health 4201/login; do
  curl -s -o /dev/null --retry 40 --retry-delay 1 --retry-connrefused "http://localhost:$port"
done

{
  echo "CSC337 Lab Final, Q4: structured logging with a correlation ID"
  echo "Amar Abdur Rehman, FA23-BCS-141"
  echo
  echo "One request, sent with a chosen correlation id. The response returns the same id."
  echo
  echo "\$ curl -i -H \"x-correlation-id: $ID\" http://localhost:4201/api/health"
  curl -si -H "x-correlation-id: $ID" http://localhost:4201/api/health | tr -d '\r' | grep -iE '^(HTTP|x-correlation-id|content-type|cache-control)|^\{'
  sleep 1
  echo
  echo "Next.js app (booking-web): $(grep -c "$ID" "$LOGS/web.log") log lines for that request"
  echo "\$ grep $ID web.log"
  grep "$ID" "$LOGS/web.log"
  echo
  echo "Booking API (booking-api): the id is passed on, so its lines match too"
  echo "\$ grep $ID api.log"
  grep "$ID" "$LOGS/api.log"
} > "$OUT"
cat "$OUT"
