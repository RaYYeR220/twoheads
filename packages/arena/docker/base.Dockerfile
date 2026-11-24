FROM node:24-bookworm
RUN apt-get update \
 && apt-get install -y --no-install-recommends git curl ca-certificates python3 python3-venv python3-pip jq socat \
 && rm -rf /var/lib/apt/lists/*
RUN npm install -g @flagsmith/cli@2.0.0
COPY entrypoint.sh /usr/local/bin/arena-entrypoint
COPY twoheads.sh /usr/local/bin/twoheads
COPY twoheads.mjs /usr/local/lib/twoheads/twoheads.mjs
RUN chmod +x /usr/local/bin/arena-entrypoint /usr/local/bin/twoheads
ENV ARENA_FLAGSMITH_HOST=flagsmith
WORKDIR /work
ENTRYPOINT ["/usr/local/bin/arena-entrypoint"]
CMD ["bash"]
