"use strict";

const {
  getDecisiones,
  getDecisionById,
  getDecisionBySolicitudId,
  crearDecision
} = require(
  "../services/decisionCredito.service"
);

async function listDecisiones(
  req,
  res,
  next
) {
  try {
    const decisiones =
      await getDecisiones();

    return res
      .status(200)
      .json({
        success: true,
        count: decisiones.length,
        data: decisiones
      });
  } catch (error) {
    return next(error);
  }
}

async function showDecision(
  req,
  res,
  next
) {
  try {
    const decision =
      await getDecisionById(
        req.params.id
      );

    return res
      .status(200)
      .json({
        success: true,
        data: decision
      });
  } catch (error) {
    return next(error);
  }
}

async function showDecisionSolicitud(
  req,
  res,
  next
) {
  try {
    const decision =
      await getDecisionBySolicitudId(
        req.params.idSolicitud
      );

    return res
      .status(200)
      .json({
        success: true,
        data: decision
      });
  } catch (error) {
    return next(error);
  }
}

async function createDecision(
  req,
  res,
  next
) {
  try {
    const decision =
      await crearDecision(
        req.body
      );

    return res
      .status(201)
      .json({
        success: true,
        message:
          "Decisión de crédito registrada correctamente.",
        data: decision
      });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listDecisiones,
  showDecision,
  showDecisionSolicitud,
  createDecision
};