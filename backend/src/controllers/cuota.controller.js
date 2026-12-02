"use strict";

const {
  getCuotas,
  getCuotaById,
  getCuotasByContratoId,
  crearCuota
} = require(
  "../services/cuota.service"
);

async function listCuotas(
  req,
  res,
  next
) {
  try {
    const cuotas =
      await getCuotas();

    return res
      .status(200)
      .json({
        success: true,
        count: cuotas.length,
        data: cuotas
      });
  } catch (error) {
    return next(error);
  }
}

async function showCuota(
  req,
  res,
  next
) {
  try {
    const cuota =
      await getCuotaById(
        req.params.id
      );

    return res
      .status(200)
      .json({
        success: true,
        data: cuota
      });
  } catch (error) {
    return next(error);
  }
}

async function listCuotasContrato(
  req,
  res,
  next
) {
  try {
    const cuotas =
      await getCuotasByContratoId(
        req.params.idContrato
      );

    return res
      .status(200)
      .json({
        success: true,
        count: cuotas.length,
        data: cuotas
      });
  } catch (error) {
    return next(error);
  }
}

async function createCuota(
  req,
  res,
  next
) {
  try {
    const cuota =
      await crearCuota(
        req.body
      );

    return res
      .status(201)
      .json({
        success: true,
        message:
          "Cuota registrada correctamente.",
        data: cuota
      });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listCuotas,
  showCuota,
  listCuotasContrato,
  createCuota
};