FROM node:20-alpine

WORKDIR /usr/src/app

COPY package.json package-lock.json* ./

# RUN npm install --production

RUN npm config set strict-ssl false \
  && npm config set registry http://registry.npmjs.org/ \
  && npm install

COPY src ./src

ENV NODE_ENV=development

EXPOSE 4000

CMD ["node", "src/server.js"]
