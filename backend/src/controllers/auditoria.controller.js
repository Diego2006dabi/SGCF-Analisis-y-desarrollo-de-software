"use strict";

const {
  getAuditorias,
  getAuditoriaById,
  getAuditoriasByUsuarioId,
  getAuditoriasByEntidad
} = require(
  "../services/auditoria.service"
);

async function listAuditorias(
  req,
  res,
  next
) {
  try {
    const auditorias =
      await getAuditorias();

    return res
      .status(200)
      .json({
        success: true,
        count: auditorias.length,
        data: auditorias
      });
  } catch (error) {
    return next(error);
  }
}

async function showAuditoria(
  req,
  res,
  next
) {
  try {
    const auditoria =
      await getAuditoriaById(
        req.params.id
      );

    return res
      .status(200)
      .json({
        success: true,
        data: auditoria
      });
  } catch (error) {
    return next(error);
  }
}

async function listAuditoriasUsuario(
  req,
  res,
  next
) {
  try {
    const auditorias =
      await getAuditoriasByUsuarioId(
        req.params.idUsuario
      );

    return res
      .status(200)
      .json({
        success: true,
        count: auditorias.length,
        data: auditorias
      });
  } catch (error) {
    return next(error);
  }
}

async function listAuditoriasEntidad(
  req,
  res,
  next
) {
  try {
    const auditorias =
      await getAuditoriasByEntidad(
        req.params.entidad
      );

    return res
      .status(200)
      .json({
        success: true,
        count: auditorias.length,
        data: auditorias
      });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listAuditorias,
  showAuditoria,
  listAuditoriasUsuario,
  listAuditoriasEntidad
};