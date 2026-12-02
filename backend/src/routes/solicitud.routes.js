"use strict";

const express =
  require("express");

const {
  listSolicitudes,
  showSolicitud,
  createSolicitud
} = require(
  "../controllers/solicitud.controller"
);

const router =
  express.Router();

router.get(
  "/",
  listSolicitudes
);

router.get(
  "/:id",
  showSolicitud
);

router.post(
  "/",
  createSolicitud
);

module.exports =
  router;