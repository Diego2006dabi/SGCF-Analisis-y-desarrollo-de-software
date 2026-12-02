"use strict";

const {
  getDocumentos,
  getDocumentoById,
  getDocumentosBySolicitudId
} = require(
  "../services/documentoSolicitud.service"
);

async function listDocumentos(
  req,
  res,
  next
) {
  try {
    const documentos =
      await getDocumentos();

    return res
      .status(200)
      .json({
        success: true,
        count: documentos.length,
        data: documentos
      });
  } catch (error) {
    return next(error);
  }
}

async function showDocumento(
  req,
  res,
  next
) {
  try {
    const documento =
      await getDocumentoById(
        req.params.id
      );

    return res
      .status(200)
      .json({
        success: true,
        data: documento
      });
  } catch (error) {
    return next(error);
  }
}

async function listDocumentosSolicitud(
  req,
  res,
  next
) {
  try {
    const documentos =
      await getDocumentosBySolicitudId(
        req.params.idSolicitud
      );

    return res
      .status(200)
      .json({
        success: true,
        count: documentos.length,
        data: documentos
      });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listDocumentos,
  showDocumento,
  listDocumentosSolicitud
};