"use strict";

const express =
  require("express");

const {
  loginUsuario,
  logoutUsuario,
  perfilUsuario,
  cambiarPasswordUsuario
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

router.patch(
  "/password",
  requireAuth,
  cambiarPasswordUsuario
);

module.exports =
  router;