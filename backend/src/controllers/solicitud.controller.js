"use strict";

const {
  getSolicitudes,
  getSolicitudById,
  getSolicitudesByClienteId,
  crearSolicitud
} = require(
  "../services/solicitud.service"
);

async function listSolicitudes(
  req,
  res,
  next
) {
  try {
    const clienteId =
      req.query.clienteId;

    const solicitudes =
      clienteId
        ? await getSolicitudesByClienteId(
            clienteId
          )
        : await getSolicitudes();

    return res
      .status(200)
      .json({
        success: true,
        count: solicitudes.length,
        data: solicitudes
      });
  } catch (error) {
    return next(error);
  }
}

async function showSolicitud(
  req,
  res,
  next
) {
  try {
    const solicitud =
      await getSolicitudById(
        req.params.id
      );

    return res
      .status(200)
      .json({
        success: true,
        data: solicitud
      });
  } catch (error) {
    return next(error);
  }
}

async function createSolicitud(
  req,
  res,
  next
) {
  try {
    const solicitud =
      await crearSolicitud(
        req.body
      );

    return res
      .status(201)
      .json({
        success: true,
        message:
          "Solicitud de crédito creada correctamente.",
        data: solicitud
      });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listSolicitudes,
  showSolicitud,
  createSolicitud
};