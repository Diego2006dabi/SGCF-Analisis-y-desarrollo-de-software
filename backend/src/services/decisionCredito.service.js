"use strict";

const decisionCreditoModel =
  require(
    "../models/decisionCredito.model"
  );

async function getDecisiones() {
  return decisionCreditoModel.findAll();
}

async function getDecisionById(id) {
  const decision =
    await decisionCreditoModel.findById(
      id
    );

  if (!decision) {
    const error =
      new Error(
        "Decisión de crédito no encontrada."
      );

    error.status = 404;

    throw error;
  }

  return decision;
}

async function getDecisionBySolicitudId(
  solicitudId
) {
  const decision =
    await decisionCreditoModel
      .findBySolicitudId(
        solicitudId
      );

  if (!decision) {
    const error =
      new Error(
        "La solicitud todavía no tiene una decisión de crédito."
      );

    error.status = 404;

    throw error;
  }

  return decision;
}

async function crearDecision(data) {
  const {
    id_solicitud_credito,
    id_usuario_aprobador,
    tipo_decision,
    monto_aprobado,
    plazo_aprobado_meses,
    tasa_interes_aprobada,
    condiciones
  } = data;

  if (
    !id_solicitud_credito ||
    !id_usuario_aprobador ||
    !tipo_decision
  ) {
    const error =
      new Error(
        "Faltan datos obligatorios para registrar la decisión."
      );

    error.status = 400;

    throw error;
  }

  const existeSolicitud =
    await decisionCreditoModel
      .solicitudExists(
        id_solicitud_credito
      );

  if (!existeSolicitud) {
    const error =
      new Error(
        "La solicitud de crédito no existe."
      );

    error.status = 404;

    throw error;
  }

  const existeAprobador =
    await decisionCreditoModel
      .usuarioExists(
        id_usuario_aprobador
      );

  if (!existeAprobador) {
    const error =
      new Error(
        "El usuario aprobador no existe."
      );

    error.status = 404;

    throw error;
  }

  const decisionExistente =
    await decisionCreditoModel
      .findBySolicitudId(
        id_solicitud_credito
      );

  if (decisionExistente) {
    const error =
      new Error(
        "Esta solicitud ya tiene una decisión de crédito registrada."
      );

    error.status = 409;

    throw error;
  }

  const tipo =
    String(
      tipo_decision
    )
      .trim()
      .toUpperCase();

  const tiposPermitidos = [
    "APROBADA",
    "APROBADA_CON_CONDICIONES",
    "RECHAZADA"
  ];

  if (
    !tiposPermitidos.includes(
      tipo
    )
  ) {
    const error =
      new Error(
        "El tipo de decisión no es válido."
      );

    error.status = 400;

    throw error;
  }

  if (
    tipo !== "RECHAZADA" &&
    (
      monto_aprobado === undefined ||
      plazo_aprobado_meses === undefined ||
      tasa_interes_aprobada === undefined
    )
  ) {
    const error =
      new Error(
        "Una aprobación debe incluir monto, plazo y tasa aprobada."
      );

    error.status = 400;

    throw error;
  }

  const id =
    await decisionCreditoModel.create({
      id_solicitud_credito:
        Number(
          id_solicitud_credito
        ),

      id_usuario_aprobador:
        Number(
          id_usuario_aprobador
        ),

      tipo_decision:
        tipo,

      monto_aprobado:
        tipo === "RECHAZADA"
          ? null
          : Number(
              monto_aprobado
            ),

      plazo_aprobado_meses:
        tipo === "RECHAZADA"
          ? null
          : Number(
              plazo_aprobado_meses
            ),

      tasa_interes_aprobada:
        tipo === "RECHAZADA"
          ? null
          : Number(
              tasa_interes_aprobada
            ),

      condiciones:
        condiciones
          ? String(
              condiciones
            ).trim()
          : null
    });

  return getDecisionById(id);
}

module.exports = {
  getDecisiones,
  getDecisionById,
  getDecisionBySolicitudId,
  crearDecision
};