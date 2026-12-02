"use strict";

const SGCF_CLIENTES_DEMO = {
  miguel: {
    id: "CLI-001",
    nombre: "Miguel Lopez",
    primerNombre: "Miguel",
    iniciales: "ML",
    rol: "Cliente",
    tipoPerfil: "cliente-completo",

    cuenta: {
      existe: true,
      id: "CTA-001",
      numero: "4582",
      tipo: "Cuenta de ahorros",
      estado: "ACTIVA",
      saldoDisponible: 8450000,
      saldoBolsillos: 1500000,
      saldoTotal: 9950000,
      fechaApertura: "12 mar 2025",

      bolsillos: [
        {
          id: "BOL-001",
          nombre: "Viaje",
          saldo: 1000000,
          meta: 2500000
        },
        {
          id: "BOL-002",
          nombre: "Emergencias",
          saldo: 500000,
          meta: 1500000
        }
      ]
    },

    tarjeta: {
      existe: true,
      id: "TDC-001",
      numero: "8392",
      estado: "ACTIVA",

      cupoTotal: 5000000,
      cupoUtilizado: 1800000,
      cupoDisponible: 3200000,

      fechaCorte: "18 de cada mes",
      fechaPago: "28 de cada mes",

      pagoMinimo: 280000,
      pagoTotal: 1800000,

      movimientos: [
        {
          id: "TDC-MOV-001",
          comercio: "Tech Store",
          categoria: "Tecnología",
          fecha: "30 sep 2026",
          monto: 450000,
          estado: "APROBADO"
        },
        {
          id: "TDC-MOV-002",
          comercio: "Market Plus",
          categoria: "Mercado",
          fecha: "28 sep 2026",
          monto: 185000,
          estado: "APROBADO"
        },
        {
          id: "TDC-MOV-003",
          comercio: "Streaming Digital",
          categoria: "Entretenimiento",
          fecha: "24 sep 2026",
          monto: 49900,
          estado: "APROBADO"
        },
        {
          id: "TDC-MOV-004",
          comercio: "Restaurante Central",
          categoria: "Restaurantes",
          fecha: "21 sep 2026",
          monto: 126000,
          estado: "APROBADO"
        }
      ]
    },

    prestamo: {
      existe: true,
      id: "CRE-001",
      producto: "Préstamo personal",
      estado: "ACTIVO",

      montoOriginal: 15000000,
      saldoPendiente: 12000000,

      tasa: 18,
      plazo: 24,
      cuotasRestantes: 18,

      proximaCuota: 850000,
      proximaFecha: "15 oct 2026",

      cuotas: [
        {
          numero: 7,
          fecha: "15 oct 2026",
          capital: 625000,
          interes: 225000,
          total: 850000,
          estado: "PENDIENTE"
        },
        {
          numero: 8,
          fecha: "15 nov 2026",
          capital: 635000,
          interes: 215000,
          total: 850000,
          estado: "PENDIENTE"
        },
        {
          numero: 9,
          fecha: "15 dic 2026",
          capital: 645000,
          interes: 205000,
          total: 850000,
          estado: "PENDIENTE"
        },
        {
          numero: 10,
          fecha: "15 ene 2027",
          capital: 655000,
          interes: 195000,
          total: 850000,
          estado: "PENDIENTE"
        }
      ],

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
      ]
    },

    productos: [
      {
        id: "CTA-001",
        tipo: "cuenta",
        nombre: "Cuenta de ahorros",
        estado: "ACTIVA"
      },
      {
        id: "TDC-001",
        tipo: "tarjeta",
        nombre: "Tarjeta de crédito",
        estado: "ACTIVA"
      },
      {
        id: "CRE-001",
        tipo: "prestamo",
        nombre: "Préstamo personal",
        estado: "ACTIVO"
      }
    ],

    proximoPago: {
      existe: true,
      valor: 850000,
      fecha: "15 de octubre de 2026",
      producto: "Préstamo personal"
    },

    solicitudActiva: null,

    acciones: {
      transferir: true,
      movimientos: true,
      solicitarCredito: true,
      pagarCredito: true,
      documentos: true
    },

    movimientos: [
      {
        id: "MOV-001",
        descripcion: "Transferencia recibida",
        fecha: "01 oct 2026",
        estado: "Completada",
        tipoEstado: "success",
        monto: 350000,
        tipo: "entrada"
      },
      {
        id: "MOV-002",
        descripcion: "Pago establecimiento",
        fecha: "30 sep 2026",
        estado: "Aprobado",
        tipoEstado: "success",
        monto: 125000,
        tipo: "salida"
      },
      {
        id: "MOV-003",
        descripcion: "Transferencia enviada",
        fecha: "29 sep 2026",
        estado: "Completada",
        tipoEstado: "success",
        monto: 200000,
        tipo: "salida"
      },
      {
        id: "MOV-004",
        descripcion: "Pago préstamo",
        fecha: "27 sep 2026",
        estado: "Aplicado",
        tipoEstado: "success",
        monto: 850000,
        tipo: "salida"
      }
    ],

    notificaciones: [
      {
        titulo: "Próximo pago",
        descripcion: "Tu próxima cuota vence el 15 de octubre.",
        tipo: "warning"
      },
      {
        titulo: "Transferencia recibida",
        descripcion: "Recibiste $350.000.",
        tipo: "success"
      }
    ]
  },

  juliana: {
    id: "CLI-002",
    nombre: "Juliana Perez",
    primerNombre: "Juliana",
    iniciales: "JP",
    rol: "Cliente",
    tipoPerfil: "cliente-solicitud",

    cuenta: {
      existe: false
    },

    tarjeta: {
      existe: false
    },

    prestamo: {
      existe: false
    },

    productos: [],

    proximoPago: {
      existe: false
    },

    solicitudActiva: {
      id: "SOL-0001",
      producto: "Crédito personal",
      monto: 15000000,
      estado: "Evaluación de riesgo",
      progreso: 58
    },

    acciones: {
      transferir: false,
      movimientos: false,
      solicitarCredito: true,
      pagarCredito: false,
      documentos: true
    },

    movimientos: [],

    notificaciones: [
      {
        titulo: "Solicitud actualizada",
        descripcion: "Tu crédito avanzó a evaluación de riesgo.",
        tipo: "info"
      },
      {
        titulo: "Documentos completos",
        descripcion: "Tus documentos fueron recibidos correctamente.",
        tipo: "success"
      }
    ]
  },

  julian: {
    id: "CLI-003",
    nombre: "Julian Aguilera",
    primerNombre: "Julian",
    iniciales: "JA",
    rol: "Cliente",
    tipoPerfil: "cliente-transaccional",

    cuenta: {
      existe: true,
      id: "CTA-003",
      numero: "7214",
      tipo: "Cuenta de ahorros",
      estado: "ACTIVA",
      saldoDisponible: 3250000,
      saldoBolsillos: 300000,
      saldoTotal: 3550000,
      fechaApertura: "03 jun 2026",

      bolsillos: [
        {
          id: "BOL-003",
          nombre: "Ahorro",
          saldo: 300000,
          meta: 1000000
        }
      ]
    },

    tarjeta: {
      existe: false
    },

    prestamo: {
      existe: false
    },

    productos: [
      {
        id: "CTA-003",
        tipo: "cuenta",
        nombre: "Cuenta de ahorros",
        estado: "ACTIVA"
      }
    ],

    proximoPago: {
      existe: false
    },

    solicitudActiva: null,

    acciones: {
      transferir: true,
      movimientos: true,
      solicitarCredito: true,
      pagarCredito: false,
      documentos: true
    },

    movimientos: [
      {
        id: "MOV-011",
        descripcion: "Transferencia recibida de Miguel Lopez",
        fecha: "01 oct 2026",
        estado: "Completada",
        tipoEstado: "success",
        monto: 350000,
        tipo: "entrada"
      },
      {
        id: "MOV-012",
        descripcion: "Transferencia enviada",
        fecha: "28 sep 2026",
        estado: "Completada",
        tipoEstado: "success",
        monto: 120000,
        tipo: "salida"
      }
    ],

    notificaciones: [
      {
        titulo: "Transferencia recibida",
        descripcion: "Miguel Lopez te envió $350.000.",
        tipo: "success"
      }
    ]
  },

  juanjose: {
    id: "CLI-004",
    nombre: "Juan Jose Rojas Prado",
    primerNombre: "Juan Jose",
    iniciales: "JR",
    rol: "Cliente",
    tipoPerfil: "cliente-riesgo-demo",

    cuenta: {
      existe: true,
      id: "CTA-004",
      numero: "9031",
      tipo: "Cuenta de ahorros",
      estado: "ACTIVA",
      saldoDisponible: 9800000,
      saldoBolsillos: 0,
      saldoTotal: 9800000,
      fechaApertura: "22 ago 2026",
      bolsillos: []
    },

    tarjeta: {
      existe: false
    },

    prestamo: {
      existe: false
    },

    productos: [
      {
        id: "CTA-004",
        tipo: "cuenta",
        nombre: "Cuenta de ahorros",
        estado: "ACTIVA"
      }
    ],

    proximoPago: {
      existe: false
    },

    solicitudActiva: null,

    acciones: {
      transferir: true,
      movimientos: true,
      solicitarCredito: true,
      pagarCredito: false,
      documentos: true
    },

    movimientos: [
      {
        id: "MOV-021",
        descripcion: "Transferencia enviada",
        fecha: "01 oct 2026",
        estado: "En validación",
        tipoEstado: "warning",
        monto: 8500000,
        tipo: "salida"
      },
      {
        id: "MOV-022",
        descripcion: "Depósito recibido",
        fecha: "30 sep 2026",
        estado: "Completado",
        tipoEstado: "success",
        monto: 9500000,
        tipo: "entrada"
      }
    ],

    notificaciones: [
      {
        titulo: "Operación en validación",
        descripcion: "Una de tus operaciones requiere validación adicional.",
        tipo: "warning"
      }
    ]
  }
};