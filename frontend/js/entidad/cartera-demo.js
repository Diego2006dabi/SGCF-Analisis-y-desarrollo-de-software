"use strict";

const SGCF_CARTERA_DEMO = [
  {
    creditoId: "CRE-001",
    clienteId: "CLI-001",
    cliente: "Miguel Lopez",

    producto: "Préstamo personal",
    estado: "AL_DIA",

    montoOriginal: 15000000,
    saldoPendiente: 12000000,

    tasa: 18,
    plazo: 24,

    cuotaActual: 7,
    totalCuotas: 24,

    valorCuota: 850000,
    proximaFecha: "15 oct 2026",

    diasMora: 0,
    saldoVencido: 0,

    pagosRealizados: 6,
    cuotasPendientes: 18,

    ultimaFechaPago: "15 sep 2026",
    ultimoPago: 850000,

    responsable: "Alejandro Acosta",

    pagos: [
      {
        id: "PAG-006",
        fecha: "15 sep 2026",
        monto: 850000,
        estado: "APLICADO"
      },
      {
        id: "PAG-005",
        fecha: "15 ago 2026",
        monto: 850000,
        estado: "APLICADO"
      },
      {
        id: "PAG-004",
        fecha: "15 jul 2026",
        monto: 850000,
        estado: "APLICADO"
      }
    ],

    cuotas: [
      {
        numero: 7,
        fecha: "15 oct 2026",
        valor: 850000,
        estado: "PENDIENTE"
      },
      {
        numero: 8,
        fecha: "15 nov 2026",
        valor: 850000,
        estado: "PENDIENTE"
      },
      {
        numero: 9,
        fecha: "15 dic 2026",
        valor: 850000,
        estado: "PENDIENTE"
      }
    ]
  },

  {
    creditoId: "CRE-002",
    clienteId: "CLI-002",
    cliente: "Juliana Perez",

    producto: "Crédito personal",
    estado: "AL_DIA",

    montoOriginal: 15000000,
    saldoPendiente: 15000000,

    tasa: 18,
    plazo: 24,

    cuotaActual: 1,
    totalCuotas: 24,

    valorCuota: 820000,
    proximaFecha: "15 nov 2026",

    diasMora: 0,
    saldoVencido: 0,

    pagosRealizados: 0,
    cuotasPendientes: 24,

    ultimaFechaPago: null,
    ultimoPago: 0,

    responsable: "Alejandro Acosta",

    pagos: [],

    cuotas: [
      {
        numero: 1,
        fecha: "15 nov 2026",
        valor: 820000,
        estado: "PENDIENTE"
      },
      {
        numero: 2,
        fecha: "15 dic 2026",
        valor: 820000,
        estado: "PENDIENTE"
      },
      {
        numero: 3,
        fecha: "15 ene 2027",
        valor: 820000,
        estado: "PENDIENTE"
      }
    ]
  },

  {
    creditoId: "CRE-009",
    clienteId: "CLI-005",
    cliente: "Camila Torres",

    producto: "Libre inversión",
    estado: "AL_DIA",

    montoOriginal: 12000000,
    saldoPendiente: 7800000,

    tasa: 19.5,
    plazo: 24,

    cuotaActual: 11,
    totalCuotas: 24,

    valorCuota: 690000,
    proximaFecha: "12 oct 2026",

    diasMora: 0,
    saldoVencido: 0,

    pagosRealizados: 10,
    cuotasPendientes: 14,

    ultimaFechaPago: "12 sep 2026",
    ultimoPago: 690000,

    responsable: "Laura Gómez",

    pagos: [
      {
        id: "PAG-0910",
        fecha: "12 sep 2026",
        monto: 690000,
        estado: "APLICADO"
      },
      {
        id: "PAG-0909",
        fecha: "12 ago 2026",
        monto: 690000,
        estado: "APLICADO"
      }
    ],

    cuotas: [
      {
        numero: 11,
        fecha: "12 oct 2026",
        valor: 690000,
        estado: "PENDIENTE"
      },
      {
        numero: 12,
        fecha: "12 nov 2026",
        valor: 690000,
        estado: "PENDIENTE"
      }
    ]
  },

  {
    creditoId: "CRE-014",
    clienteId: "CLI-006",
    cliente: "Comercializadora Andina",

    producto: "Crédito empresarial",
    estado: "VENCIDO",

    montoOriginal: 42000000,
    saldoPendiente: 28500000,

    tasa: 21,
    plazo: 24,

    cuotaActual: 9,
    totalCuotas: 24,

    valorCuota: 2400000,
    proximaFecha: "19 sep 2026",

    diasMora: 12,
    saldoVencido: 2400000,

    pagosRealizados: 8,
    cuotasPendientes: 16,

    ultimaFechaPago: "19 ago 2026",
    ultimoPago: 2400000,

    responsable: "Alejandro Acosta",

    pagos: [
      {
        id: "PAG-1408",
        fecha: "19 ago 2026",
        monto: 2400000,
        estado: "APLICADO"
      },
      {
        id: "PAG-1407",
        fecha: "19 jul 2026",
        monto: 2400000,
        estado: "APLICADO"
      }
    ],

    cuotas: [
      {
        numero: 9,
        fecha: "19 sep 2026",
        valor: 2400000,
        estado: "VENCIDA"
      },
      {
        numero: 10,
        fecha: "19 oct 2026",
        valor: 2400000,
        estado: "PENDIENTE"
      },
      {
        numero: 11,
        fecha: "19 nov 2026",
        valor: 2400000,
        estado: "PENDIENTE"
      }
    ]
  }
];