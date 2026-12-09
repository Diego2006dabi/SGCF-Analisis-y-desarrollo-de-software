"use strict";

const model = require("../models/admin.model");
const service = require("../services/admin.service");
const { ok } = require("../utils/http");
const { audit } = require("../utils/audit");

async function dashboard(_req, res) {
  return ok(res, await model.getDashboard());
}

async function clients(_req, res) {
  return ok(res, await model.listClients());
}

async function clientDetail(req, res) {
  return ok(res, await service.clientDetail(req.params.id));
}

async function users(_req, res) {
  return ok(res, await model.listUsers());
}

async function userStatus(req, res) {
  const data = await service.changeUserStatus(
    req.session.user.id_usuario,
    req.params.id,
    req.body.estado
  );

  await audit({
    userId: req.session.user.id_usuario,
    action: data.estado === 1 ? "ACTIVAR_USUARIO" : "DESACTIVAR_USUARIO",
    entity: "usuario",
    entityId: data.id_usuario,
    detail: { estado: data.estado },
    ip: req.ip
  });

  return ok(res, data, "Estado del usuario actualizado.");
}

async function operations(_req, res) {
  return ok(res, await model.listOperations());
}

async function portfolio(_req, res) {
  return ok(res, await model.listPortfolio());
}

async function securityAlerts(_req, res) {
  return ok(res, await model.listSecurityAlerts());
}

async function resolveSecurityAlert(req, res) {
  const data = await service.resolveAlert(req.params.id, req.body.accion);

  await audit({
    userId: req.session.user.id_usuario,
    action: data.code === "APPROVED" ? "APROBAR_OPERACION_RIESGO" : "RECHAZAR_OPERACION_RIESGO",
    entity: "movimiento_cuenta",
    entityId: Number(req.params.id),
    detail: data,
    ip: req.ip
  });

  return ok(res, data, "Operación de seguridad procesada.");
}

async function auditLog(_req, res) {
  return ok(res, await model.listAudit());
}

module.exports = {
  dashboard,
  clients,
  clientDetail,
  users,
  userStatus,
  operations,
  portfolio,
  securityAlerts,
  resolveSecurityAlert,
  auditLog
};
