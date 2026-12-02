"use strict";

const {
  getAplicaciones,
  getAplicacionById,
  getAplicacionesByPagoId,
  getAplicacionesByCuotaId,
  crearAplicacion
} = require(
  "../services/aplicacionPago.service"
);

async function listAplicaciones(
  req,
  res,
  next
) {
  try {
    const aplicaciones =
      await getAplicaciones();

    return res
      .status(200)
      .json({
        success: true,
        count:
          aplicaciones.length,
        data:
          aplicaciones
      });
  } catch (error) {
    return next(error);
  }
}

async function showAplicacion(
  req,
  res,
  next
) {
  try {
    const aplicacion =
      await getAplicacionById(
        req.params.id
      );

    return res
      .status(200)
      .json({
        success: true,
        data: aplicacion
      });
  } catch (error) {
    return next(error);
  }
}

async function listAplicacionesPago(
  req,
  res,
  next
) {
  try {
    const aplicaciones =
      await getAplicacionesByPagoId(
        req.params.idPago
      );

    return res
      .status(200)
      .json({
        success: true,
        count:
          aplicaciones.length,
        data:
          aplicaciones
      });
  } catch (error) {
    return next(error);
  }
}

async function listAplicacionesCuota(
  req,
  res,
  next
) {
  try {
    const aplicaciones =
      await getAplicacionesByCuotaId(
        req.params.idCuota
      );

    return res
      .status(200)
      .json({
        success: true,
        count:
          aplicaciones.length,
        data:
          aplicaciones
      });
  } catch (error) {
    return next(error);
  }
}

async function createAplicacion(
  req,
  res,
  next
) {
  try {
    const aplicacion =
      await crearAplicacion(
        req.body
      );

    return res
      .status(201)
      .json({
        success: true,
        message:
          "Pago aplicado correctamente a la cuota.",
        data:
          aplicacion
      });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listAplicaciones,
  showAplicacion,
  listAplicacionesPago,
  listAplicacionesCuota,
  createAplicacion
};