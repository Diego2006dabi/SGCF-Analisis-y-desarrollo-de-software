"use strict";

const cuotaModel =
  require("../models/cuota.model");

async function getCuotas() {
  return cuotaModel.findAll();
}

async function getCuotaById(id) {
  const cuota =
    await cuotaModel.findById(id);

  if (!cuota) {
    const error =
      new Error(
        "Cuota no encontrada."
      );

    error.status = 404;

    throw error;
  }

  return cuota;
}

async function getCuotasByContratoId(
  contratoId
) {
  const contrato =
    await cuotaModel.findContratoById(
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

  return cuotaModel.findByContratoId(
    contratoId
  );
}

async function crearCuota(data) {
  const {
    id_contrato,
    numero_cuota,
    valor_cuota,
    fecha_vencimiento,
    saldo_pendiente,
    estado_cuota,
    fecha_pago
  } = data;

  if (
    !id_contrato ||
    !numero_cuota ||
    valor_cuota === undefined ||
    !fecha_vencimiento
  ) {
    const error =
      new Error(
        "Faltan datos obligatorios para registrar la cuota."
      );

    error.status = 400;

    throw error;
  }

  const contrato =
    await cuotaModel.findContratoById(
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

  const numero =
    Number(numero_cuota);

  if (
    numero < 1 ||
    numero > Number(
      contrato.plazo_meses
    )
  ) {
    const error =
      new Error(
        `El número de cuota debe estar entre 1 y ${contrato.plazo_meses}.`
      );

    error.status = 400;

    throw error;
  }

  const cuotaExistente =
    await cuotaModel
      .findByContratoAndNumero(
        id_contrato,
        numero
      );

  if (cuotaExistente) {
    const error =
      new Error(
        "Esta cuota ya existe para el contrato."
      );

    error.status = 409;

    throw error;
  }

  const valor =
    Number(valor_cuota);

  if (
    !Number.isFinite(valor) ||
    valor <= 0
  ) {
    const error =
      new Error(
        "El valor de la cuota debe ser mayor que cero."
      );

    error.status = 400;

    throw error;
  }

  const saldo =
    saldo_pendiente === undefined
      ? valor
      : Number(
          saldo_pendiente
        );

  if (
    !Number.isFinite(saldo) ||
    saldo < 0
  ) {
    const error =
      new Error(
        "El saldo pendiente no es válido."
      );

    error.status = 400;

    throw error;
  }

  const id =
    await cuotaModel.create({
      id_contrato:
        Number(id_contrato),

      numero_cuota:
        numero,

      valor_cuota:
        valor,

      fecha_vencimiento,

      saldo_pendiente:
        saldo,

      estado_cuota:
        estado_cuota
          ? String(
              estado_cuota
            ).trim()
          : "pendiente",

      fecha_pago:
        fecha_pago || null
    });

  return getCuotaById(id);
}

module.exports = {
  getCuotas,
  getCuotaById,
  getCuotasByContratoId,
  crearCuota
};