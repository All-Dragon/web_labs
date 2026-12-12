FROM node:24-alpine

WORKDIR /app/apps/server

COPY apps/server/package*.json ./
RUN npm ci --no-audit --no-fund

COPY apps/server/ ./
COPY apps/web/ ../web/

EXPOSE 3000
CMD ["npm", "start"]
