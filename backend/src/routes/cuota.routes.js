"use strict";

const express =
  require("express");

const {
  listCuotas,
  showCuota,
  listCuotasContrato,
  createCuota
} = require(
  "../controllers/cuota.controller"
);

const router =
  express.Router();

router.get(
  "/",
  listCuotas
);

router.get(
  "/contrato/:idContrato",
  listCuotasContrato
);

router.get(
  "/:id",
  showCuota
);

router.post(
  "/",
  createCuota
);

module.exports =
  router;