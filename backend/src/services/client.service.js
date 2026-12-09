"use strict";

const clientModel = require("../models/client.model");
const { AppError } = require("../utils/http");

function reference(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`;
}

async function dashboard(user) {
  const [cliente, cuenta, movimientos, solicitudes, contratos, documentos, licencia] =
    await Promise.all([
      clientModel.getClient(user.id_cliente),
      clientModel.getAccount(user.id_cliente),
      clientModel.getMovements(user.id_cliente, 5),
      clientModel.getRequests(user.id_cliente),
      clientModel.getContracts(user.id_cliente),
      clientModel.getDocuments(user.id_cliente),
      clientModel.getLicense(user.id_usuario)
    ]);

  if (!cliente) throw new AppError("Cliente no encontrado.", 404);

  return {
    usuario: user,
    cliente,
    cuenta,
    movimientos,
    solicitudes,
    contratos,
    documentos,
    licencia,
    proximoPago: contratos
      .filter((contract) => contract.proxima_cuota_id)
      .sort((a, b) => new Date(a.proxima_cuota_fecha) - new Date(b.proxima_cuota_fecha))[0] || null
  };
}

async function createRequest(user, body) {
  const product = await clientModel.getProductById(Number(body.id_producto_credito));
  if (!product) throw new AppError("Producto de crédito no válido.", 400);

  const amount = Number(body.monto_solicitado);
  const term = Number(body.plazo_solicitado_meses);
  const purpose = String(body.finalidad_credito || "").trim();

  if (!Number.isFinite(amount) || amount < Number(product.monto_minimo) || amount > Number(product.monto_maximo)) {
    throw new AppError("El monto está fuera de los límites del producto.", 400);
  }

  if (!Number.isInteger(term) || term < product.plazo_minimo_meses || term > product.plazo_maximo_meses) {
    throw new AppError("El plazo está fuera de los límites del producto.", 400);
  }

  if (purpose.length < 4) throw new AppError("Indica la finalidad del crédito.", 400);

  const advisorId = await clientModel.findDefaultAdvisor();
  const number = `SOL-${new Date().getFullYear()}-${Date.now().toString().slice(-8)}`;
  const id = await clientModel.createRequest({
    numero: number,
    clientId: user.id_cliente,
    productId: product.id_producto_credito,
    advisorId,
    amount,
    term,
    purpose
  });

  return { id_solicitud_credito: id, numero_solicitud: number };
}

async function transfer(user, body) {
  const destinationNumber = String(body.numero_cuenta_destino || "").trim();
  const amount = Number(body.monto);
  const description = String(body.descripcion || "Transferencia SGCF").trim().slice(0, 255);

  if (!destinationNumber || !Number.isFinite(amount) || amount <= 0) {
    throw new AppError("Cuenta destino y monto válido son obligatorios.", 400);
  }

  const result = await clientModel.transfer({
    clientId: user.id_cliente,
    destinationNumber,
    amount,
    description,
    reference: reference("TRX")
  });

  const errors = {
    NO_SOURCE_ACCOUNT: "No tienes una cuenta activa.",
    NO_DESTINATION_ACCOUNT: "La cuenta destino no existe o está inactiva.",
    SAME_ACCOUNT: "No puedes transferir a la misma cuenta.",
    INSUFFICIENT_BALANCE: "Saldo insuficiente."
  };

  if (errors[result.code]) throw new AppError(errors[result.code], 400);

  return result;
}

async function payNextQuota(user, contractId) {
  const result = await clientModel.payNextQuota({
    clientId: user.id_cliente,
    contractId: Number(contractId),
    reference: reference("PAG")
  });

  const errors = {
    NO_ACCOUNT: "No tienes una cuenta activa para realizar el pago.",
    NO_CONTRACT: "El crédito no pertenece a tu cuenta.",
    NO_PENDING_QUOTA: "No hay cuotas pendientes.",
    INSUFFICIENT_BALANCE: "Saldo insuficiente para pagar la próxima cuota."
  };

  if (errors[result.code]) throw new AppError(errors[result.code], 400);
  return result;
}

module.exports = {
  dashboard,
  createRequest,
  transfer,
  payNextQuota
};
