"use strict";

const { AppError } = require("../utils/http");

function requireAuth(req, _res, next) {
  if (!req.session?.user) {
    return next(new AppError("Debes iniciar sesión.", 401, "UNAUTHENTICATED"));
  }

  return next();
}

function requireRole(...allowedRoles) {
  return function roleGuard(req, _res, next) {
    const roles = req.session?.user?.roles || [];
    const allowed = roles.some((role) => allowedRoles.includes(role));

    if (!allowed) {
      return next(new AppError("No tienes permisos para realizar esta acción.", 403, "FORBIDDEN"));
    }

    return next();
  };
}

function requireInternal(req, res, next) {
  return requireRole(
    "ADMINISTRADOR",
    "ANALISTA",
    "ASESOR",
    "FORMALIZACION",
    "SEGURIDAD",
    "AUDITORIA"
  )(req, res, next);
}

module.exports = {
  requireAuth,
  requireRole,
  requireInternal
};
