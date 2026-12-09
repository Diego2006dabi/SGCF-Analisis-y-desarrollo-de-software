"use strict";

const authService = require("../services/auth.service");
const { ok } = require("../utils/http");
const { audit } = require("../utils/audit");

async function login(req, res) {
  const user = await authService.login(req.body.correo, req.body.password);
  req.session.user = user;

  await audit({
    userId: user.id_usuario,
    action: "LOGIN",
    entity: "usuario",
    entityId: user.id_usuario,
    ip: req.ip
  });

  return ok(res, user, "Inicio de sesión correcto.");
}

async function logout(req, res) {
  const userId = req.session?.user?.id_usuario || null;

  if (userId) {
    await audit({
      userId,
      action: "LOGOUT",
      entity: "usuario",
      entityId: userId,
      ip: req.ip
    });
  }

  return req.session.destroy(() => {
    res.clearCookie("sgcf.sid");
    return ok(res, null, "Sesión cerrada correctamente.");
  });
}

async function me(req, res) {
  return ok(res, req.session.user);
}

module.exports = { login, logout, me };
