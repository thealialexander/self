#!/bin/bash
set -euo pipefail

app_name="Claude"

if ! command -v osascript >/dev/null 2>&1; then
  echo "$app_name quit script only supports macOS via osascript." >&2
  exit 1
fi

osascript -e "tell application \"$app_name\" to if running then quit"

for _attempt in 1 2 3 4 5; do
  if ! pgrep -x "$app_name" >/dev/null 2>&1; then
    echo "$app_name closed gracefully."
    exit 0
  fi
  sleep 1
done

if command -v pkill >/dev/null 2>&1; then
  pkill -x "$app_name" >/dev/null 2>&1 || true
  sleep 1
fi

if ! pgrep -x "$app_name" >/dev/null 2>&1; then
  echo "$app_name closed after forced fallback."
  exit 0
fi

echo "$app_name is still running after quit attempts." >&2
exit 1
