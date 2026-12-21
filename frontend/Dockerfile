# Etapa 1: Build de produção do Angular 21 + Tailwind CSS v4
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Etapa 2: Nginx com suporte a HTTPS/SSL e proxy para o backend
FROM nginx:1.27-alpine AS runtime

RUN apk add --no-cache openssl \
    && mkdir -p /etc/nginx/ssl \
    && openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
       -keyout /etc/nginx/ssl/vpv.key \
       -out /etc/nginx/ssl/vpv.crt \
       -subj "/C=BR/ST=BA/L=Salvador/O=Volei para Vencer/OU=VPV/CN=localhost" \
       -addext "subjectAltName=DNS:localhost,IP:127.0.0.1" \
    && apk del openssl

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html

EXPOSE 80 443

CMD ["nginx", "-g", "daemon off;"]
