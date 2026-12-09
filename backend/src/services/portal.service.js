"use strict";

const model = require("../models/portal.model");

function initials(nombres, apellidos) {
  return `${String(nombres || "").charAt(0)}${String(apellidos || "").charAt(0)}`.toUpperCase();
}

async function getResumenPortal(idUsuario) {
  const usuario = await model.getUsuarioPortal(idUsuario);
  if (!usuario) throw Object.assign(new Error("Usuario no encontrado."), { status: 404 });
  const roles = await model.getRoles(idUsuario);
  const cuenta = usuario.id_cliente ? await model.getCuentaByCliente(usuario.id_cliente) : null;
  const movimientos = cuenta ? await model.getMovimientos(cuenta.id_cuenta, 8) : [];
  const licencia = await model.getLicencia(idUsuario);
  const documentos = await model.getDocumentos(idUsuario);
  const solicitudes = await model.getSolicitudes(usuario.id_cliente);
  const proximoPago = await model.getProximoPago(usuario.id_cliente);
  const productos = await model.getProductosActivos(usuario.id_cliente);
  const credito = await model.getCreditoCliente(usuario.id_cliente);

  return {
    usuario: {
      ...usuario,
      nombreCompleto: `${usuario.nombres} ${usuario.apellidos}`.trim(),
      primerNombre: String(usuario.nombres || "").split(" ")[0],
      iniciales: initials(usuario.nombres, usuario.apellidos),
      roles
    },
    cuenta,
    productos,
    movimientos,
    solicitudes,
    proximoPago,
    licencia,
    documentos,
    credito
  };
}

async function getDestinatarios(idUsuario) {
  const usuario = await model.getUsuarioPortal(idUsuario);
  if (!usuario?.id_cliente) throw Object.assign(new Error("Este usuario no tiene perfil de cliente."), { status: 403 });
  const cuenta = await model.getCuentaByCliente(usuario.id_cliente);
  if (!cuenta) throw Object.assign(new Error("No tienes una cuenta activa."), { status: 404 });
  return model.getCuentasDestino(cuenta.id_cuenta);
}

async function transferir(idUsuario, payload) {
  const usuario = await model.getUsuarioPortal(idUsuario);
  if (!usuario?.id_cliente) throw Object.assign(new Error("Este usuario no tiene perfil de cliente."), { status: 403 });
  return model.transferir({
    idCliente: usuario.id_cliente,
    idCuentaDestino: payload.id_cuenta_destino,
    monto: payload.monto,
    concepto: String(payload.concepto || "").trim().slice(0, 255)
  });
}

async function crearSoporte(idUsuario, payload) {
  const asunto = String(payload.asunto || "Consulta desde asistente SGCF").trim().slice(0, 120);
  const mensaje = String(payload.mensaje || "").trim().slice(0, 1000);
  if (!mensaje) throw Object.assign(new Error("Escribe tu consulta antes de enviarla."), { status: 400 });
  return model.crearSoporte({ idUsuario, asunto, mensaje, canalPreferido: payload.canal_preferido });
}

async function crearSolicitud(idUsuario, payload) {
  const usuario = await model.getUsuarioPortal(idUsuario);
  if (!usuario?.id_cliente) throw Object.assign(new Error("Este usuario no tiene perfil de cliente."), { status: 403 });
  if (!String(payload.finalidad_credito || "").trim()) throw Object.assign(new Error("Indica la finalidad del crédito."), { status: 400 });
  return model.crearSolicitudCliente(usuario.id_cliente, payload);
}

async function pagarCredito(idUsuario) {
  const usuario=await model.getUsuarioPortal(idUsuario);
  if(!usuario?.id_cliente)throw Object.assign(new Error("Este usuario no tiene perfil de cliente."),{status:403});
  return model.pagarProximaCuota(usuario.id_cliente);
}

async function getSolicitudDetalle(idUsuario,idSolicitud){
  const usuario=await model.getUsuarioPortal(idUsuario);
  if(!usuario?.id_cliente)throw Object.assign(new Error("Este usuario no tiene perfil de cliente."),{status:403});
  return model.getSolicitudClienteDetalle(usuario.id_cliente,idSolicitud);
}

module.exports = { getResumenPortal, getDestinatarios, transferir, crearSoporte, crearSolicitud, pagarCredito, getSolicitudDetalle };
