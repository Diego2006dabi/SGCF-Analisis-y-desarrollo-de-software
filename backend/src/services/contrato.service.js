"use strict";

const contratoModel =
  require("../models/contrato.model");

async function getContratos() {
  return contratoModel.findAll();
}

async function getContratoById(id) {
  const contrato =
    await contratoModel.findById(id);

  if (!contrato) {
    const error =
      new Error(
        "Contrato no encontrado."
      );

    error.status = 404;

    throw error;
  }

  return contrato;
}

async function getContratoBySolicitudId(
  solicitudId
) {
  const contrato =
    await contratoModel
      .findBySolicitudId(
        solicitudId
      );

  if (!contrato) {
    const error =
      new Error(
        "La solicitud todavía no tiene contrato."
      );

    error.status = 404;

    throw error;
  }

  return contrato;
}

function generarNumeroContrato() {
  return `CON-${Date.now()}`;
}

function sumarMeses(
  fechaInicio,
  meses
) {
  const fecha =
    new Date(`${fechaInicio}T00:00:00`);

  fecha.setMonth(
    fecha.getMonth() +
    Number(meses)
  );

  return fecha
    .toISOString()
    .slice(0, 10);
}

async function crearContrato(data) {
  const {
    id_solicitud_credito,
    fecha_inicio,
    estado_contrato
  } = data;

  if (
    !id_solicitud_credito ||
    !fecha_inicio
  ) {
    const error =
      new Error(
        "La solicitud y la fecha de inicio son obligatorias."
      );

    error.status = 400;

    throw error;
  }

  const contratoExistente =
    await contratoModel
      .findBySolicitudId(
        id_solicitud_credito
      );

  if (contratoExistente) {
    const error =
      new Error(
        "Esta solicitud ya tiene un contrato registrado."
      );

    error.status = 409;

    throw error;
  }

  const decision =
    await contratoModel
      .findDecisionBySolicitudId(
        id_solicitud_credito
      );

  if (!decision) {
    const error =
      new Error(
        "La solicitud no tiene una decisión de crédito."
      );

    error.status = 400;

    throw error;
  }

  const tipoDecision =
    String(
      decision.tipo_decision
    )
      .trim()
      .toUpperCase();

  if (
    tipoDecision !== "APROBADA" &&
    tipoDecision !== "APROBADA_CON_CONDICIONES"
  ) {
    const error =
      new Error(
        "Solo se puede generar contrato para una solicitud aprobada."
      );

    error.status = 400;

    throw error;
  }

  const montoContrato =
    Number(
      decision.monto_aprobado
    );

  const plazoMeses =
    Number(
      decision.plazo_aprobado_meses
    );

  const tasaInteres =
    Number(
      decision.tasa_interes_aprobada
    );

  const fechaVencimiento =
    sumarMeses(
      fecha_inicio,
      plazoMeses
    );

  const numeroContrato =
    generarNumeroContrato();

  const idContrato =
    await contratoModel.create({
      id_solicitud_credito:
        Number(
          id_solicitud_credito
        ),

      numero_contrato:
        numeroContrato,

      monto_contrato:
        montoContrato,

      plazo_meses:
        plazoMeses,

      tasa_interes:
        tasaInteres,

      fecha_inicio,

      fecha_vencimiento:
        fechaVencimiento,

      estado_contrato:
        estado_contrato
          ? String(
              estado_contrato
            ).trim()
          : "vigente"
    });

  return getContratoById(
    idContrato
  );
}

module.exports = {
  getContratos,
  getContratoById,
  getContratoBySolicitudId,
  crearContrato
};