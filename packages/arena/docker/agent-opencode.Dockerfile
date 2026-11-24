FROM twoheads/arena-base:latest
RUN npm install -g opencode-ai@1.19.6
COPY opencode.json /root/.config/opencode/opencode.json
