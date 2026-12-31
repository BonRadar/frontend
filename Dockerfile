# z Node.js zgradimo statične datoteke
FROM node:24-alpine AS build
WORKDIR /src
# seznam odvisnosti
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx ng build

# datoteke streže nginx
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/dist/frontend/browser/ /usr/share/nginx/html/
