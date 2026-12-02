"use strict";

const aplicacionPagoModel =
  require(
    "../models/aplicacionPago.model"
  );

async function getAplicaciones() {
  return aplicacionPagoModel
    .findAll();
}

async function getAplicacionById(
  id
) {
  const aplicacion =
    await aplicacionPagoModel
      .findById(id);

  if (!aplicacion) {
    const error =
      new Error(
        "Aplicación de pago no encontrada."
      );

    error.status = 404;

    throw error;
  }

  return aplicacion;
}

async function getAplicacionesByPagoId(
  pagoId
) {
  return aplicacionPagoModel
    .findByPagoId(
      pagoId
    );
}

async function getAplicacionesByCuotaId(
  cuotaId
) {
  return aplicacionPagoModel
    .findByCuotaId(
      cuotaId
    );
}

async function crearAplicacion(
  data
) {
  const {
    id_pago,
    id_cuota,
    monto_aplicado
  } = data;

  if (
    !id_pago ||
    !id_cuota ||
    monto_aplicado === undefined
  ) {
    const error =
      new Error(
        "El pago, la cuota y el monto aplicado son obligatorios."
      );

    error.status = 400;

    throw error;
  }

  const id =
    await aplicacionPagoModel
      .createTransactional({
        id_pago:
          Number(id_pago),

        id_cuota:
          Number(id_cuota),

        monto_aplicado:
          Number(
            monto_aplicado
          )
      });

  return getAplicacionById(
    id
  );
}

module.exports = {
  getAplicaciones,
  getAplicacionById,
  getAplicacionesByPagoId,
  getAplicacionesByCuotaId,
  crearAplicacion
};