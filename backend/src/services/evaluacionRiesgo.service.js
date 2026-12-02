"use strict";

const evaluacionRiesgoModel =
  require(
    "../models/evaluacionRiesgo.model"
  );

async function getEvaluaciones() {
  return evaluacionRiesgoModel.findAll();
}

async function getEvaluacionById(id) {
  const evaluacion =
    await evaluacionRiesgoModel.findById(
      id
    );

  if (!evaluacion) {
    const error =
      new Error(
        "Evaluación de riesgo no encontrada."
      );

    error.status = 404;

    throw error;
  }

  return evaluacion;
}

async function getEvaluacionesBySolicitudId(
  solicitudId
) {
  const existeSolicitud =
    await evaluacionRiesgoModel
      .solicitudExists(
        solicitudId
      );

  if (!existeSolicitud) {
    const error =
      new Error(
        "La solicitud de crédito no existe."
      );

    error.status = 404;

    throw error;
  }

  return evaluacionRiesgoModel
    .findBySolicitudId(
      solicitudId
    );
}

async function crearEvaluacion(data) {
  const {
    id_solicitud_credito,
    id_usuario_analista,
    ingresos_verificados,
    egresos_verificados,
    capacidad_pago,
    nivel_endeudamiento,
    puntaje_riesgo,
    nivel_riesgo,
    resultado_evaluacion,
    observaciones
  } = data;

  if (
    !id_solicitud_credito ||
    !id_usuario_analista ||
    ingresos_verificados === undefined ||
    egresos_verificados === undefined ||
    capacidad_pago === undefined ||
    nivel_endeudamiento === undefined ||
    puntaje_riesgo === undefined ||
    !nivel_riesgo ||
    !resultado_evaluacion
  ) {
    const error =
      new Error(
        "Faltan datos obligatorios para registrar la evaluación."
      );

    error.status = 400;

    throw error;
  }

  const existeSolicitud =
    await evaluacionRiesgoModel
      .solicitudExists(
        id_solicitud_credito
      );

  if (!existeSolicitud) {
    const error =
      new Error(
        "La solicitud de crédito no existe."
      );

    error.status = 404;

    throw error;
  }

  const existeUsuario =
    await evaluacionRiesgoModel
      .usuarioExists(
        id_usuario_analista
      );

  if (!existeUsuario) {
    const error =
      new Error(
        "El usuario analista no existe."
      );

    error.status = 404;

    throw error;
  }

  const id =
    await evaluacionRiesgoModel.create({
      id_solicitud_credito:
        Number(
          id_solicitud_credito
        ),

      id_usuario_analista:
        Number(
          id_usuario_analista
        ),

      ingresos_verificados:
        Number(
          ingresos_verificados
        ),

      egresos_verificados:
        Number(
          egresos_verificados
        ),

      capacidad_pago:
        Number(
          capacidad_pago
        ),

      nivel_endeudamiento:
        Number(
          nivel_endeudamiento
        ),

      puntaje_riesgo:
        Number(
          puntaje_riesgo
        ),

      nivel_riesgo:
        String(
          nivel_riesgo
        ).trim(),

      resultado_evaluacion:
        String(
          resultado_evaluacion
        ).trim(),

      observaciones:
        observaciones
          ? String(
              observaciones
            ).trim()
          : null
    });

  return getEvaluacionById(id);
}

module.exports = {
  getEvaluaciones,
  getEvaluacionById,
  getEvaluacionesBySolicitudId,
  crearEvaluacion
};