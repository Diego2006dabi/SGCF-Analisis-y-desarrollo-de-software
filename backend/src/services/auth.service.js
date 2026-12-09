"use strict";

const bcrypt =
  require("bcrypt");

const authModel =
  require("../models/auth.model");

function getMaxIntentos() {
  const valor =
    Number(
      process.env.AUTH_MAX_FAILED_ATTEMPTS
    );

  return Number.isInteger(valor) &&
    valor > 0
    ? valor
    : 5;
}

function getMinutosBloqueo() {
  const valor =
    Number(
      process.env.AUTH_LOCK_MINUTES
    );

  return Number.isInteger(valor) &&
    valor > 0
    ? valor
    : 15;
}

function usuarioEstaBloqueado(
  usuario
) {
  if (
    !usuario.bloqueado_hasta
  ) {
    return false;
  }

  const bloqueo =
    new Date(
      usuario.bloqueado_hasta
    );

  return bloqueo >
    new Date();
}

async function login(
  correo,
  password
) {
  if (
    !correo ||
    !password
  ) {
    const error =
      new Error(
        "Correo y contraseña son obligatorios."
      );

    error.status = 400;

    throw error;
  }

  const correoNormalizado =
    String(correo)
      .trim()
      .toLowerCase();

  const usuario =
    await authModel
      .findUsuarioByCorreo(
        correoNormalizado
      );

  if (!usuario) {
    const error =
      new Error(
        "Credenciales incorrectas."
      );

    error.status = 401;

    throw error;
  }

  if (
    Number(usuario.estado) !== 1
  ) {
    const error =
      new Error(
        "El usuario se encuentra inactivo."
      );

    error.status = 403;

    throw error;
  }

  if (
    usuarioEstaBloqueado(
      usuario
    )
  ) {
    const error =
      new Error(
        "El usuario se encuentra temporalmente bloqueado."
      );

    error.status = 423;

    error.bloqueado_hasta =
      usuario.bloqueado_hasta;

    throw error;
  }

  const passwordValido =
    await bcrypt.compare(
      String(password),
      usuario.password_hash
    );

  if (!passwordValido) {
    const nuevosIntentos =
      Number(
        usuario.intentos_fallidos
      ) + 1;

    const maxIntentos =
      getMaxIntentos();

    if (
      nuevosIntentos >=
      maxIntentos
    ) {
      await authModel
        .bloquearUsuario(
          usuario.id_usuario,
          getMinutosBloqueo()
        );

      const error =
        new Error(
          "El usuario fue bloqueado temporalmente por varios intentos fallidos."
        );

      error.status = 423;

      throw error;
    }

    await authModel
      .incrementarIntentosFallidos(
        usuario.id_usuario
      );

    const error =
      new Error(
        "Credenciales incorrectas."
      );

    error.status = 401;

    throw error;
  }

  await authModel
    .limpiarIntentosFallidos(
      usuario.id_usuario
    );

  const roles =
    await authModel
      .findRolesByUsuarioId(
        usuario.id_usuario
      );

  return {
    id_usuario:
      usuario.id_usuario,

    numero_documento:
      usuario.numero_documento,

    tipo_documento:
      usuario.tipo_documento,

    nombres:
      usuario.nombres,

    apellidos:
      usuario.apellidos,

    correo:
      usuario.correo,

    roles
  };
}

async function getUsuarioSesion(
  idUsuario
) {
  const usuario =
    await authModel
      .findUsuarioById(
        idUsuario
      );

  if (!usuario) {
    const error =
      new Error(
        "Usuario no encontrado."
      );

    error.status = 404;

    throw error;
  }

  if (
    Number(usuario.estado) !== 1
  ) {
    const error =
      new Error(
        "El usuario se encuentra inactivo."
      );

    error.status = 403;

    throw error;
  }

  const roles =
    await authModel
      .findRolesByUsuarioId(
        idUsuario
      );

  return {
    id_usuario:
      usuario.id_usuario,

    numero_documento:
      usuario.numero_documento,

    tipo_documento:
      usuario.tipo_documento,

    nombres:
      usuario.nombres,

    apellidos:
      usuario.apellidos,

    correo:
      usuario.correo,

    ultimo_acceso:
      usuario.ultimo_acceso,

    roles
  };
}

async function cambiarPassword(
  idUsuario,
  passwordActual,
  passwordNueva
) {
  if (!passwordActual || !passwordNueva) {
    const error = new Error(
      "La contraseña actual y la nueva son obligatorias."
    );
    error.status = 400;
    throw error;
  }

  if (String(passwordNueva).length < 10) {
    const error = new Error(
      "La nueva contraseña debe tener al menos 10 caracteres."
    );
    error.status = 400;
    throw error;
  }

  if (String(passwordActual) === String(passwordNueva)) {
    const error = new Error(
      "La nueva contraseña debe ser diferente a la actual."
    );
    error.status = 400;
    throw error;
  }

  const usuario = await authModel.findUsuarioById(idUsuario);

  if (!usuario) {
    const error = new Error("Usuario no encontrado.");
    error.status = 404;
    throw error;
  }

  const coincide = await bcrypt.compare(
    String(passwordActual),
    usuario.password_hash
  );

  if (!coincide) {
    const error = new Error("La contraseña actual no es correcta.");
    error.status = 401;
    throw error;
  }

  const passwordHash = await bcrypt.hash(String(passwordNueva), 12);
  await authModel.actualizarPassword(idUsuario, passwordHash);

  return { updated: true };
}

module.exports = {
  login,
  getUsuarioSesion,
  cambiarPassword
};