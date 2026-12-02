"use strict";

const {
  pool
} = require("../config/database");

async function findAll() {
  const [rows] =
    await pool.query(`
      SELECT
        ao.id_auditoria_operacion,
        ao.id_usuario,
        ao.entidad_afectada,
        ao.id_registro_afectado,
        ao.tipo_operacion,
        ao.descripcion_operacion,
        ao.valor_anterior,
        ao.valor_nuevo,
        ao.fecha_operacion,
        ao.direccion_ip,
        ao.estado,
        ao.fecha_creacion,
        ao.fecha_actualizacion,

        u.nombres AS usuario_nombres,
        u.apellidos AS usuario_apellidos,
        u.correo AS usuario_correo

      FROM auditoria_operacion ao

      INNER JOIN usuario u
        ON u.id_usuario =
           ao.id_usuario

      ORDER BY
        ao.id_auditoria_operacion DESC
    `);

  return rows;
}

async function findById(id) {
  const [rows] =
    await pool.query(
      `
        SELECT
          ao.*,

          u.nombres AS usuario_nombres,
          u.apellidos AS usuario_apellidos,
          u.correo AS usuario_correo

        FROM auditoria_operacion ao

        INNER JOIN usuario u
          ON u.id_usuario =
             ao.id_usuario

        WHERE
          ao.id_auditoria_operacion = ?

        LIMIT 1
      `,
      [id]
    );

  return rows[0] || null;
}

async function findByUsuarioId(
  usuarioId
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          ao.*,

          u.nombres AS usuario_nombres,
          u.apellidos AS usuario_apellidos,
          u.correo AS usuario_correo

        FROM auditoria_operacion ao

        INNER JOIN usuario u
          ON u.id_usuario =
             ao.id_usuario

        WHERE
          ao.id_usuario = ?

        ORDER BY
          ao.fecha_operacion DESC,
          ao.id_auditoria_operacion DESC
      `,
      [usuarioId]
    );

  return rows;
}

async function findByEntidad(
  entidad
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          ao.*,

          u.nombres AS usuario_nombres,
          u.apellidos AS usuario_apellidos

        FROM auditoria_operacion ao

        INNER JOIN usuario u
          ON u.id_usuario =
             ao.id_usuario

        WHERE
          ao.entidad_afectada = ?

        ORDER BY
          ao.fecha_operacion DESC,
          ao.id_auditoria_operacion DESC
      `,
      [entidad]
    );

  return rows;
}

async function usuarioExists(
  usuarioId
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          id_usuario
        FROM usuario
        WHERE id_usuario = ?
        LIMIT 1
      `,
      [usuarioId]
    );

  return rows.length > 0;
}

async function create(data) {
  const [result] =
    await pool.query(
      `
        INSERT INTO auditoria_operacion (
          id_usuario,
          entidad_afectada,
          id_registro_afectado,
          tipo_operacion,
          descripcion_operacion,
          valor_anterior,
          valor_nuevo,
          direccion_ip,
          estado
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
      `,
      [
        data.id_usuario,
        data.entidad_afectada,
        data.id_registro_afectado,
        data.tipo_operacion,
        data.descripcion_operacion,
        data.valor_anterior,
        data.valor_nuevo,
        data.direccion_ip
      ]
    );

  return result.insertId;
}

module.exports = {
  findAll,
  findById,
  findByUsuarioId,
  findByEntidad,
  usuarioExists,
  create
};