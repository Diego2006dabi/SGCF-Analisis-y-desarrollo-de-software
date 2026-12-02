"use strict";

const SGCF_CONFIGURACION_DEMO = {
  general: {
    nombreEntidad: "SGCF Financial Demo",
    codigoEntidad: "SGCF-001",
    moneda: "COP",
    zonaHoraria: "America/Bogota",
    idioma: "es-CO",
    fechaOperacion: "02 oct 2026"
  },

  credito: {
    montoMinimo: 1000000,
    montoMaximo: 50000000,

    plazoMinimo: 6,
    plazoMaximo: 60,

    tasaBase: 18,

    endeudamientoMaximo: 40,
    scoreMinimo: 65,

    requiereEvaluacion: true,
    requiereDecision: true,
    requiereFormalizacion: true
  },

  operaciones: {
    limiteTransferencia: 10000000,
    limiteRevision: 8000000,

    habilitarTransferencias: true,
    habilitarDepositos: true,
    habilitarPagosCredito: true,
    habilitarDesembolsos: true,

    revisionOperacionesAltas: true
  },

  seguridad: {
    intentosLogin: 5,
    minutosBloqueo: 30,
    duracionSesion: 120,

    dobleValidacionInterna: false,
    cierreSesionInactividad: true,
    registrarAuditoria: true,
    revisionAlertas: true
  },

  notificaciones: {
    solicitudCreada: true,
    solicitudEvaluada: true,
    decisionRegistrada: true,
    creditoDesembolsado: true,
    cuotaProximaVencer: true,
    cuotaVencida: true,
    alertaSeguridad: true
  },

  cartera: {
    diasMoraAlerta: 1,
    diasMoraCritica: 30,

    notificarAntesVencimiento: 5,

    marcarVencidaAutomaticamente: true,
    permitirPagoParcial: true
  }
};