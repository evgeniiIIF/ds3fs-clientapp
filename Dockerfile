FROM registry.gitlab.com/djem-solutions/misc/ds3fs-tools-2/ds3fs-clientapp/develop/clientapp-common:latest AS builder

COPY . .

RUN rm -rf node_modules
RUN npm install

RUN node --version
RUN npm --version
RUN npx tsc --version           # Версия TypeScript
RUN npm list react --depth=0    # Версия React
RUN npm list react-dom --depth=0
RUN npm run build

FROM nginx:stable-alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]