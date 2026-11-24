#!/bin/bash
# Build the arena images. The twoheads CLI is bundled into the base image so the verify arm can run it;
# the official arm is never told it exists.
set -euo pipefail
cd "$(dirname "$0")"
pnpm -C ../../cli bundle >/dev/null
cp ../../cli/dist/twoheads.mjs ./twoheads.mjs
docker build -q -t twoheads/arena-base:latest -f base.Dockerfile .
docker build -q -t twoheads/agent-opencode:latest -f agent-opencode.Dockerfile .
docker build -q -t twoheads/agent-claude:latest -f agent-claude.Dockerfile .
docker build -q -t twoheads/oracle-browser:latest -f oracle-browser.Dockerfile .
rm -f ./twoheads.mjs
