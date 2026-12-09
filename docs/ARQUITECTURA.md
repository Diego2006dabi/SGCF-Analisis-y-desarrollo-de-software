# Arquitectura SGCF 2.0

## Principio central

Existe una sola plataforma con autenticación central. El rol del usuario determina si se dirige al Portal Cliente o al Portal Entidad.

## Backend

La API se organiza por dominio:

- `auth`: inicio/cierre de sesión y usuario actual.
- `client`: información y operaciones que un cliente puede ejecutar únicamente sobre su propia relación.
- `admin`: vistas agregadas para usuarios internos.
- `workflow`: originación y ciclo de crédito.

Cada dominio sigue una separación simple:

`route → controller → service → model → MySQL`

Las reglas de negocio se mantienen en `services`; el SQL queda en `models`.

## Frontend

El menú y la identidad del usuario se renderizan desde un único `components/shell.js`. Esto elimina duplicación y garantiza que el botón de cierre de sesión exista en todas las pantallas.

`core/session.js` conserva temporalmente la identidad autenticada para no consultar `/api/auth/me` en cada navegación.

## Datos demo

No existen archivos `*-demo.js`. Los datos ficticios se cargan en MySQL mediante `backend/scripts/init-db.js`, de modo que las mismas rutas y reglas se utilizan tanto para datos iniciales como para registros creados durante la demostración.
