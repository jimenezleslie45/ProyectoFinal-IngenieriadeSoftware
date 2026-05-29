FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
RUN npm run build && npm run prisma:generate
ENV NODE_ENV=production
EXPOSE 4000
CMD ["npm", "run", "start"]

