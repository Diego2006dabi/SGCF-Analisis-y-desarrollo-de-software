"use strict";

const express =
  require("express");

const {
  listAplicaciones,
  showAplicacion,
  listAplicacionesPago,
  listAplicacionesCuota,
  createAplicacion
} = require(
  "../controllers/aplicacionPago.controller"
);

const router =
  express.Router();

router.get(
  "/",
  listAplicaciones
);

router.get(
  "/pago/:idPago",
  listAplicacionesPago
);

router.get(
  "/cuota/:idCuota",
  listAplicacionesCuota
);

router.get(
  "/:id",
  showAplicacion
);

router.post(
  "/",
  createAplicacion
);

module.exports =
  router;