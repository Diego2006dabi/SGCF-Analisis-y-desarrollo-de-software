"use strict";

const auditoriaModel =
  require("../models/auditoria.model");

async function getAuditorias() {
  return auditoriaModel.findAll();
}

async function getAuditoriaById(id) {
  const auditoria =
    await auditoriaModel.findById(id);

  if (!auditoria) {
    const error =
      new Error(
        "Registro de auditoría no encontrado."
      );

    error.status = 404;

    throw error;
  }

  return auditoria;
}

async function getAuditoriasByUsuarioId(
  usuarioId
) {
  const existeUsuario =
    await auditoriaModel.usuarioExists(
      usuarioId
    );

  if (!existeUsuario) {
    const error =
      new Error(
        "El usuario no existe."
      );

    error.status = 404;

    throw error;
  }

  return auditoriaModel.findByUsuarioId(
    usuarioId
  );
}

async function getAuditoriasByEntidad(
  entidad
) {
  return auditoriaModel.findByEntidad(
    entidad
  );
}

function serializarValor(valor) {
  if (
    valor === undefined ||
    valor === null
  ) {
    return null;
  }

  if (
    typeof valor === "string"
  ) {
    return valor;
  }

  return JSON.stringify(
    valor
  );
}

async function registrarAuditoria(data) {
  const {
    id_usuario,
    entidad_afectada,
    id_registro_afectado,
    tipo_operacion,
    descripcion_operacion,
    valor_anterior,
    valor_nuevo,
    direccion_ip
  } = data;

  if (
    !id_usuario ||
    !entidad_afectada ||
    !id_registro_afectado ||
    !tipo_operacion ||
    !descripcion_operacion
  ) {
    const error =
      new Error(
        "Faltan datos obligatorios para registrar la auditoría."
      );

    error.status = 400;

    throw error;
  }

  const existeUsuario =
    await auditoriaModel.usuarioExists(
      id_usuario
    );

  if (!existeUsuario) {
    const error =
      new Error(
        "El usuario asociado a la auditoría no existe."
      );

    error.status = 404;

    throw error;
  }

  const id =
    await auditoriaModel.create({
      id_usuario:
        Number(id_usuario),

      entidad_afectada:
        String(
          entidad_afectada
        ).trim(),

      id_registro_afectado:
        Number(
          id_registro_afectado
        ),

      tipo_operacion:
        String(
          tipo_operacion
        ).trim(),

      descripcion_operacion:
        String(
          descripcion_operacion
        ).trim(),

      valor_anterior:
        serializarValor(
          valor_anterior
        ),

      valor_nuevo:
        serializarValor(
          valor_nuevo
        ),

      direccion_ip:
        direccion_ip
          ? String(
              direccion_ip
            ).trim()
          : null
    });

  return getAuditoriaById(id);
}

module.exports = {
  getAuditorias,
  getAuditoriaById,
  getAuditoriasByUsuarioId,
  getAuditoriasByEntidad,
  registrarAuditoria
};