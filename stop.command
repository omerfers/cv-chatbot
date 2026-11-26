#!/bin/zsh
# Double-click to stop the CV server running on port 3100.

PORT="${PORT:-3100}"
PIDS=$(lsof -ti tcp:"$PORT" -sTCP:LISTEN 2>/dev/null)

if [ -z "$PIDS" ]; then
  echo "Nothing is listening on port $PORT."
  exit 0
fi

kill $PIDS 2>/dev/null
echo "Stopped the server on port $PORT."
