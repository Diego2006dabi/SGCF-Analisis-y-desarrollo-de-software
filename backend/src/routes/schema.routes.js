"use strict";

const express =
  require("express");

const {
  listTables,
  schemaSummary,
  schemaStructure
} = require(
  "../controllers/schema.controller"
);

const router =
  express.Router();

router.get(
  "/tables",
  listTables
);

router.get(
  "/summary",
  schemaSummary
);

router.get(
  "/structure",
  schemaStructure
);

module.exports =
  router;