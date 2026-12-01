FROM node:22-alpine

WORKDIR /app

ARG APP_VERSION="1.0.0"
ARG APP_BUILD="local"

ENV PORT=3000 \
    APP_VERSION=${APP_VERSION} \
    APP_BUILD=${APP_BUILD}

COPY src ./src

EXPOSE 3000

CMD ["node", "src/server.js"]
