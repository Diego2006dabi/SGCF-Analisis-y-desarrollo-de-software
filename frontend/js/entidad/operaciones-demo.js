"use strict";

const SGCF_OPERACIONES_DEMO = [
  {
    id: "TRX-2601001",
    clienteId: "CLI-001",
    cliente: "Miguel Lopez",
    tipo: "TRANSFERENCIA",
    descripcion: "Transferencia enviada",
    cuentaOrigen: "CTA-001",
    cuentaDestino: "CTA-003",
    destinatario: "Julian Aguilera",
    monto: 350000,
    estado: "COMPLETADA",
    fecha: "01 oct 2026",
    hora: "09:42",
    canal: "Portal Cliente",
    referencia: "TRX-20261001-1001",
    observacion: "Operación completada correctamente."
  },

  {
    id: "TRX-2601002",
    clienteId: "CLI-004",
    cliente: "Juan Jose Rojas Prado",
    tipo: "TRANSFERENCIA",
    descripcion: "Transferencia enviada",
    cuentaOrigen: "CTA-004",
    cuentaDestino: "CTA-003",
    destinatario: "Julian Aguilera",
    monto: 8500000,
    estado: "EN_REVISION",
    fecha: "01 oct 2026",
    hora: "10:18",
    canal: "Portal Cliente",
    referencia: "TRX-20261001-1002",
    observacion:
      "La operación requiere validación adicional antes de completarse."
  },

  {
    id: "PAG-2601003",
    clienteId: "CLI-001",
    cliente: "Miguel Lopez",
    tipo: "PAGO_CREDITO",
    descripcion: "Pago de cuota de crédito",
    cuentaOrigen: "CTA-001",
    cuentaDestino: "CRE-001",
    destinatario: "Crédito CRE-001",
    monto: 850000,
    estado: "APLICADO",
    fecha: "01 oct 2026",
    hora: "11:06",
    canal: "Portal Cliente",
    referencia: "PAG-20261001-1003",
    observacion: "Pago aplicado correctamente al crédito."
  },

  {
    id: "DEP-2601004",
    clienteId: "CLI-003",
    cliente: "Julian Aguilera",
    tipo: "DEPOSITO",
    descripcion: "Depósito a cuenta",
    cuentaOrigen: "INTERNA",
    cuentaDestino: "CTA-003",
    destinatario: "Julian Aguilera",
    monto: 1200000,
    estado: "COMPLETADA",
    fecha: "01 oct 2026",
    hora: "12:24",
    canal: "Entidad",
    referencia: "DEP-20261001-1004",
    observacion: "Depósito registrado correctamente."
  },

  {
    id: "DES-2601005",
    clienteId: "CLI-002",
    cliente: "Juliana Perez",
    tipo: "DESEMBOLSO",
    descripcion: "Desembolso de crédito",
    cuentaOrigen: "CARTERA_SGCF",
    cuentaDestino: "CTA-002",
    destinatario: "Juliana Perez",
    monto: 15000000,
    estado: "COMPLETADA",
    fecha: "01 oct 2026",
    hora: "14:05",
    canal: "Entidad",
    referencia: "DES-20261001-1005",
    observacion:
      "Desembolso asociado al crédito CRE-002."
  },

  {
    id: "TRX-2600930",
    clienteId: "CLI-003",
    cliente: "Julian Aguilera",
    tipo: "TRANSFERENCIA",
    descripcion: "Transferencia enviada",
    cuentaOrigen: "CTA-003",
    cuentaDestino: "CTA-001",
    destinatario: "Miguel Lopez",
    monto: 120000,
    estado: "COMPLETADA",
    fecha: "30 sep 2026",
    hora: "16:14",
    canal: "Portal Cliente",
    referencia: "TRX-20260930-0930",
    observacion: "Operación completada correctamente."
  },

  {
    id: "TRX-2600929",
    clienteId: "CLI-006",
    cliente: "Comercializadora Andina",
    tipo: "TRANSFERENCIA",
    descripcion: "Transferencia rechazada",
    cuentaOrigen: "CTA-006",
    cuentaDestino: "CTA-001",
    destinatario: "Miguel Lopez",
    monto: 5200000,
    estado: "RECHAZADA",
    fecha: "29 sep 2026",
    hora: "18:32",
    canal: "Portal Cliente",
    referencia: "TRX-20260929-0929",
    observacion:
      "Operación rechazada por validación transaccional."
  }
];