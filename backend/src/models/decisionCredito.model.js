"use strict";

const {
  pool
} = require("../config/database");

async function findAll() {
  const [rows] =
    await pool.query(`
      SELECT
        dc.id_decision_credito,
        dc.id_solicitud_credito,
        dc.id_usuario_aprobador,
        dc.tipo_decision,
        dc.monto_aprobado,
        dc.plazo_aprobado_meses,
        dc.tasa_interes_aprobada,
        dc.condiciones,
        dc.fecha_decision,
        dc.estado,
        dc.fecha_creacion,
        dc.fecha_actualizacion,

        sc.numero_solicitud,
        sc.monto_solicitado,
        sc.plazo_solicitado_meses,
        sc.estado_solicitud,

        c.nombres AS cliente_nombres,
        c.apellidos AS cliente_apellidos,
        c.numero_documento AS cliente_documento,

        pc.nombre AS producto_nombre

      FROM decision_credito dc

      INNER JOIN solicitud_credito sc
        ON sc.id_solicitud_credito =
           dc.id_solicitud_credito

      INNER JOIN cliente c
        ON c.id_cliente =
           sc.id_cliente

      INNER JOIN producto_credito pc
        ON pc.id_producto_credito =
           sc.id_producto_credito

      ORDER BY
        dc.id_decision_credito DESC
    `);

  return rows;
}

async function findById(id) {
  const [rows] =
    await pool.query(
      `
        SELECT
          dc.*,

          sc.numero_solicitud,
          sc.monto_solicitado,
          sc.plazo_solicitado_meses,
          sc.finalidad_credito,
          sc.estado_solicitud,

          c.nombres AS cliente_nombres,
          c.apellidos AS cliente_apellidos,
          c.numero_documento AS cliente_documento,
          c.correo AS cliente_correo,

          pc.nombre AS producto_nombre,
          pc.tasa_interes AS producto_tasa_interes

        FROM decision_credito dc

        INNER JOIN solicitud_credito sc
          ON sc.id_solicitud_credito =
             dc.id_solicitud_credito

        INNER JOIN cliente c
          ON c.id_cliente =
             sc.id_cliente

        INNER JOIN producto_credito pc
          ON pc.id_producto_credito =
             sc.id_producto_credito

        WHERE
          dc.id_decision_credito = ?

        LIMIT 1
      `,
      [id]
    );

  return rows[0] || null;
}

async function findBySolicitudId(
  solicitudId
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          dc.*,
          sc.numero_solicitud,
          sc.estado_solicitud

        FROM decision_credito dc

        INNER JOIN solicitud_credito sc
          ON sc.id_solicitud_credito =
             dc.id_solicitud_credito

        WHERE
          dc.id_solicitud_credito = ?

        LIMIT 1
      `,
      [solicitudId]
    );

  return rows[0] || null;
}

async function solicitudExists(
  solicitudId
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          id_solicitud_credito
        FROM solicitud_credito
        WHERE id_solicitud_credito = ?
        LIMIT 1
      `,
      [solicitudId]
    );

  return rows.length > 0;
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
        INSERT INTO decision_credito (
          id_solicitud_credito,
          id_usuario_aprobador,
          tipo_decision,
          monto_aprobado,
          plazo_aprobado_meses,
          tasa_interes_aprobada,
          condiciones,
          fecha_decision,
          estado
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), 1)
      `,
      [
        data.id_solicitud_credito,
        data.id_usuario_aprobador,
        data.tipo_decision,
        data.monto_aprobado,
        data.plazo_aprobado_meses,
        data.tasa_interes_aprobada,
        data.condiciones
      ]
    );

  return result.insertId;
}

module.exports = {
  findAll,
  findById,
  findBySolicitudId,
  solicitudExists,
  usuarioExists,
  create
};