# Ordexa · Frontend

Panel web de Ordexa (Angular sin SSR, con Tailwind CSS). Proyecto Intermodular de 2.º DAM.

## Estado

Construidas todas las pantallas web del prototipo: acceso, selector, listado, ficha, formulario, historial, solicitudes, expositor, miembros y cuentas pendientes.

## Requisitos

- Node.js, en una versión compatible con la de Angular indicada en `package.json`
- pnpm

## Configuración

El frontend no usa secretos. Llama a la API con la ruta relativa `/api`, que en el servidor resuelve Nginx. En desarrollo, `proxy.conf.mjs` reenvía `/api` a la dirección de `API_PROXY_TARGET`.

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
