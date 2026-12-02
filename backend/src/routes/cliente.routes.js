"use strict";

const express = require("express");

const {
  listClientes,
  showCliente
} = require("../controllers/cliente.controller");

const router = express.Router();

router.get(
  "/",
  listClientes
);

router.get(
  "/:id",
  showCliente
);

module.exports = router;