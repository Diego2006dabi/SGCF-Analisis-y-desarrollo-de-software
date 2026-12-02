"use strict";

const pagoModel =
  require("../models/pago.model");

async function getPagos() {
  return pagoModel.findAll();
}

async function getPagoById(id) {
  const pago =
    await pagoModel.findById(id);

  if (!pago) {
    const error =
      new Error(
        "Pago no encontrado."
      );

    error.status = 404;

    throw error;
  }

  return pago;
}

async function getPagosByContratoId(
  contratoId
) {
  const contrato =
    await pagoModel.findContratoById(
      contratoId
    );

  if (!contrato) {
    const error =
      new Error(
        "El contrato no existe."
      );

    error.status = 404;

    throw error;
  }

  return pagoModel.findByContratoId(
    contratoId
  );
}

function generarReferenciaPago() {
  return `PAG-${Date.now()}`;
}

async function crearPago(data) {
  const {
    id_contrato,
    monto_pago,
    fecha_pago,
    medio_pago,
    referencia_pago,
    estado_pago,
    observaciones
  } = data;

  if (
    !id_contrato ||
    monto_pago === undefined ||
    !medio_pago
  ) {
    const error =
      new Error(
        "Faltan datos obligatorios para registrar el pago."
      );

    error.status = 400;

    throw error;
  }

  const contrato =
    await pagoModel.findContratoById(
      id_contrato
    );

  if (!contrato) {
    const error =
      new Error(
        "El contrato no existe."
      );

    error.status = 404;

    throw error;
  }

  if (
    Number(contrato.estado) !== 1
  ) {
    const error =
      new Error(
        "El contrato no se encuentra activo."
      );

    error.status = 400;

    throw error;
  }

  const monto =
    Number(monto_pago);

  if (
    !Number.isFinite(monto) ||
    monto <= 0
  ) {
    const error =
      new Error(
        "El monto del pago debe ser mayor que cero."
      );

    error.status = 400;

    throw error;
  }

  const referencia =
    referencia_pago
      ? String(
          referencia_pago
        ).trim()
      : generarReferenciaPago();

  const pagoExistente =
    await pagoModel.findByReferencia(
      referencia
    );

  if (pagoExistente) {
    const error =
      new Error(
        "La referencia de pago ya existe."
      );

    error.status = 409;

    throw error;
  }

  const id =
    await pagoModel.create({
      id_contrato:
        Number(id_contrato),

      monto_pago:
        monto,

      fecha_pago:
        fecha_pago ||
        new Date(),

      medio_pago:
        String(
          medio_pago
        ).trim(),

      referencia_pago:
        referencia,

      estado_pago:
        estado_pago
          ? String(
              estado_pago
            ).trim()
          : "registrado",

      observaciones:
        observaciones
          ? String(
              observaciones
            ).trim()
          : null
    });

  return getPagoById(id);
}

module.exports = {
  getPagos,
  getPagoById,
  getPagosByContratoId,
  crearPago
};