# The oracle's browser, isolated on the arena's agents network: it can reach the app under test, the
# arena Flagsmith (localhost:8000 via socat) and the public internet, but nothing on the host.
FROM mcr.microsoft.com/playwright:v1.65.1-noble
RUN apt-get update && apt-get install -y --no-install-recommends socat && rm -rf /var/lib/apt/lists/* \
 && npm install -g playwright@1.65.1
COPY entrypoint.sh /usr/local/bin/arena-entrypoint
RUN chmod +x /usr/local/bin/arena-entrypoint
ENV ARENA_FLAGSMITH_HOST=flagsmith
ENTRYPOINT ["/usr/local/bin/arena-entrypoint"]
CMD ["playwright", "run-server", "--port", "3000", "--host", "0.0.0.0"]
