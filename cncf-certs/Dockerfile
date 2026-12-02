FROM nginx:1.27-alpine

COPY nginx-service.conf /etc/nginx/conf.d/default.conf
COPY cncf-certs/index.html cncf-certs/data-videos.js cncf-certs/healthz /usr/share/nginx/html/
COPY shared/ /usr/share/nginx/html/shared/

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1/healthz >/dev/null || exit 1
