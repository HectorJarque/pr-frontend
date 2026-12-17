# Ordexa · Frontend

Panel web de Ordexa (Angular sin SSR, con Tailwind CSS). Proyecto Intermodular de 2.º DAM.

## Estado

Esqueleto generado con Angular CLI. Las pantallas se diseñan en Figma (tarea 9) y se construyen tras el hito H2.

## Requisitos

- Node.js, en una versión compatible con la de Angular indicada en `package.json`
- pnpm

## Configuración

El frontend no usa secretos. Llama a la API con la ruta relativa `/api`, que en el servidor resuelve Nginx. La variable `API_PROXY_TARGET` de `.env.example` se usará para reenviar `/api` al backend en el servidor de desarrollo (tarea 13).

1. Copia `.env.example` como `.env`. El archivo `.env` está en `.gitignore`.

## Comandos

```
pnpm install
pnpm start
pnpm test
pnpm build
```

## Licencia

Por definir.
