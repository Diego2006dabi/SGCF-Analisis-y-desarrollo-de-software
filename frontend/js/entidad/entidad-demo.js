"use strict";

const SGCF_ENTIDAD_DEMO = {
  usuarioInterno: {
    id: "USR-INT-001",
    nombre: "Alejandro Acosta",
    primerNombre: "Alejandro",
    iniciales: "AA",
    rol: "Administrador",
    area: "Operaciones de Crédito"
  },

  metricas: {
    clientesActivos: 24,
    solicitudesActivas: 8,
    creditosActivos: 16,
    saldoCartera: 186500000,
    carteraVencida: 12750000,
    operacionesHoy: 34,
    alertasPendientes: 4
  },

  clientes: [
    {
      id: "CLI-001",
      key: "miguel",
      nombre: "Miguel Lopez",
      iniciales: "ML",
      documento: "CC ••••••4582",
      correo: "miguel.lopez@demo.sgcf.com",
      telefono: "+57 300 555 4582",
      ciudad: "Bogotá",
      fechaRegistro: "12 mar 2025",
      estado: "ACTIVO",
      segmento: "Persona Natural",
      productos: 3,
      saldoTotal: 9950000,
      deudaTotal: 12000000,
      solicitudesActivas: 0,
      alertas: 0,
      nivelRiesgo: "BAJO"
    },
    {
      id: "CLI-002",
      key: "juliana",
      nombre: "Juliana Perez",
      iniciales: "JP",
      documento: "CC ••••••1204",
      correo: "juliana.perez@demo.sgcf.com",
      telefono: "+57 300 555 1204",
      ciudad: "Bogotá",
      fechaRegistro: "18 sep 2026",
      estado: "ACTIVO",
      segmento: "Persona Natural",
      productos: 0,
      saldoTotal: 0,
      deudaTotal: 0,
      solicitudesActivas: 1,
      alertas: 0,
      nivelRiesgo: "MEDIO"
    },
    {
      id: "CLI-003",
      key: "julian",
      nombre: "Julian Aguilera",
      iniciales: "JA",
      documento: "CC ••••••7214",
      correo: "julian.aguilera@demo.sgcf.com",
      telefono: "+57 300 555 7214",
      ciudad: "Medellín",
      fechaRegistro: "03 jun 2026",
      estado: "ACTIVO",
      segmento: "Persona Natural",
      productos: 1,
      saldoTotal: 3550000,
      deudaTotal: 0,
      solicitudesActivas: 0,
      alertas: 0,
      nivelRiesgo: "BAJO"
    },
    {
      id: "CLI-004",
      key: "juanjose",
      nombre: "Juan Jose Rojas Prado",
      iniciales: "JR",
      documento: "CC ••••••9031",
      correo: "juanjose.rojas@demo.sgcf.com",
      telefono: "+57 300 555 9031",
      ciudad: "Bogotá",
      fechaRegistro: "22 ago 2026",
      estado: "ACTIVO",
      segmento: "Persona Natural",
      productos: 1,
      saldoTotal: 9800000,
      deudaTotal: 0,
      solicitudesActivas: 0,
      alertas: 1,
      nivelRiesgo: "ALTO"
    },
    {
      id: "CLI-005",
      key: "camila",
      nombre: "Camila Torres",
      iniciales: "CT",
      documento: "CC ••••••4120",
      correo: "camila.torres@demo.sgcf.com",
      telefono: "+57 300 555 4120",
      ciudad: "Cali",
      fechaRegistro: "15 ene 2026",
      estado: "ACTIVO",
      segmento: "Persona Natural",
      productos: 2,
      saldoTotal: 4200000,
      deudaTotal: 7800000,
      solicitudesActivas: 1,
      alertas: 0,
      nivelRiesgo: "BAJO"
    },
    {
      id: "CLI-006",
      key: "andina",
      nombre: "Comercializadora Andina",
      iniciales: "CA",
      documento: "NIT ••••••8901",
      correo: "finanzas@andina.demo",
      telefono: "+57 601 555 8901",
      ciudad: "Bogotá",
      fechaRegistro: "10 nov 2024",
      estado: "ACTIVO",
      segmento: "Empresa",
      productos: 2,
      saldoTotal: 18500000,
      deudaTotal: 28500000,
      solicitudesActivas: 0,
      alertas: 1,
      nivelRiesgo: "MEDIO"
    }
  ],

  solicitudes: [
    {
      id: "SOL-0001",
      clienteId: "CLI-002",
      cliente: "Juliana Perez",
      producto: "Crédito personal",
      monto: 15000000,
      estado: "Evaluación de riesgo",
      responsable: "Alejandro Acosta",
      fecha: "18 sep 2026"
    },
    {
      id: "SOL-0012",
      clienteId: "CLI-005",
      cliente: "Camila Torres",
      producto: "Libre inversión",
      monto: 22000000,
      estado: "Documentación",
      responsable: "Laura Gómez",
      fecha: "29 sep 2026"
    },
    {
      id: "SOL-0013",
      clienteId: "CLI-007",
      cliente: "Santiago Ruiz",
      producto: "Crédito personal",
      monto: 8500000,
      estado: "Decisión",
      responsable: "Alejandro Acosta",
      fecha: "30 sep 2026"
    },
    {
      id: "SOL-0014",
      clienteId: "CLI-008",
      cliente: "Valentina Castro",
      producto: "Libre inversión",
      monto: 18000000,
      estado: "Formalización",
      responsable: "Laura Gómez",
      fecha: "01 oct 2026"
    }
  ],

  operaciones: [
    {
      id: "TRX-2601001",
      clienteId: "CLI-001",
      cliente: "Miguel Lopez",
      tipo: "Transferencia",
      monto: 350000,
      estado: "COMPLETADA",
      fecha: "01 oct 2026 · 09:42"
    },
    {
      id: "TRX-2601002",
      clienteId: "CLI-004",
      cliente: "Juan Jose Rojas Prado",
      tipo: "Transferencia",
      monto: 8500000,
      estado: "EN_REVISION",
      fecha: "01 oct 2026 · 10:18"
    },
    {
      id: "PAG-2601003",
      clienteId: "CLI-001",
      cliente: "Miguel Lopez",
      tipo: "Pago crédito",
      monto: 850000,
      estado: "APLICADO",
      fecha: "01 oct 2026 · 11:06"
    },
    {
      id: "DEP-2601004",
      clienteId: "CLI-003",
      cliente: "Julian Aguilera",
      tipo: "Depósito",
      monto: 1200000,
      estado: "COMPLETADA",
      fecha: "01 oct 2026 · 12:24"
    }
  ],

  alertas: [
    {
      id: "ALT-001",
      clienteId: "CLI-004",
      cliente: "Juan Jose Rojas Prado",
      tipo: "Operación inusual",
      severidad: "ALTA",
      descripcion:
        "Transferencia por $8.500.000 requiere revisión.",
      estado: "PENDIENTE"
    },
    {
      id: "ALT-002",
      clienteId: "CLI-006",
      cliente: "Comercializadora Andina",
      tipo: "Pago vencido",
      severidad: "MEDIA",
      descripcion:
        "Crédito presenta una cuota con 12 días de vencimiento.",
      estado: "PENDIENTE"
    },
    {
      id: "ALT-003",
      clienteId: "CLI-009",
      cliente: "Carlos Mendoza",
      tipo: "Documentación",
      severidad: "MEDIA",
      descripcion:
        "Documento de identidad próximo a vencer.",
      estado: "PENDIENTE"
    },
    {
      id: "ALT-004",
      clienteId: "CLI-010",
      cliente: "Servicios Delta",
      tipo: "Concentración",
      severidad: "BAJA",
      descripcion:
        "Revisión preventiva de exposición del cliente.",
      estado: "PENDIENTE"
    }
  ],

  cartera: [
    {
      clienteId: "CLI-001",
      cliente: "Miguel Lopez",
      credito: "CRE-001",
      saldo: 12000000,
      cuota: 850000,
      diasMora: 0,
      estado: "AL_DIA"
    },
    {
      clienteId: "CLI-006",
      cliente: "Comercializadora Andina",
      credito: "CRE-014",
      saldo: 28500000,
      cuota: 2400000,
      diasMora: 12,
      estado: "VENCIDO"
    },
    {
      clienteId: "CLI-005",
      cliente: "Camila Torres",
      credito: "CRE-009",
      saldo: 7800000,
      cuota: 690000,
      diasMora: 0,
      estado: "AL_DIA"
    }
  ],

  documentosClientes: {
    "CLI-001": [
      {
        nombre: "Documento de identidad",
        tipo: "Identidad",
        estado: "VIGENTE"
      },
      {
        nombre: "Contrato CRE-001",
        tipo: "Contrato",
        estado: "DISPONIBLE"
      },
      {
        nombre: "Plan de pagos",
        tipo: "Crédito",
        estado: "DISPONIBLE"
      }
    ],

    "CLI-002": [
      {
        nombre: "Documento de identidad",
        tipo: "Identidad",
        estado: "RECIBIDO"
      },
      {
        nombre: "Comprobante de ingresos",
        tipo: "Solicitud",
        estado: "RECIBIDO"
      },
      {
        nombre: "Solicitud firmada",
        tipo: "Solicitud",
        estado: "RECIBIDO"
      }
    ],

    "CLI-003": [
      {
        nombre: "Documento de identidad",
        tipo: "Identidad",
        estado: "VIGENTE"
      }
    ],

    "CLI-004": [
      {
        nombre: "Documento de identidad",
        tipo: "Identidad",
        estado: "VIGENTE"
      }
    ],

    "CLI-005": [
      {
        nombre: "Documento de identidad",
        tipo: "Identidad",
        estado: "VIGENTE"
      },
      {
        nombre: "Comprobante de ingresos",
        tipo: "Solicitud",
        estado: "RECIBIDO"
      }
    ],

    "CLI-006": [
      {
        nombre: "Certificado de existencia",
        tipo: "Empresa",
        estado: "VIGENTE"
      },
      {
        nombre: "Contrato CRE-014",
        tipo: "Contrato",
        estado: "DISPONIBLE"
      }
    ]
  }
};