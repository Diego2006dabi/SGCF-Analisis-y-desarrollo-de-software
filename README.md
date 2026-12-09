# SGCF — Sistema de Gestión de Créditos Financieros

Versión 2.0 reconstruida para demostración local rápida y revisión de código.

## Objetivo

SGCF es una beta académica funcional que integra en una sola plataforma:

- autenticación por sesión;
- Portal Cliente;
- Portal Entidad Financiera;
- cuentas y movimientos ficticios persistentes;
- transferencias internas;
- solicitudes de crédito;
- validación de expediente;
- evaluación de riesgo;
- decisión humana;
- formalización y desembolso;
- plan de cuotas y pago de cuota;
- usuarios y control de acceso;
- seguridad transaccional simulada;
- auditoría.

Todos los valores monetarios son ficticios y se utilizan únicamente para demostración.

## Tecnologías

- Frontend: HTML5 + CSS3 + JavaScript Vanilla.
- Backend: Node.js + Express.
- Base de datos principal para la demo: MySQL local.
- Conexión: `mysql2/promise`.
- Autenticación: `express-session` + `bcryptjs`.
- Seguridad HTTP: Helmet.

No requiere React, Vue, Angular, Render ni TiDB para ejecutarse localmente.

## Instalación rápida en Windows

1. Instala Node.js y MySQL Server.
2. Asegúrate de que MySQL esté iniciado.
3. Ejecuta `PREPARAR_SGCF.bat` una primera vez.
4. Se creará `backend/.env`. Abre ese archivo y escribe la contraseña local de MySQL en `DB_PASSWORD` si aplica.
5. Ejecuta nuevamente `PREPARAR_SGCF.bat`.
6. Ejecuta `INICIAR_SGCF.bat`.
7. Abre `http://localhost:3000`.

Si quieres volver a los datos iniciales de la beta, ejecuta `REINICIAR_BD.bat`.

## Usuarios demo

Contraseña para todos los usuarios demo: `SGCF2026!Demo`

### Entidad

- `alejandro.acosta@sgcf.local` — ADMINISTRADOR
- `laura.martinez@sgcf.local` — ANALISTA
- `daniel.gomez@sgcf.local` — ASESOR
- `sofia.ramirez@sgcf.local` — FORMALIZACION
- `andres.torres@sgcf.local` — SEGURIDAD
- `natalia.herrera@sgcf.local` — AUDITORIA

### Clientes

- `juliana.perez@sgcf.local`
- `miguel.lopez@sgcf.local`
- `julian.aguilera@sgcf.local`
- `juan.rojas@sgcf.local`

## Flujo funcional de crédito

```text
Cliente crea solicitud
        ↓
Entidad revisa solicitud
        ↓
Validación de expediente
        ↓
Evaluación de riesgo
        ↓
Pendiente de decisión
        ↓
Aprobar / Condicionar / Rechazar
        ↓
Formalización
        ↓
Contrato + plan de cuotas
        ↓
Desembolso ficticio a cuenta SGCF
        ↓
Pago de cuotas
```

Un cliente existente reutiliza la información vigente de su expediente. El sistema no vuelve a solicitar automáticamente datos que ya están registrados y válidos.

## Rendimiento

La versión anterior realizaba varias peticiones consecutivas al abrir algunas pantallas. Esta reconstrucción utiliza endpoints agregados para los dashboards y perfiles, reduce consultas repetidas de sesión mediante `sessionStorage` y ejecuta la base localmente para evitar latencia de red/cold starts.

## Seguridad y GitHub

`backend/.env` está ignorado por Git. Nunca subas contraseñas reales ni secretos.

Se incluye `backend/.env.example` con valores seguros de ejemplo.

## Estructura

```text
SGCF/
├── backend/
│   ├── scripts/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       └── utils/
├── database/
│   └── schema.sql
├── frontend/
│   ├── css/
│   ├── js/
│   │   ├── core/
│   │   ├── components/
│   │   ├── cliente/
│   │   └── entidad/
│   └── pages/
├── docs/
├── PREPARAR_SGCF.bat
├── INICIAR_SGCF.bat
└── REINICIAR_BD.bat
```

## Reiniciar la base

`REINICIAR_BD.bat` elimina exclusivamente la base local `sgcf` y vuelve a crear los datos ficticios de la beta. No lo utilices sobre una base que contenga información que quieras conservar.
