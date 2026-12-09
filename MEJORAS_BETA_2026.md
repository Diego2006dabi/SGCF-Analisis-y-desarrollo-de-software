# SGCF – Mejoras beta funcional 2026

Esta versión conserva las 14 tablas originales y agrega una migración incremental: `database/scripts/06_portal_financiero.sql`.

## Qué agrega

- Relación opcional entre `usuario` y `cliente` para permitir login de clientes digitales.
- Rol `CLIENTE`.
- Una cuenta de ahorros persistente por cliente beta.
- Movimientos persistentes y transferencias transaccionales entre cuentas SGCF.
- Licencias de acceso para usuarios internos y clientes.
- Documentos de usuario con espacios para imágenes/vistas previas: identidad, licencia, contrato, evaluación de riesgo y credencial de rol.
- Solicitudes de soporte desde el asistente flotante SGCF.
- Panel administrador conectado a datos reales para métricas, clientes, usuarios, movimientos, solicitudes e inquietudes.
- Activación/desactivación de usuarios desde el panel administrador.
- Inicio, cuenta, productos, transferencias, solicitudes, documentos y perfil del cliente conectados a la API.
- Rutas sensibles protegidas por sesión y roles.

## Orden para actualizar TiDB

1. No vuelvas a crear las 14 tablas.
2. Ejecuta una sola vez `database/scripts/06_portal_financiero.sql` en la base `test`.
3. Verifica las nuevas tablas:
   - `cuenta_bancaria`
   - `movimiento_cuenta`
   - `licencia_usuario`
   - `documento_usuario`
   - `solicitud_soporte`
4. Render debe conservar `DB_NAME=test` y `DB_ENABLE_SSL=true`.
5. Opcional: define `SGCF_SUPPORT_WHATSAPP` en Render con el número internacional del asesor, sin `+` ni espacios.

## Usuarios cliente beta

La migración crea credenciales digitales para los clientes existentes y reutiliza el hash de la contraseña demo configurada en la beta. Los correos son los registrados en `cliente`.

- `miguel.lopez@sgcf.local`
- `juliana.perez@sgcf.local`
- `julian.aguilera@sgcf.local`
- `juan.rojas@sgcf.local`

La contraseña demo se mantiene configurada mediante `SGCF_DEMO_PASSWORD`; no se almacena en texto plano en la base.

## Imágenes

Los campos `imagen_url` e `imagen_referencia_url` se dejan `NULL` inicialmente. La interfaz muestra un placeholder visual para reemplazarlo después por una URL/archivo real sin rediseñar la pantalla.

## Seguridad

No subas `.env` a GitHub. Todas las credenciales de TiDB, `SESSION_SECRET` y variables de producción deben permanecer en Render / variables de entorno.
