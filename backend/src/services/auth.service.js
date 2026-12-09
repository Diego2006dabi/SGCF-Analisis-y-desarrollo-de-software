"use strict";

const bcrypt = require("bcryptjs");
const authModel = require("../models/auth.model");
const { AppError } = require("../utils/http");

function sessionUser(user) {
  const fullName = `${user.nombres} ${user.apellidos}`.trim();
  const initials = `${user.nombres?.[0] || ""}${user.apellidos?.[0] || ""}`.toUpperCase();

  return {
    id_usuario: user.id_usuario,
    id_cliente: user.id_cliente,
    nombres: user.nombres,
    apellidos: user.apellidos,
    nombreCompleto: fullName,
    iniciales: initials,
    correo: user.correo,
    roles: user.roles
  };
}

async function login(email, password) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const cleanPassword = String(password || "");

  if (!normalizedEmail || !cleanPassword) {
    throw new AppError("Correo y contraseña son obligatorios.", 400, "VALIDATION_ERROR");
  }

  const user = await authModel.findByEmail(normalizedEmail);

  if (!user) {
    throw new AppError("Credenciales incorrectas.", 401, "INVALID_CREDENTIALS");
  }

  if (Number(user.estado) !== 1) {
    throw new AppError("El usuario se encuentra inactivo.", 403, "USER_INACTIVE");
  }

  if (user.bloqueado_hasta && new Date(user.bloqueado_hasta) > new Date()) {
    throw new AppError("El usuario se encuentra temporalmente bloqueado.", 423, "USER_LOCKED");
  }

  const valid = await bcrypt.compare(cleanPassword, user.password_hash);

  if (!valid) {
    const maxAttempts = Number(process.env.AUTH_MAX_FAILED_ATTEMPTS || 5);
    const lockMinutes = Number(process.env.AUTH_LOCK_MINUTES || 15);
    await authModel.recordFailedAttempt(user.id_usuario, maxAttempts, lockMinutes);
    throw new AppError("Credenciales incorrectas.", 401, "INVALID_CREDENTIALS");
  }

  await authModel.recordSuccessfulLogin(user.id_usuario);
  return sessionUser(user);
}

module.exports = { login };
