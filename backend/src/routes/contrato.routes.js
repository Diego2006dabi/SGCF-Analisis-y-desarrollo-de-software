"use strict";

const express =
  require("express");

const {
  listContratos,
  showContrato,
  showContratoSolicitud,
  createContrato
} = require(
  "../controllers/contrato.controller"
);

const router =
  express.Router();

router.get(
  "/",
  listContratos
);

router.get(
  "/solicitud/:idSolicitud",
  showContratoSolicitud
);

router.get(
  "/:id",
  showContrato
);

router.post(
  "/",
  createContrato
);

module.exports =
  router;