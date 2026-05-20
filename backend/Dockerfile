FROM node:18-alpine

WORKDIR /app

COPY package.json ./
RUN npm install

COPY . .

ENV NODE_ENV=development
ENV PORT=3000
ENV API_PREFIX=/api
ENV DATABASE_URL=
ENV TOKEN_SECRET=container-dev-secret

EXPOSE 3000

CMD ["npm", "start"]
