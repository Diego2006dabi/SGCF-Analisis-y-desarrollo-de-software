"use strict";

const model = require("../models/admin.model");
const { AppError } = require("../utils/http");

async function clientDetail(clientId) {
  const data = await model.getClientDetail(Number(clientId));
  if (!data) throw new AppError("Cliente no encontrado.", 404);
  return data;
}

async function changeUserStatus(currentUserId, targetUserId, status) {
  const target = Number(targetUserId);
  const normalizedStatus = Number(status);

  if (![0, 1].includes(normalizedStatus)) {
    throw new AppError("Estado de usuario no válido.", 400);
  }

  if (Number(currentUserId) === target && normalizedStatus === 0) {
    throw new AppError("No puedes desactivar tu propio usuario durante la sesión.", 400);
  }

  const updated = await model.setUserStatus(target, normalizedStatus);
  if (!updated) throw new AppError("Usuario no encontrado.", 404);

  return { id_usuario: target, estado: normalizedStatus };
}

async function resolveAlert(movementId, action) {
  const normalized = String(action || "").trim().toUpperCase();
  if (!["APROBAR", "RECHAZAR"].includes(normalized)) {
    throw new AppError("Acción de seguridad no válida.", 400);
  }

  const result = await model.resolveSecurityAlert(Number(movementId), normalized);
  const errors = {
    NOT_FOUND: "La alerta ya no está pendiente o no existe.",
    ACCOUNT_NOT_FOUND: "No fue posible localizar las cuentas involucradas.",
    INSUFFICIENT_BALANCE: "La cuenta origen ya no tiene saldo suficiente."
  };

  if (errors[result.code]) throw new AppError(errors[result.code], 409);
  return result;
}

module.exports = {
  clientDetail,
  changeUserStatus,
  resolveAlert
};
