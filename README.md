# SGCF — Sistema de Gestión de Créditos Financieros

Beta académica SENA desarrollada con HTML/CSS/JavaScript, Node.js + Express y MySQL.

## Ejecución rápida en Windows

1. Verifica que MySQL Server esté iniciado y que exista el esquema `sgcf`.
2. Si necesitas recrear la estructura base, abre `database/scripts/01_schema.sql` en MySQL Workbench y ejecútalo.
3. Para datos base opcionales, ejecuta `database/scripts/04_seed.sql`.
4. Ejecuta `PREPARAR_SGCF.bat` una sola vez para instalar dependencias y crear usuarios/roles beta.
5. Ejecuta `INICIAR_SGCF.bat`.
6. Abre `http://localhost:3000`.

## Usuario administrador beta

- Correo: `alejandro.acosta@sgcf.local`
- Contraseña: definida en `backend/.env` mediante `SGCF_DEMO_PASSWORD`.

## Backend disponible

- `/api/health`
- `/api/auth`
- `/api/clientes`
- `/api/productos-credito`
- `/api/solicitudes`
- `/api/documentos-solicitud`
- `/api/evaluaciones-riesgo`
- `/api/decisiones-credito`
- `/api/contratos`
- `/api/cuotas`
- `/api/pagos`
- `/api/aplicaciones-pago`
- `/api/auditoria`

## Seguridad

Las contraseñas de usuarios beta se almacenan con BCrypt. La contraseña de MySQL y las claves de sesión están únicamente en `.env`; `.env.example` no contiene credenciales reales.

## Estado funcional

El backend real cubre el flujo de crédito basado en las 14 tablas existentes. Algunas pantallas de banca digital (cuentas, transferencias, bolsillos, tarjetas, seguridad transaccional y notificaciones) continúan utilizando datos demostrativos hasta incorporar sus entidades persistentes en MySQL.
