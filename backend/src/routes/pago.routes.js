"use strict";

const express =
  require("express");

const {
  listPagos,
  showPago,
  listPagosContrato,
  createPago
} = require(
  "../controllers/pago.controller"
);

const router =
  express.Router();

router.get(
  "/",
  listPagos
);

router.get(
  "/contrato/:idContrato",
  listPagosContrato
);

router.get(
  "/:id",
  showPago
);

router.post(
  "/",
  createPago
);

module.exports =
  router;