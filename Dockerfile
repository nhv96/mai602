FROM node:24-alpine AS deps
WORKDIR /app
RUN chown node:node /app
USER node
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM deps AS dev
COPY --chown=node:node . .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

FROM dev AS build
ARG VITE_MODEL_API_URL=""
ENV VITE_MODEL_API_URL=$VITE_MODEL_API_URL
ARG VITE_MODEL_TIMEOUT=""
ENV VITE_MODEL_TIMEOUT=$VITE_MODEL_TIMEOUT
RUN npm run build

FROM nginx:1-alpine AS preview
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

FROM mcr.microsoft.com/playwright:v1.65.2-noble AS e2e
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY playwright.config.ts ./
COPY e2e ./e2e
CMD ["npx", "playwright", "test"]
