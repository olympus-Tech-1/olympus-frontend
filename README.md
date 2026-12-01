# Olympus Trace · Pantallas

App web (React + Vite) de Olympus Trace: trazabilidad de equipos de alta presión con tags NFC + UHF.
Se instala en el celular como app (PWA) y habla con el servidor de Olympus (repo privado).

Lados de la app:

- **Administración**: empresas, usuarios, permisos por IBM, vista cliente, tags grabados y respaldo.
- **Precintos**: carga de la Hoja 2 del informe, grabado en serie (NFC + UHF), revisión de tags.
- **Trazabilidad**: ingreso de piezas con el escáner RFID (Chainway R6 por Bluetooth).
- **Cliente**: sus piezas, vencimientos, relevamientos y destinos.

Al escanear un tag, el celular abre `/?tag=<TOKEN>`: sin sesión muestra un resumen mínimo de la
pieza; con sesión, la ficha completa.

## Arranque local

```bash
npm install
cp .env.example .env      # VITE_API_BASE = dirección del servidor
npm run dev
```

Abrí `http://localhost:5173`.

## Configuración

- `VITE_API_BASE`: dirección del servidor. Se toma al compilar: si cambia, hay que volver a publicar.
- En el servidor, `CORS_ORIGIN` tiene que permitir la dirección desde donde se sirven estas pantallas.
- La dirección desde donde se abre la app es la que queda grabada en los tags nuevos.

## Usuarios

No hay usuarios ni contraseñas en este repositorio. Las cuentas se crean y administran desde
Administración → Usuarios.

## Escáner R6

Se conecta desde Chrome (Android o computadora) con Web Bluetooth, sin app. El código está en
`src/r6.js`; el protocolo está descripto en el encabezado de ese archivo.
