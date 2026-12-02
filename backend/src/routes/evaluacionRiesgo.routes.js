"use strict";

const express =
  require("express");

const {
  listEvaluaciones,
  showEvaluacion,
  listEvaluacionesSolicitud,
  createEvaluacion
} = require(
  "../controllers/evaluacionRiesgo.controller"
);

const router =
  express.Router();

router.get(
  "/",
  listEvaluaciones
);

router.get(
  "/solicitud/:idSolicitud",
  listEvaluacionesSolicitud
);

router.get(
  "/:id",
  showEvaluacion
);

router.post(
  "/",
  createEvaluacion
);

module.exports =
  router;