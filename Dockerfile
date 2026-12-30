FROM node:26.15.1-bookworm-slim AS build
WORKDIR /build
COPY package*.json ./
RUN npm ci --ignore-scripts --offline --no-audit
COPY . .
RUN node scripts/build.js

FROM node:26.15.1-bookworm-slim
WORKDIR /app
ENV APP_MODE=demo HOST=0.0.0.0 PORT=8080 DATA_DIR=/data
RUN mkdir -p /data && chown node:node /data
COPY --from=build /build/dist/ ./
USER node
EXPOSE 8080
HEALTHCHECK --interval=20s --timeout=5s --start-period=5s --retries=3 CMD ["node","-e","fetch('http://127.0.0.1:8080/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node","server/main.js"]
