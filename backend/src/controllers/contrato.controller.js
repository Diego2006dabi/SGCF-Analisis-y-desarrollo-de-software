"use strict";

const {
  getContratos,
  getContratoById,
  getContratoBySolicitudId,
  crearContrato
} = require(
  "../services/contrato.service"
);

async function listContratos(
  req,
  res,
  next
) {
  try {
    const contratos =
      await getContratos();

    return res
      .status(200)
      .json({
        success: true,
        count: contratos.length,
        data: contratos
      });
  } catch (error) {
    return next(error);
  }
}

async function showContrato(
  req,
  res,
  next
) {
  try {
    const contrato =
      await getContratoById(
        req.params.id
      );

    return res
      .status(200)
      .json({
        success: true,
        data: contrato
      });
  } catch (error) {
    return next(error);
  }
}

async function showContratoSolicitud(
  req,
  res,
  next
) {
  try {
    const contrato =
      await getContratoBySolicitudId(
        req.params.idSolicitud
      );

    return res
      .status(200)
      .json({
        success: true,
        data: contrato
      });
  } catch (error) {
    return next(error);
  }
}

async function createContrato(
  req,
  res,
  next
) {
  try {
    const contrato =
      await crearContrato(
        req.body
      );

    return res
      .status(201)
      .json({
        success: true,
        message:
          "Contrato generado correctamente.",
        data: contrato
      });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listContratos,
  showContrato,
  showContratoSolicitud,
  createContrato
};