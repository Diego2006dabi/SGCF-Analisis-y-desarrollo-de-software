"use strict";

const {
  getEvaluaciones,
  getEvaluacionById,
  getEvaluacionesBySolicitudId,
  crearEvaluacion
} = require(
  "../services/evaluacionRiesgo.service"
);

async function listEvaluaciones(
  req,
  res,
  next
) {
  try {
    const evaluaciones =
      await getEvaluaciones();

    return res
      .status(200)
      .json({
        success: true,
        count: evaluaciones.length,
        data: evaluaciones
      });
  } catch (error) {
    return next(error);
  }
}

async function showEvaluacion(
  req,
  res,
  next
) {
  try {
    const evaluacion =
      await getEvaluacionById(
        req.params.id
      );

    return res
      .status(200)
      .json({
        success: true,
        data: evaluacion
      });
  } catch (error) {
    return next(error);
  }
}

async function listEvaluacionesSolicitud(
  req,
  res,
  next
) {
  try {
    const evaluaciones =
      await getEvaluacionesBySolicitudId(
        req.params.idSolicitud
      );

    return res
      .status(200)
      .json({
        success: true,
        count: evaluaciones.length,
        data: evaluaciones
      });
  } catch (error) {
    return next(error);
  }
}

async function createEvaluacion(
  req,
  res,
  next
) {
  try {
    const evaluacion =
      await crearEvaluacion(
        req.body
      );

    return res
      .status(201)
      .json({
        success: true,
        message:
          "Evaluación de riesgo registrada correctamente.",
        data: evaluacion
      });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listEvaluaciones,
  showEvaluacion,
  listEvaluacionesSolicitud,
  createEvaluacion
};