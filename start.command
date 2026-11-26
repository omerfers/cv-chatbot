#!/bin/zsh
# Double-click this file in Finder to start the CV server and open the page.
# Keep the Terminal window open while you use the site.

cd "$(dirname "$0")" || exit 1

PORT="${PORT:-3100}"
URL="http://localhost:${PORT}"
HEALTH="http://127.0.0.1:${PORT}/healthz"

open_page() {
  if [ -d "/Applications/Google Chrome.app" ]; then
    open -a "Google Chrome" "$URL"
  else
    open "$URL"
  fi
}

# If the server is already running, just open the browser.
if curl -fsS --max-time 1 "$HEALTH" >/dev/null 2>&1; then
  echo "CV chatbot is already running at $URL"
  open_page
  exit 0
fi

echo "Starting CV chatbot at $URL"
echo "Keep this Terminal window open. Press Ctrl+C to stop the server."
echo

PORT="$PORT" node --watch src/server.js &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null' INT TERM EXIT

for _ in {1..40}; do
  if curl -fsS --max-time 1 "$HEALTH" >/dev/null 2>&1; then
    open_page
    break
  fi
  sleep 0.25
done

wait "$SERVER_PID"
