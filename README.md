# Ordexa · Web

Panel web de Ordexa, un inventario con un código QR por objeto. Proyecto Intermodular de 2.º DAM.
Angular y Tailwind CSS.

Las otras partes: [backend](https://github.com/HectorJarque/pr-backend) y [app Android](https://github.com/HectorJarque/pr-android).

## Qué hace

- Registro, acceso y selector de inventario.
- Listado, ficha con QR, alta y edición con foto y movimientos de stock.
- Solicitudes de eliminación, historial, expositor, miembros y aprobación de cuentas.

## Requisitos

- El [backend](https://github.com/HectorJarque/pr-backend) arrancado en el puerto 8080.
- Git
- Node.js 24

## Puesta en marcha

Los comandos son iguales en Windows y Linux. En Linux, el de instalar pnpm puede necesitar `sudo`.

1. Descargar, en una terminal distinta de la del backend:

```
git clone https://github.com/HectorJarque/pr-frontend.git
```

```
cd pr-frontend
```

2. Instalar:

```
npm install -g pnpm
```

```
pnpm install
```

3. Arrancar:

```
pnpm start
```

Abrir http://localhost:4200 y entrar con `admin.test@example.com` y `contrasena-demo-1234`, el usuario de demostración del backend.

Si el backend está en otra dirección, copiar `.env.example` como `.env` y cambiarla.

## Pruebas

```
pnpm test --watch=false
```

## Licencia

Por definir.
