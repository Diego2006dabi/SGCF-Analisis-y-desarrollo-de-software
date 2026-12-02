"use strict";

const solicitudModel =
  require("../models/solicitud.model");

async function getSolicitudes() {
  return solicitudModel.findAll();
}

async function getSolicitudById(id) {
  const solicitud =
    await solicitudModel.findById(id);

  if (!solicitud) {
    const error =
      new Error(
        "Solicitud no encontrada."
      );

    error.status = 404;

    throw error;
  }

  return solicitud;
}

async function getSolicitudesByClienteId(
  clienteId
) {
  return solicitudModel.findByClienteId(
    clienteId
  );
}

function generarNumeroSolicitud() {
  return `SOL-${Date.now()}`;
}

async function crearSolicitud(data) {
  const {
    id_cliente,
    id_producto_credito,
    id_usuario_asesor,
    monto_solicitado,
    plazo_solicitado_meses,
    finalidad_credito,
    observaciones
  } = data;

  if (
    !id_cliente ||
    !id_producto_credito ||
    !id_usuario_asesor ||
    !monto_solicitado ||
    !plazo_solicitado_meses ||
    !finalidad_credito
  ) {
    const error =
      new Error(
        "Faltan datos obligatorios para crear la solicitud."
      );

    error.status = 400;

    throw error;
  }

  const cliente =
    await solicitudModel.findClienteById(
      id_cliente
    );

  if (!cliente) {
    const error =
      new Error(
        "El cliente no existe."
      );

    error.status = 404;

    throw error;
  }

  if (
    Number(cliente.estado) !== 1
  ) {
    const error =
      new Error(
        "El cliente no se encuentra activo."
      );

    error.status = 400;

    throw error;
  }

  const producto =
    await solicitudModel.findProductoById(
      id_producto_credito
    );

  if (!producto) {
    const error =
      new Error(
        "El producto de crédito no existe."
      );

    error.status = 404;

    throw error;
  }

  if (
    Number(producto.estado) !== 1
  ) {
    const error =
      new Error(
        "El producto de crédito no se encuentra activo."
      );

    error.status = 400;

    throw error;
  }

  const asesor =
    await solicitudModel.findUsuarioById(
      id_usuario_asesor
    );

  if (!asesor) {
    const error =
      new Error(
        "El usuario asesor no existe."
      );

    error.status = 404;

    throw error;
  }

  const monto =
    Number(monto_solicitado);

  const plazo =
    Number(plazo_solicitado_meses);

  const montoMinimo =
    Number(producto.monto_minimo);

  const montoMaximo =
    Number(producto.monto_maximo);

  const plazoMinimo =
    Number(producto.plazo_minimo_meses);

  const plazoMaximo =
    Number(producto.plazo_maximo_meses);

  if (
    monto < montoMinimo ||
    monto > montoMaximo
  ) {
    const error =
      new Error(
        `El monto solicitado debe estar entre ${montoMinimo} y ${montoMaximo}.`
      );

    error.status = 400;

    throw error;
  }

  if (
    plazo < plazoMinimo ||
    plazo > plazoMaximo
  ) {
    const error =
      new Error(
        `El plazo solicitado debe estar entre ${plazoMinimo} y ${plazoMaximo} meses.`
      );

    error.status = 400;

    throw error;
  }

  const numeroSolicitud =
    generarNumeroSolicitud();

  const id =
    await solicitudModel.create({
      numero_solicitud:
        numeroSolicitud,

      id_cliente:
        Number(id_cliente),

      id_producto_credito:
        Number(id_producto_credito),

      id_usuario_asesor:
        Number(id_usuario_asesor),

      monto_solicitado:
        monto,

      plazo_solicitado_meses:
        plazo,

      finalidad_credito:
        finalidad_credito.trim(),

      estado_solicitud:
        "registrada",

      observaciones:
        observaciones
          ? observaciones.trim()
          : null
    });

  return getSolicitudById(id);
}

module.exports = {
  getSolicitudes,
  getSolicitudById,
  getSolicitudesByClienteId,
  crearSolicitud
};