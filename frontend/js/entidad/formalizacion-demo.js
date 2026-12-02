"use strict";

const SGCF_FORMALIZACION_DEMO = {
  "SOL-0001": {
    id: "FOR-0001",
    solicitudId: "SOL-0001",
    clienteId: "CLI-002",
    cliente: "Juliana Perez",

    estado: "PENDIENTE_FORMALIZACION",

    producto: "Crédito personal",

    montoAutorizado: 15000000,
    plazoAutorizado: 24,
    tasaAnual: 18,

    responsable: "Alejandro Acosta",

    contrato: {
      id: "CON-0001",
      numero: "SGCF-2026-0001",
      estado: "BORRADOR",
      fechaGeneracion: null,
      fechaFirma: null
    },

    checklist: [
      {
        id: "CHK-001",
        nombre: "Documento de identidad",
        obligatorio: true,
        estado: "COMPLETO"
      },
      {
        id: "CHK-002",
        nombre: "Comprobante de ingresos",
        obligatorio: true,
        estado: "COMPLETO"
      },
      {
        id: "CHK-003",
        nombre: "Decisión de crédito",
        obligatorio: true,
        estado: "COMPLETO"
      },
      {
        id: "CHK-004",
        nombre: "Contrato firmado",
        obligatorio: true,
        estado: "PENDIENTE"
      },
      {
        id: "CHK-005",
        nombre: "Autorización de desembolso",
        obligatorio: true,
        estado: "PENDIENTE"
      }
    ],

    desembolso: {
      estado: "PENDIENTE",
      fecha: null,
      monto: 15000000,
      cuentaDestino: "PENDIENTE_CREACION",
      referencia: null
    },

    creditoGenerado: null,

    historial: [
      {
        fecha: "01 oct 2026",
        evento: "Solicitud aprobada",
        responsable: "Alejandro Acosta"
      },
      {
        fecha: "01 oct 2026",
        evento: "Enviada a formalización",
        responsable: "Sistema SGCF"
      }
    ]
  }
};