FROM registry.gitlab.com/djem-solutions/misc/ds3fs-tools-2/ds3fs-clientapp/develop/clientapp-common:latest AS builder

COPY . .

RUN node --version
RUN npm --version
RUN npm run build

FROM nginx:stable-alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]