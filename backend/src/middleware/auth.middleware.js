"use strict";

function requireAuth(
  req,
  res,
  next
) {
  if (
    !req.session ||
    !req.session.usuario
  ) {
    return res
      .status(401)
      .json({
        success: false,
        message:
          "Debes iniciar sesión."
      });
  }

  return next();
}

function requireRole(
  ...rolesPermitidos
) {
  return (
    req,
    res,
    next
  ) => {
    if (
      !req.session ||
      !req.session.usuario
    ) {
      return res
        .status(401)
        .json({
          success: false,
          message:
            "Debes iniciar sesión."
        });
    }

    const rolesUsuario =
      Array.isArray(
        req.session.usuario.roles
      )
        ? req.session.usuario.roles
        : [];

    const autorizado =
      rolesPermitidos.some(
        (rol) =>
          rolesUsuario.includes(
            rol
          )
      );

    if (!autorizado) {
      return res
        .status(403)
        .json({
          success: false,
          message:
            "No tienes permisos para acceder a este recurso."
        });
    }

    return next();
  };
}

module.exports = {
  requireAuth,
  requireRole
};