FROM twoheads/arena-base:latest
RUN npm install -g @anthropic-ai/claude-code@2.1.331
# The container is the sandbox: permissions are bypassed inside it, nothing reaches the host.
ENV IS_SANDBOX=1 DISABLE_AUTOUPDATER=1 CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1
