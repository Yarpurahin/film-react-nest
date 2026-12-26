FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM alpine:3
COPY --from=build /app/dist /dist
CMD ["cp", "-r", "/dist/.", "/site/"]
