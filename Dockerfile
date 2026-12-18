ARG NODE_IMAGE=docker.io/library/node:24.15.0-bookworm-slim
ARG NGINX_IMAGE=docker.io/library/nginx:1.28-alpine
FROM ${NODE_IMAGE} AS workspace
WORKDIR /app
RUN npm install --global pnpm@10.33.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/api_admin/package.json packages/api_admin/
COPY packages/api_web/package.json packages/api_web/
COPY packages/server_api/package.json packages/server_api/
COPY packages/api_server_admin/package.json packages/api_server_admin/
COPY packages/serve_api_mq/package.json packages/serve_api_mq/
RUN pnpm install --frozen-lockfile
COPY . .

FROM workspace AS backend
ENV NODE_ENV=prod

FROM workspace AS frontend-build
ENV VITE_BASE_URL=/api/ VITE_TYPE=prod
RUN pnpm --filter api_admin build-only && pnpm --filter api_web build-only

FROM ${NGINX_IMAGE} AS frontend
COPY --from=frontend-build /app/packages/api_admin/dist /usr/share/nginx/admin
COPY --from=frontend-build /app/packages/api_web/dist /usr/share/nginx/web
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80 81
