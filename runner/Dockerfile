# loopzero-docs-runner — hosted "Run" endpoint for the docs.
FROM node:22-slim

WORKDIR /app

# Install prod deps first (better layer caching).
COPY package.json package-lock.json* ./
RUN npm install --omit=dev --no-audit --no-fund

COPY server.mjs ./
COPY examples ./examples

ENV PORT=8787
EXPOSE 8787

# Drop privileges.
USER node

CMD ["node", "server.mjs"]
