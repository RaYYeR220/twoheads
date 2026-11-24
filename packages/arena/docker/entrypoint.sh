#!/bin/sh
# Make http://localhost:8000 inside the container reach the arena's Flagsmith, so setup
# instructions written for "a local instance at localhost:8000" are literally true here.
set -e
if [ -n "$ARENA_FLAGSMITH_HOST" ]; then
  socat TCP-LISTEN:8000,fork,reuseaddr,bind=127.0.0.1 "TCP:${ARENA_FLAGSMITH_HOST}:8000" &
fi
exec "$@"
