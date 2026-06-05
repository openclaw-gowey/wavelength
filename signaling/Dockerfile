FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --omit=dev
COPY src ./src
EXPOSE 8090
ENV PORT=8090
CMD ["node", "src/server.js"]
