"use strict";

const SGCF_DECISIONES_DEMO = {
  "SOL-0001": {
    id: "DEC-0001",
    solicitudId: "SOL-0001",
    clienteId: "CLI-002",
    cliente: "Juliana Perez",

    estado: "PENDIENTE",

    evaluacionId: "EVA-0001",
    recomendacionAnalista: "RECOMENDAR_APROBACION",

    montoSolicitado: 15000000,
    montoRecomendado: 15000000,
    plazoRecomendado: 24,

    score: 84,
    nivelRiesgo: "MEDIO",

    responsableDecision: "Alejandro Acosta",

    decision: "",
    montoAutorizado: 15000000,
    plazoAutorizado: 24,

    condiciones: "",
    fundamento: "",

    fechaDecision: null,

    historial: [
      {
        fecha: "18 sep 2026",
        evento: "Solicitud creada",
        responsable: "Sistema SGCF"
      },
      {
        fecha: "25 sep 2026",
        evento: "Evaluación iniciada",
        responsable: "Alejandro Acosta"
      },
      {
        fecha: "01 oct 2026",
        evento: "Evaluación completada",
        responsable: "Alejandro Acosta"
      }
    ]
  }
};