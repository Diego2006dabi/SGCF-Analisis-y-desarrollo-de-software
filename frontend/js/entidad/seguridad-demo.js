"use strict";

const SGCF_SEGURIDAD_DEMO = [
  {
    id: "ALT-001",
    clienteId: "CLI-004",
    cliente: "Juan Jose Rojas Prado",

    operacionId: "TRX-2601002",

    tipo: "OPERACION_INUSUAL",
    titulo: "Transferencia inusual",

    severidad: "ALTA",
    estado: "PENDIENTE",

    fecha: "01 oct 2026",
    hora: "10:18",

    monto: 8500000,

    responsable: "Alejandro Acosta",

    descripcion:
      "Transferencia por $8.500.000 requiere revisión antes de completarse.",

    señales: [
      {
        id: "SIG-001",
        titulo: "Monto elevado",
        nivel: "ALTA",
        descripcion:
          "El valor de la operación es considerablemente superior al patrón habitual del cliente demo."
      },
      {
        id: "SIG-002",
        titulo: "Cambio reciente en actividad",
        nivel: "MEDIA",
        descripcion:
          "Se registró un depósito elevado el día anterior a la transferencia."
      },
      {
        id: "SIG-003",
        titulo: "Cuenta de destino distinta",
        nivel: "MEDIA",
        descripcion:
          "El destinatario no presenta recurrencia suficiente en el historial disponible."
      }
    ],

    antecedentes: [
      {
        fecha: "30 sep 2026",
        evento: "Depósito recibido",
        monto: 9500000,
        estado: "COMPLETADO"
      },
      {
        fecha: "01 oct 2026",
        evento: "Transferencia enviada",
        monto: 8500000,
        estado: "EN_REVISION"
      }
    ],

    resolucion: {
      estado: "PENDIENTE",
      resultado: "",
      observaciones: "",
      fecha: null,
      responsable: null
    }
  },

  {
    id: "ALT-002",
    clienteId: "CLI-006",
    cliente: "Comercializadora Andina",

    operacionId: null,

    tipo: "CARTERA",
    titulo: "Pago vencido",

    severidad: "MEDIA",
    estado: "PENDIENTE",

    fecha: "01 oct 2026",
    hora: "08:30",

    monto: 2400000,

    responsable: "Alejandro Acosta",

    descripcion:
      "Crédito CRE-014 presenta una cuota vencida con 12 días de mora.",

    señales: [
      {
        id: "SIG-011",
        titulo: "Cuota vencida",
        nivel: "MEDIA",
        descripcion:
          "La cuota correspondiente al 19 de septiembre permanece pendiente."
      }
    ],

    antecedentes: [
      {
        fecha: "19 ago 2026",
        evento: "Último pago aplicado",
        monto: 2400000,
        estado: "APLICADO"
      }
    ],

    resolucion: {
      estado: "PENDIENTE",
      resultado: "",
      observaciones: "",
      fecha: null,
      responsable: null
    }
  },

  {
    id: "ALT-003",
    clienteId: "CLI-009",
    cliente: "Carlos Mendoza",

    operacionId: null,

    tipo: "DOCUMENTACION",
    titulo: "Documento próximo a vencer",

    severidad: "MEDIA",
    estado: "PENDIENTE",

    fecha: "30 sep 2026",
    hora: "15:10",

    monto: 0,

    responsable: "Laura Gómez",

    descripcion:
      "El documento de identidad registrado requiere actualización.",

    señales: [
      {
        id: "SIG-021",
        titulo: "Vigencia documental",
        nivel: "MEDIA",
        descripcion:
          "La fecha de vencimiento del documento está próxima."
      }
    ],

    antecedentes: [],

    resolucion: {
      estado: "PENDIENTE",
      resultado: "",
      observaciones: "",
      fecha: null,
      responsable: null
    }
  },

  {
    id: "ALT-004",
    clienteId: "CLI-010",
    cliente: "Servicios Delta",

    operacionId: null,

    tipo: "CONCENTRACION",
    titulo: "Revisión preventiva",

    severidad: "BAJA",
    estado: "PENDIENTE",

    fecha: "29 sep 2026",
    hora: "11:20",

    monto: 0,

    responsable: "Alejandro Acosta",

    descripcion:
      "Revisión preventiva de exposición del cliente.",

    señales: [
      {
        id: "SIG-031",
        titulo: "Concentración",
        nivel: "BAJA",
        descripcion:
          "La exposición agregada amerita una revisión preventiva."
      }
    ],

    antecedentes: [],

    resolucion: {
      estado: "PENDIENTE",
      resultado: "",
      observaciones: "",
      fecha: null,
      responsable: null
    }
  }
];