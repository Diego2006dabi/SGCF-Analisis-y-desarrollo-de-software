"use strict";

const SGCF_EVALUACIONES_DEMO = {
  "SOL-0001": {
    id: "EVA-0001",
    solicitudId: "SOL-0001",
    clienteId: "CLI-002",
    cliente: "Juliana Perez",

    estado: "EN_EVALUACION",

    analista: "Alejandro Acosta",
    fechaInicio: "25 sep 2026",
    fechaActualizacion: "01 oct 2026",

    informacionFinanciera: {
      ingresoMensual: 5200000,
      otrosIngresos: 600000,
      ingresoTotal: 5800000,

      gastosMensuales: 2100000,
      obligacionesActuales: 650000,

      disponibleAntesCredito: 3050000,

      cuotaEstimada: 820000,

      disponibleDespuesCredito: 2230000,

      endeudamientoActual: 11.2,
      endeudamientoProyectado: 25.3,

      capacidadPago: 2230000
    },

    variables: [
      {
        id: "VAR-001",
        nombre: "Estabilidad de ingresos",
        categoria: "Ingresos",
        resultado: "FAVORABLE",
        puntaje: 90,
        descripcion:
          "Ingresos mensuales estables según documentación aportada."
      },
      {
        id: "VAR-002",
        nombre: "Capacidad de pago",
        categoria: "Financiera",
        resultado: "FAVORABLE",
        puntaje: 88,
        descripcion:
          "El ingreso disponible cubre adecuadamente la cuota estimada."
      },
      {
        id: "VAR-003",
        nombre: "Nivel de endeudamiento",
        categoria: "Financiera",
        resultado: "FAVORABLE",
        puntaje: 82,
        descripcion:
          "El endeudamiento proyectado permanece dentro del rango definido para el escenario demo."
      },
      {
        id: "VAR-004",
        nombre: "Documentación",
        categoria: "Documental",
        resultado: "COMPLETA",
        puntaje: 100,
        descripcion:
          "Los documentos requeridos para la evaluación están disponibles."
      },
      {
        id: "VAR-005",
        nombre: "Comportamiento histórico",
        categoria: "Riesgo",
        resultado: "NEUTRO",
        puntaje: 72,
        descripcion:
          "No existen incidencias críticas registradas en el escenario demo."
      }
    ],

    documentos: [
      {
        nombre: "Documento de identidad",
        estado: "VALIDADO"
      },
      {
        nombre: "Comprobante de ingresos",
        estado: "VALIDADO"
      },
      {
        nombre: "Solicitud firmada",
        estado: "VALIDADO"
      }
    ],

    score: {
      valor: 84,
      nivel: "MEDIO",
      resultado: "FAVORABLE"
    },

    recomendacion: {
      estado: "PENDIENTE",
      decision: "",
      montoRecomendado: 15000000,
      plazoRecomendado: 24,
      observaciones: ""
    }
  },

  "SOL-0012": {
    id: "EVA-0012",
    solicitudId: "SOL-0012",
    clienteId: "CLI-005",
    cliente: "Camila Torres",

    estado: "PENDIENTE_DOCUMENTACION",

    analista: "Laura Gómez",
    fechaInicio: "30 sep 2026",
    fechaActualizacion: "01 oct 2026",

    informacionFinanciera: {
      ingresoMensual: 6800000,
      otrosIngresos: 400000,
      ingresoTotal: 7200000,

      gastosMensuales: 2800000,
      obligacionesActuales: 1050000,

      disponibleAntesCredito: 3350000,

      cuotaEstimada: 1150000,

      disponibleDespuesCredito: 2200000,

      endeudamientoActual: 14.6,
      endeudamientoProyectado: 30.6,

      capacidadPago: 2200000
    },

    variables: [],

    documentos: [
      {
        nombre: "Documento de identidad",
        estado: "VALIDADO"
      },
      {
        nombre: "Comprobante de ingresos",
        estado: "PENDIENTE"
      }
    ],

    score: {
      valor: 0,
      nivel: "PENDIENTE",
      resultado: "PENDIENTE"
    },

    recomendacion: {
      estado: "PENDIENTE",
      decision: "",
      montoRecomendado: 22000000,
      plazoRecomendado: 24,
      observaciones: ""
    }
  }
};