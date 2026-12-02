#!/usr/bin/env bash
# Runs every time the codespace starts: starts the backend and makes its port reachable by the website.
cd "$(dirname "$0")/../backend" || exit 1
HEALTH=http://127.0.0.1:8000/api/v1/health
mkdir -p data
export HF_HOME="$PWD/data/hf"  # AI models download once and survive restarts and rebuilds

if ! curl -fsS -m 5 "$HEALTH" >/dev/null 2>&1; then
  setsid nohup python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --proxy-headers --forwarded-allow-ips '*' \
    >> data/backend.log 2>&1 < /dev/null &
  for _ in $(seq 60); do
    curl -fsS -m 5 "$HEALTH" >/dev/null 2>&1 && break
    sleep 2
  done
fi
if ! curl -fsS -m 5 "$HEALTH" >/dev/null 2>&1; then
  echo "The backend did not start. Last lines of backend/data/backend.log:"
  tail -n 20 data/backend.log
  exit 1
fi

echo "Backend running."
if [ -n "${CODESPACE_NAME:-}" ]; then
  URL="https://${CODESPACE_NAME}-8000.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}"
  gh codespace ports visibility 8000:public -c "$CODESPACE_NAME" >/dev/null 2>&1
  for _ in 1 2 3 4 5; do
    # a private port redirects to GitHub's sign-in, so look for the backend's own reply
    curl -fsS -m 10 "$URL/api/v1/health" 2>/dev/null | grep -q '"status":"ok"' && { echo "Public address: $URL"; exit 0; }
    sleep 3
  done
  echo "Not public yet: open the PORTS tab, right-click port 8000, Port Visibility > Public."
  echo "Address: $URL"
fi
