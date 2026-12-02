"use strict";

const express =
  require("express");

const {
  loginUsuario,
  logoutUsuario,
  perfilUsuario
} = require(
  "../controllers/auth.controller"
);

const {
  requireAuth
} = require(
  "../middleware/auth.middleware"
);

const router =
  express.Router();

router.post(
  "/login",
  loginUsuario
);

router.post(
  "/logout",
  requireAuth,
  logoutUsuario
);

router.get(
  "/me",
  requireAuth,
  perfilUsuario
);

module.exports =
  router;