FROM node:20-alpine

WORKDIR /app

COPY package.json README.md LICENSE server.json glama.json smithery.yaml ./
COPY bin ./bin
COPY src ./src

USER node

ENTRYPOINT ["node", "bin/cli.js"]
