"use strict";

const SGCF_USUARIOS_DEMO = [
  {
    id: "USR-INT-001",
    nombre: "Alejandro Acosta",
    iniciales: "AA",
    correo: "alejandro.acosta@sgcf.demo",
    telefono: "+57 300 555 0101",

    rol: "Administrador",
    area: "Operaciones de Crédito",

    estado: "ACTIVO",

    fechaCreacion: "10 ene 2026",
    ultimoAcceso: "02 oct 2026 · 13:54",

    sesionesActivas: 1,

    permisos: [
      "Dashboard",
      "Clientes",
      "Solicitudes",
      "Evaluación",
      "Decisiones",
      "Formalización",
      "Operaciones",
      "Cartera",
      "Seguridad",
      "Auditoría",
      "Usuarios",
      "Configuración"
    ],

    actividad: [
      {
        fecha: "02 oct 2026 · 13:54",
        accion: "Inicio de sesión",
        resultado: "EXITOSO"
      },
      {
        fecha: "01 oct 2026 · 10:34",
        accion: "Revisión de alerta ALT-001",
        resultado: "EXITOSO"
      },
      {
        fecha: "01 oct 2026 · 10:28",
        accion: "Desembolso de crédito CRE-002",
        resultado: "EXITOSO"
      },
      {
        fecha: "01 oct 2026 · 09:38",
        accion: "Decisión de crédito DEC-0001",
        resultado: "EXITOSO"
      }
    ]
  },

  {
    id: "USR-INT-002",
    nombre: "Laura Gómez",
    iniciales: "LG",
    correo: "laura.gomez@sgcf.demo",
    telefono: "+57 300 555 0102",

    rol: "Analista de Crédito",
    area: "Análisis de Riesgo",

    estado: "ACTIVO",

    fechaCreacion: "15 feb 2026",
    ultimoAcceso: "02 oct 2026 · 09:16",

    sesionesActivas: 1,

    permisos: [
      "Dashboard",
      "Clientes",
      "Solicitudes",
      "Evaluación",
      "Decisiones",
      "Cartera"
    ],

    actividad: [
      {
        fecha: "02 oct 2026 · 09:16",
        accion: "Inicio de sesión",
        resultado: "EXITOSO"
      },
      {
        fecha: "01 oct 2026 · 14:10",
        accion: "Consulta de solicitud SOL-0012",
        resultado: "EXITOSO"
      },
      {
        fecha: "01 oct 2026 · 12:32",
        accion: "Consulta de cliente CLI-005",
        resultado: "EXITOSO"
      }
    ]
  },

  {
    id: "USR-INT-003",
    nombre: "Daniel Romero",
    iniciales: "DR",
    correo: "daniel.romero@sgcf.demo",
    telefono: "+57 300 555 0103",

    rol: "Gestor de Cartera",
    area: "Cartera",

    estado: "ACTIVO",

    fechaCreacion: "20 mar 2026",
    ultimoAcceso: "01 oct 2026 · 17:42",

    sesionesActivas: 0,

    permisos: [
      "Dashboard",
      "Clientes",
      "Cartera",
      "Operaciones"
    ],

    actividad: [
      {
        fecha: "01 oct 2026 · 17:42",
        accion: "Consulta de crédito CRE-014",
        resultado: "EXITOSO"
      },
      {
        fecha: "01 oct 2026 · 16:28",
        accion: "Consulta de cartera vencida",
        resultado: "EXITOSO"
      }
    ]
  },

  {
    id: "USR-INT-004",
    nombre: "Sofia Martinez",
    iniciales: "SM",
    correo: "sofia.martinez@sgcf.demo",
    telefono: "+57 300 555 0104",

    rol: "Analista de Seguridad",
    area: "Seguridad",

    estado: "ACTIVO",

    fechaCreacion: "07 abr 2026",
    ultimoAcceso: "02 oct 2026 · 11:08",

    sesionesActivas: 1,

    permisos: [
      "Dashboard",
      "Clientes",
      "Operaciones",
      "Seguridad",
      "Auditoría"
    ],

    actividad: [
      {
        fecha: "02 oct 2026 · 11:08",
        accion: "Inicio de sesión",
        resultado: "EXITOSO"
      },
      {
        fecha: "01 oct 2026 · 15:30",
        accion: "Consulta de alerta ALT-003",
        resultado: "EXITOSO"
      }
    ]
  },

  {
    id: "USR-INT-005",
    nombre: "Andres Vargas",
    iniciales: "AV",
    correo: "andres.vargas@sgcf.demo",
    telefono: "+57 300 555 0105",

    rol: "Operador",
    area: "Operaciones",

    estado: "SUSPENDIDO",

    fechaCreacion: "11 may 2026",
    ultimoAcceso: "28 sep 2026 · 16:20",

    sesionesActivas: 0,

    permisos: [
      "Dashboard",
      "Clientes",
      "Operaciones"
    ],

    actividad: [
      {
        fecha: "28 sep 2026 · 16:20",
        accion: "Consulta de operaciones",
        resultado: "EXITOSO"
      },
      {
        fecha: "29 sep 2026 · 08:00",
        accion: "Usuario suspendido",
        resultado: "EXITOSO"
      }
    ]
  },

  {
    id: "USR-INT-006",
    nombre: "Natalia Rojas",
    iniciales: "NR",
    correo: "natalia.rojas@sgcf.demo",
    telefono: "+57 300 555 0106",

    rol: "Consulta",
    area: "Control Interno",

    estado: "INACTIVO",

    fechaCreacion: "18 jun 2026",
    ultimoAcceso: "17 sep 2026 · 10:05",

    sesionesActivas: 0,

    permisos: [
      "Dashboard",
      "Clientes",
      "Auditoría"
    ],

    actividad: [
      {
        fecha: "17 sep 2026 · 10:05",
        accion: "Consulta de auditoría",
        resultado: "EXITOSO"
      }
    ]
  }
];

const SGCF_ROLES_DEMO = [
  {
    id: "ROL-001",
    nombre: "Administrador",
    descripcion:
      "Acceso completo a los módulos internos del SGCF."
  },
  {
    id: "ROL-002",
    nombre: "Analista de Crédito",
    descripcion:
      "Gestión de solicitudes, evaluación y análisis crediticio."
  },
  {
    id: "ROL-003",
    nombre: "Gestor de Cartera",
    descripcion:
      "Seguimiento de créditos, pagos y mora."
  },
  {
    id: "ROL-004",
    nombre: "Analista de Seguridad",
    descripcion:
      "Gestión de alertas y operaciones en revisión."
  },
  {
    id: "ROL-005",
    nombre: "Operador",
    descripcion:
      "Consulta y seguimiento de operaciones."
  },
  {
    id: "ROL-006",
    nombre: "Consulta",
    descripcion:
      "Acceso de solo lectura a módulos autorizados."
  }
];