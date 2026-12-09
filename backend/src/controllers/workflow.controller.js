"use strict";

const model = require("../models/workflow.model");
const service = require("../services/workflow.service");
const { ok } = require("../utils/http");
const { audit } = require("../utils/audit");

async function requests(_req, res) {
  return ok(res, await model.listRequests());
}

async function requestDetail(req, res) {
  return ok(res, await service.requestDetail(req.params.id));
}

async function checklist(req, res) {
  return ok(res, await service.checklist(req.params.id));
}

async function internalUsers(_req, res) {
  return ok(res, await model.internalUsers());
}

async function reassign(req, res) {
  const data = await service.reassign(req.params.id, req.body.id_usuario);
  await audit({
    userId: req.session.user.id_usuario,
    action: "REASIGNAR_SOLICITUD",
    entity: "solicitud_credito",
    entityId: Number(req.params.id),
    detail: data,
    ip: req.ip
  });
  return ok(res, data, "Responsable actualizado.");
}

async function requestInformation(req, res) {
  const data = await service.requestInformation(req.params.id, req.body.mensaje);
  await audit({
    userId: req.session.user.id_usuario,
    action: "SOLICITAR_INFORMACION",
    entity: "solicitud_credito",
    entityId: Number(req.params.id),
    detail: { mensaje: req.body.mensaje },
    ip: req.ip
  });
  return ok(res, data, "La solicitud quedó pendiente de documentación.");
}

async function evaluate(req, res) {
  const data = await service.evaluate(req.session.user, req.params.id, req.body);
  await audit({
    userId: req.session.user.id_usuario,
    action: "EVALUAR_SOLICITUD",
    entity: "solicitud_credito",
    entityId: Number(req.params.id),
    detail: data,
    ip: req.ip
  });
  return ok(res, data, "Evaluación registrada y solicitud enviada a decisión.", 201);
}

async function pendingDecisions(_req, res) {
  return ok(res, await model.pendingDecisions());
}

async function decide(req, res) {
  const data = await service.decide(req.session.user, req.params.id, req.body);
  await audit({
    userId: req.session.user.id_usuario,
    action: "DECISION_CREDITO",
    entity: "solicitud_credito",
    entityId: Number(req.params.id),
    detail: data,
    ip: req.ip
  });
  return ok(res, data, "Decisión registrada correctamente.", 201);
}

async function pendingFormalization(_req, res) {
  return ok(res, await model.pendingFormalization());
}

async function formalize(req, res) {
  const data = await service.formalize(req.session.user, req.params.id);
  await audit({
    userId: req.session.user.id_usuario,
    action: "FORMALIZAR_DESEMBOLSAR",
    entity: "solicitud_credito",
    entityId: Number(req.params.id),
    detail: data,
    ip: req.ip
  });
  return ok(res, data, "Crédito formalizado y desembolsado correctamente.", 201);
}

module.exports = {
  requests,
  requestDetail,
  checklist,
  internalUsers,
  reassign,
  requestInformation,
  evaluate,
  pendingDecisions,
  decide,
  pendingFormalization,
  formalize
};
