"use strict";

const documentoSolicitudModel =
  require(
    "../models/documentoSolicitud.model"
  );

async function getDocumentos() {
  return documentoSolicitudModel.findAll();
}

async function getDocumentoById(id) {
  const documento =
    await documentoSolicitudModel.findById(
      id
    );

  if (!documento) {
    const error =
      new Error(
        "Documento no encontrado."
      );

    error.status = 404;

    throw error;
  }

  return documento;
}

async function getDocumentosBySolicitudId(
  solicitudId
) {
  const existeSolicitud =
    await documentoSolicitudModel
      .solicitudExists(
        solicitudId
      );

  if (!existeSolicitud) {
    const error =
      new Error(
        "La solicitud de crédito no existe."
      );

    error.status = 404;

    throw error;
  }

  return documentoSolicitudModel
    .findBySolicitudId(
      solicitudId
    );
}

module.exports = {
  getDocumentos,
  getDocumentoById,
  getDocumentosBySolicitudId
};