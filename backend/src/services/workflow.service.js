"use strict";

const model = require("../models/workflow.model");
const { AppError } = require("../utils/http");

function checklistFrom(data) {
  const s = data.solicitud;
  const identity = data.documentosCliente.find((doc) =>
    String(doc.categoria || "").toUpperCase() === "IDENTIDAD"
  );
  const existingClient =
    data.productosExistentes.some((row) => row.numero_cuenta || row.id_contrato) ||
    data.solicitudesPrevias.length > 0;

  const requirements = [
    {
      key: "identity_data",
      label: "Información de identidad",
      complete: Boolean(s.tipo_documento && s.numero_documento && s.cliente_nombres && s.cliente_apellidos),
      detail: `${s.tipo_documento || ""} ${s.numero_documento || ""}`.trim() || "Información incompleta."
    },
    {
      key: "contact",
      label: "Información de contacto",
      complete: Boolean(s.cliente_correo && s.cliente_telefono),
      detail: s.cliente_correo && s.cliente_telefono ? "Correo y teléfono registrados." : "Falta correo o teléfono."
    },
    {
      key: "financial",
      label: "Información financiera",
      complete: Number(s.ingresos_mensuales) > 0 && Number(s.egresos_mensuales) >= 0,
      detail: Number(s.ingresos_mensuales) > 0 ? "Ingresos y egresos disponibles." : "Faltan ingresos verificables."
    },
    {
      key: "identity_document",
      label: "Documento de identidad",
      complete: Boolean(identity && !["RECHAZADO", "VENCIDO"].includes(String(identity.estado_validacion).toUpperCase())),
      detail: identity ? `${identity.nombre} · ${identity.estado_validacion}` : "No existe documento de identidad."
    },
    {
      key: "request",
      label: "Datos de la solicitud",
      complete: Boolean(Number(s.monto_solicitado) > 0 && Number(s.plazo_solicitado_meses) > 0 && s.finalidad_credito),
      detail: "Producto, monto, plazo y finalidad."
    }
  ];

  if (existingClient) {
    requirements.push({
      key: "existing_file",
      label: "Expediente previo SGCF",
      complete: true,
      detail: "Cliente existente: se reutiliza información vigente del expediente."
    });
  } else {
    requirements.push({
      key: "request_documents",
      label: "Documentación de la solicitud",
      complete: data.documentosSolicitud.length > 0,
      detail: data.documentosSolicitud.length
        ? `${data.documentosSolicitud.length} documento(s) asociado(s).`
        : "Se requiere al menos un soporte de la solicitud."
    });
  }

  return {
    complete: requirements.every((item) => item.complete),
    existingClient,
    requirements
  };
}

function calculateRisk(s) {
  const income = Number(s.ingresos_mensuales || 0);
  const expenses = Number(s.egresos_mensuales || 0);
  const amount = Number(s.monto_solicitado || 0);
  const term = Math.max(Number(s.plazo_solicitado_meses || 1), 1);
  const estimatedPayment = amount / term;
  const capacity = Math.max(income - expenses, 0);
  const debtRatio = income > 0 ? (expenses + estimatedPayment) / income : 1;

  let score = 720;
  if (debtRatio <= 0.35) score += 80;
  else if (debtRatio <= 0.45) score += 40;
  else if (debtRatio <= 0.55) score -= 20;
  else score -= 100;

  if (capacity >= estimatedPayment * 2) score += 30;
  else if (capacity >= estimatedPayment) score += 10;
  else score -= 80;

  score = Math.max(300, Math.min(850, Math.round(score)));
  const risk = score >= 700 ? "BAJO" : score >= 600 ? "MEDIO" : "ALTO";
  const result = risk === "BAJO" ? "FAVORABLE" : risk === "MEDIO" ? "CONDICIONADO" : "DESFAVORABLE";

  return { income, expenses, estimatedPayment, capacity, debtRatio, score, risk, result };
}

async function requestDetail(id) {
  const data = await model.getRequest(Number(id));
  if (!data) throw new AppError("Solicitud no encontrada.", 404);
  return data;
}

async function checklist(id) {
  const data = await requestDetail(id);
  return { ...checklistFrom(data), solicitud: data.solicitud };
}

async function evaluate(user, id, body) {
  const data = await requestDetail(id);
  const checklist = checklistFrom(data);
  if (!checklist.complete) {
    throw new AppError("El expediente tiene requisitos pendientes y no puede avanzar a evaluación.", 409, "INCOMPLETE_FILE");
  }

  if (data.solicitud.id_evaluacion_riesgo) {
    throw new AppError("La solicitud ya cuenta con una evaluación.", 409);
  }

  const risk = calculateRisk(data.solicitud);
  const result = await model.createEvaluationAndAdvance({
    requestId: Number(id),
    analystId: user.id_usuario,
    ...risk,
    observations: String(body.observaciones || "").trim() || null
  });

  if (result.code === "EXISTS") throw new AppError("La solicitud ya cuenta con una evaluación.", 409);
  return { ...risk, id_evaluacion_riesgo: result.id, estado_solicitud: "pendiente_decision" };
}

async function decide(user, id, body) {
  const request = await requestDetail(id);
  if (!request.solicitud.id_evaluacion_riesgo) {
    throw new AppError("La solicitud debe estar evaluada antes de decidir.", 409);
  }
  if (request.solicitud.id_decision_credito) {
    throw new AppError("La solicitud ya cuenta con una decisión.", 409);
  }

  const decision = String(body.decision || "").trim().toUpperCase();
  if (!["APROBADA", "APROBADA_CONDICIONADA", "RECHAZADA"].includes(decision)) {
    throw new AppError("Selecciona una decisión válida.", 400);
  }

  const amount = decision === "RECHAZADA" ? null : Number(body.monto_aprobado || request.solicitud.monto_solicitado);
  const term = decision === "RECHAZADA" ? null : Number(body.plazo_aprobado_meses || request.solicitud.plazo_solicitado_meses);
  if (decision !== "RECHAZADA" && (!Number.isFinite(amount) || amount <= 0 || !Number.isInteger(term) || term <= 0)) {
    throw new AppError("Monto y plazo aprobados deben ser válidos.", 400);
  }

  const result = await model.decide({
    requestId: Number(id),
    approverId: user.id_usuario,
    decision,
    amount,
    term,
    reason: String(body.motivo || "").trim() || null
  });

  if (result.code === "EXISTS") throw new AppError("La solicitud ya cuenta con una decisión.", 409);
  return { decision, monto_aprobado: amount, plazo_aprobado_meses: term, estado_solicitud: result.status };
}

async function formalize(user, id) {
  const result = await model.formalizeAndDisburse({ requestId: Number(id), userId: user.id_usuario });
  if (result.code === "NOT_AVAILABLE") {
    throw new AppError("La solicitud no está disponible para formalización.", 409);
  }
  return result;
}

async function reassign(id, userId) {
  const users = await model.internalUsers();
  if (!users.some((user) => Number(user.id_usuario) === Number(userId))) {
    throw new AppError("Responsable no válido.", 400);
  }
  const updated = await model.reassign(Number(id), Number(userId));
  if (!updated) throw new AppError("Solicitud no encontrada.", 404);
  return { id_solicitud_credito: Number(id), id_usuario_asesor: Number(userId) };
}

async function requestInformation(id, note) {
  const clean = String(note || "").trim();
  if (clean.length < 5) throw new AppError("Indica qué información debe completar el cliente.", 400);
  const updated = await model.requestInformation(Number(id), `[Información solicitada] ${clean}`);
  if (!updated) throw new AppError("Solicitud no encontrada.", 404);
  return { id_solicitud_credito: Number(id), estado_solicitud: "documentacion" };
}

module.exports = {
  requestDetail,
  checklist,
  evaluate,
  decide,
  formalize,
  reassign,
  requestInformation,
  calculateRisk
};
