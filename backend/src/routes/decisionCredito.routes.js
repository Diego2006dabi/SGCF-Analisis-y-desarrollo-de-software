"use strict";

const express =
  require("express");

const {
  listDecisiones,
  showDecision,
  showDecisionSolicitud,
  createDecision
} = require(
  "../controllers/decisionCredito.controller"
);

const router =
  express.Router();

router.get(
  "/",
  listDecisiones
);

router.get(
  "/solicitud/:idSolicitud",
  showDecisionSolicitud
);

router.get(
  "/:id",
  showDecision
);

router.post(
  "/",
  createDecision
);

module.exports = router;