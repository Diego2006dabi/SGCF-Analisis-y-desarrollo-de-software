"use strict";

const express =
  require("express");

const {
  listProductosCredito
} = require(
  "../controllers/productoCredito.controller"
);

const router =
  express.Router();

router.get(
  "/",
  listProductosCredito
);

module.exports =
  router;