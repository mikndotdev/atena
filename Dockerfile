FROM oven/bun:1.4.4 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
# Vite bakes these into the client bundle at build time; .env is not copied into the image.
ARG VITE_LOGTO_ENDPOINT
ARG VITE_LOGTO_APP_ID
ARG VITE_LOGTO_API_RESOURCE
RUN bun run build

FROM oven/bun:1.4.4-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000
# The server bundle is self-contained (only Node built-ins), so no node_modules are needed.
COPY --from=build /app/.output ./.output
# Synced books live in data/atena.sqlite. Creating it owned by `bun` means a new named
# volume mounted on it starts out writable by the server.
RUN mkdir data && chown bun:bun data
VOLUME /app/data
USER bun
EXPOSE 3000
CMD ["bun", ".output/server/index.mjs"]
