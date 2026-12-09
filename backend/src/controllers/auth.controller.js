"use strict";

const {
  login,
  getUsuarioSesion,
  cambiarPassword
} = require(
  "../services/auth.service"
);

async function loginUsuario(
  req,
  res,
  next
) {
  try {
    const {
      correo,
      password
    } = req.body;

    const usuario =
      await login(
        correo,
        password
      );

    req.session.usuario = {
      id_usuario:
        usuario.id_usuario,

      correo:
        usuario.correo,

      nombres:
        usuario.nombres,

      apellidos:
        usuario.apellidos,

      roles:
        usuario.roles.map(
          (rol) =>
            rol.nombre
        )
    };

    return res
      .status(200)
      .json({
        success: true,
        message:
          "Inicio de sesión correcto.",
        data: usuario
      });
  } catch (error) {
    return next(error);
  }
}

async function logoutUsuario(
  req,
  res,
  next
) {
  try {
    if (
      !req.session
    ) {
      return res
        .status(200)
        .json({
          success: true,
          message:
            "Sesión finalizada."
        });
    }

    req.session.destroy(
      (error) => {
        if (error) {
          return next(error);
        }

        res.clearCookie(
          "sgcf.sid"
        );

        return res
          .status(200)
          .json({
            success: true,
            message:
              "Sesión finalizada correctamente."
          });
      }
    );
  } catch (error) {
    return next(error);
  }
}

async function perfilUsuario(
  req,
  res,
  next
) {
  try {
    const usuario =
      await getUsuarioSesion(
        req.session.usuario
          .id_usuario
      );

    return res
      .status(200)
      .json({
        success: true,
        data: usuario
      });
  } catch (error) {
    return next(error);
  }
}

async function cambiarPasswordUsuario(
  req,
  res,
  next
) {
  try {
    const { passwordActual, passwordNueva } = req.body;

    await cambiarPassword(
      req.session.usuario.id_usuario,
      passwordActual,
      passwordNueva
    );

    return res.status(200).json({
      success: true,
      message: "Contraseña actualizada correctamente."
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  loginUsuario,
  logoutUsuario,
  perfilUsuario,
  cambiarPasswordUsuario
};