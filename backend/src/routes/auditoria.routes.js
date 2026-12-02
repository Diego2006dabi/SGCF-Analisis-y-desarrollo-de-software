"use strict";

const express =
  require("express");

const {
  listAuditorias,
  showAuditoria,
  listAuditoriasUsuario,
  listAuditoriasEntidad
} = require(
  "../controllers/auditoria.controller"
);

const router =
  express.Router();

router.get(
  "/",
  listAuditorias
);

router.get(
  "/usuario/:idUsuario",
  listAuditoriasUsuario
);

router.get(
  "/entidad/:entidad",
  listAuditoriasEntidad
);

router.get(
  "/:id",
  showAuditoria
);

module.exports =
  router;