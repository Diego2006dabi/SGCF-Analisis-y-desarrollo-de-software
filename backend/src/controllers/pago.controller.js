"use strict";

const {
  getPagos,
  getPagoById,
  getPagosByContratoId,
  crearPago
} = require(
  "../services/pago.service"
);

async function listPagos(
  req,
  res,
  next
) {
  try {
    const pagos =
      await getPagos();

    return res
      .status(200)
      .json({
        success: true,
        count: pagos.length,
        data: pagos
      });
  } catch (error) {
    return next(error);
  }
}

async function showPago(
  req,
  res,
  next
) {
  try {
    const pago =
      await getPagoById(
        req.params.id
      );

    return res
      .status(200)
      .json({
        success: true,
        data: pago
      });
  } catch (error) {
    return next(error);
  }
}

async function listPagosContrato(
  req,
  res,
  next
) {
  try {
    const pagos =
      await getPagosByContratoId(
        req.params.idContrato
      );

    return res
      .status(200)
      .json({
        success: true,
        count: pagos.length,
        data: pagos
      });
  } catch (error) {
    return next(error);
  }
}

async function createPago(
  req,
  res,
  next
) {
  try {
    const pago =
      await crearPago(
        req.body
      );

    return res
      .status(201)
      .json({
        success: true,
        message:
          "Pago registrado correctamente.",
        data: pago
      });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listPagos,
  showPago,
  listPagosContrato,
  createPago
};