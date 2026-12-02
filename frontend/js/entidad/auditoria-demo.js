"use strict";

const SGCF_AUDITORIA_DEMO = [
  {
    id: "AUD-0001",
    usuarioId: "USR-INT-001",
    usuario: "Alejandro Acosta",
    rol: "Administrador",

    modulo: "Solicitudes",
    accion: "CONSULTA_SOLICITUD",

    entidad: "solicitud_credito",
    entidadId: "SOL-0001",

    descripcion:
      "Consulta de detalle de solicitud de crédito.",

    resultado: "EXITOSO",

    fecha: "01 oct 2026",
    hora: "08:42",

    origen: "Portal Entidad",

    detalle: {
      cliente: "Juliana Perez",
      referencia: "SOL-0001",
      cambios: "Sin modificaciones"
    }
  },

  {
    id: "AUD-0002",
    usuarioId: "USR-INT-001",
    usuario: "Alejandro Acosta",
    rol: "Administrador",

    modulo: "Evaluación",
    accion: "REGISTRO_EVALUACION",

    entidad: "evaluacion_riesgo",
    entidadId: "EVA-0001",

    descripcion:
      "Registro de evaluación financiera y recomendación técnica.",

    resultado: "EXITOSO",

    fecha: "01 oct 2026",
    hora: "09:15",

    origen: "Portal Entidad",

    detalle: {
      cliente: "Juliana Perez",
      referencia: "SOL-0001",
      cambios:
        "Score 84/100. Recomendación de aprobación."
    }
  },

  {
    id: "AUD-0003",
    usuarioId: "USR-INT-001",
    usuario: "Alejandro Acosta",
    rol: "Administrador",

    modulo: "Decisiones",
    accion: "REGISTRO_DECISION",

    entidad: "decision_credito",
    entidadId: "DEC-0001",

    descripcion:
      "Registro de decisión de crédito.",

    resultado: "EXITOSO",

    fecha: "01 oct 2026",
    hora: "09:38",

    origen: "Portal Entidad",

    detalle: {
      cliente: "Juliana Perez",
      referencia: "SOL-0001",
      cambios:
        "Crédito aprobado por $15.000.000 a 24 meses."
    }
  },

  {
    id: "AUD-0004",
    usuarioId: "USR-INT-001",
    usuario: "Alejandro Acosta",
    rol: "Administrador",

    modulo: "Formalización",
    accion: "GENERACION_CONTRATO",

    entidad: "contrato",
    entidadId: "CON-0001",

    descripcion:
      "Generación de contrato de crédito.",

    resultado: "EXITOSO",

    fecha: "01 oct 2026",
    hora: "10:02",

    origen: "Portal Entidad",

    detalle: {
      cliente: "Juliana Perez",
      referencia: "SGCF-2026-0001",
      cambios:
        "Contrato generado en estado GENERADO."
    }
  },

  {
    id: "AUD-0005",
    usuarioId: "USR-INT-001",
    usuario: "Alejandro Acosta",
    rol: "Administrador",

    modulo: "Formalización",
    accion: "DESEMBOLSO_CREDITO",

    entidad: "contrato",
    entidadId: "CON-0001",

    descripcion:
      "Ejecución de desembolso y activación del crédito.",

    resultado: "EXITOSO",

    fecha: "01 oct 2026",
    hora: "10:28",

    origen: "Portal Entidad",

    detalle: {
      cliente: "Juliana Perez",
      referencia: "CRE-002",
      cambios:
        "Crédito CRE-002 creado y desembolsado por $15.000.000."
    }
  },

  {
    id: "AUD-0006",
    usuarioId: "CLI-004",
    usuario: "Juan Jose Rojas Prado",
    rol: "Cliente",

    modulo: "Transferencias",
    accion: "CREACION_TRANSFERENCIA",

    entidad: "operacion",
    entidadId: "TRX-2601002",

    descripcion:
      "Registro de transferencia desde portal cliente.",

    resultado: "EN_REVISION",

    fecha: "01 oct 2026",
    hora: "10:18",

    origen: "Portal Cliente",

    detalle: {
      cliente: "Juan Jose Rojas Prado",
      referencia: "TRX-2601002",
      cambios:
        "Transferencia por $8.500.000 marcada para validación."
    }
  },

  {
    id: "AUD-0007",
    usuarioId: "USR-INT-001",
    usuario: "Alejandro Acosta",
    rol: "Administrador",

    modulo: "Seguridad",
    accion: "REVISION_ALERTA",

    entidad: "auditoria_operacion",
    entidadId: "ALT-001",

    descripcion:
      "Revisión de alerta asociada a operación transaccional.",

    resultado: "PENDIENTE",

    fecha: "01 oct 2026",
    hora: "10:34",

    origen: "Portal Entidad",

    detalle: {
      cliente: "Juan Jose Rojas Prado",
      referencia: "TRX-2601002",
      cambios:
        "Inicio de revisión de operación en validación."
    }
  },

  {
    id: "AUD-0008",
    usuarioId: "USR-INT-001",
    usuario: "Alejandro Acosta",
    rol: "Administrador",

    modulo: "Cartera",
    accion: "CONSULTA_CREDITO",

    entidad: "cuota",
    entidadId: "CRE-014",

    descripcion:
      "Consulta de crédito con cuota vencida.",

    resultado: "EXITOSO",

    fecha: "01 oct 2026",
    hora: "11:02",

    origen: "Portal Entidad",

    detalle: {
      cliente: "Comercializadora Andina",
      referencia: "CRE-014",
      cambios:
        "Crédito consultado con 12 días de mora."
    }
  },

  {
    id: "AUD-0009",
    usuarioId: "CLI-001",
    usuario: "Miguel Lopez",
    rol: "Cliente",

    modulo: "Pagos",
    accion: "PAGO_CREDITO",

    entidad: "pago",
    entidadId: "PAG-2601003",

    descripcion:
      "Pago aplicado a crédito CRE-001.",

    resultado: "EXITOSO",

    fecha: "01 oct 2026",
    hora: "11:06",

    origen: "Portal Cliente",

    detalle: {
      cliente: "Miguel Lopez",
      referencia: "CRE-001",
      cambios:
        "Pago por $850.000 aplicado correctamente."
    }
  },

  {
    id: "AUD-0010",
    usuarioId: "USR-INT-001",
    usuario: "Alejandro Acosta",
    rol: "Administrador",

    modulo: "Clientes",
    accion: "CONSULTA_PERFIL_360",

    entidad: "cliente",
    entidadId: "CLI-001",

    descripcion:
      "Consulta del Perfil 360° del cliente.",

    resultado: "EXITOSO",

    fecha: "01 oct 2026",
    hora: "11:22",

    origen: "Portal Entidad",

    detalle: {
      cliente: "Miguel Lopez",
      referencia: "CLI-001",
      cambios: "Sin modificaciones"
    }
  }
];