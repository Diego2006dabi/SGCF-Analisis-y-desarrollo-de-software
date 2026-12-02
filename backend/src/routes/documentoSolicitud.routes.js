"use strict";

const express =
  require("express");

const {
  listDocumentos,
  showDocumento,
  listDocumentosSolicitud
} = require(
  "../controllers/documentoSolicitud.controller"
);

const router =
  express.Router();

router.get(
  "/",
  listDocumentos
);

router.get(
  "/solicitud/:idSolicitud",
  listDocumentosSolicitud
);

router.get(
  "/:id",
  showDocumento
);

module.exports =
  router;