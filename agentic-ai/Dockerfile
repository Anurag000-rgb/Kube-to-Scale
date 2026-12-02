FROM nginx:1.27-alpine

COPY nginx-service.conf /etc/nginx/conf.d/default.conf
COPY agentic-ai/index.html agentic-ai/styles.css agentic-ai/app.js agentic-ai/healthz /usr/share/nginx/html/
COPY agentic-ai/data-*.js /usr/share/nginx/html/
COPY shared/ /usr/share/nginx/html/shared/

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1/healthz >/dev/null || exit 1
