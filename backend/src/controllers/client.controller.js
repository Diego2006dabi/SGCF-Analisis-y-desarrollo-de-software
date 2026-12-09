"use strict";

const model = require("../models/client.model");
const service = require("../services/client.service");
const { ok, AppError } = require("../utils/http");
const { audit } = require("../utils/audit");

async function dashboard(req, res) {
  return ok(res, await service.dashboard(req.session.user));
}

async function requests(req, res) {
  return ok(res, await model.getRequests(req.session.user.id_cliente));
}

async function requestDetail(req, res) {
  const data = await model.getRequestById(req.session.user.id_cliente, req.params.id);
  if (!data) throw new AppError("Solicitud no encontrada.", 404);
  return ok(res, data);
}

async function createRequest(req, res) {
  const data = await service.createRequest(req.session.user, req.body);
  await audit({
    userId: req.session.user.id_usuario,
    action: "CREAR_SOLICITUD",
    entity: "solicitud_credito",
    entityId: data.id_solicitud_credito,
    detail: { numero_solicitud: data.numero_solicitud },
    ip: req.ip
  });
  return ok(res, data, "Solicitud registrada correctamente.", 201);
}

async function products(req, res) {
  const [account, contracts, catalog] = await Promise.all([
    model.getAccount(req.session.user.id_cliente),
    model.getContracts(req.session.user.id_cliente),
    model.getCreditProducts()
  ]);
  return ok(res, { account, contracts, catalog });
}

async function documents(req, res) {
  return ok(res, await model.getDocuments(req.session.user.id_cliente));
}

async function profile(req, res) {
  const [client, license] = await Promise.all([
    model.getClient(req.session.user.id_cliente),
    model.getLicense(req.session.user.id_usuario)
  ]);
  return ok(res, { client, license, user: req.session.user });
}

async function movements(req, res) {
  return ok(res, await model.getMovements(req.session.user.id_cliente, 50));
}

async function transfer(req, res) {
  const data = await service.transfer(req.session.user, req.body);
  await audit({
    userId: req.session.user.id_usuario,
    action: data.code === "PENDING_REVIEW" ? "TRANSFERENCIA_PENDIENTE" : "TRANSFERENCIA",
    entity: "movimiento_cuenta",
    detail: data,
    ip: req.ip
  });
  return ok(
    res,
    data,
    data.code === "PENDING_REVIEW"
      ? "La operación quedó pendiente de validación por seguridad."
      : "Transferencia completada correctamente."
  );
}

async function payNextQuota(req, res) {
  const data = await service.payNextQuota(req.session.user, req.params.contractId);
  await audit({
    userId: req.session.user.id_usuario,
    action: "PAGO_CUOTA",
    entity: "contrato",
    entityId: Number(req.params.contractId),
    detail: data,
    ip: req.ip
  });
  return ok(res, data, "Cuota pagada correctamente.");
}

module.exports = {
  dashboard,
  requests,
  requestDetail,
  createRequest,
  products,
  documents,
  profile,
  movements,
  transfer,
  payNextQuota
};
