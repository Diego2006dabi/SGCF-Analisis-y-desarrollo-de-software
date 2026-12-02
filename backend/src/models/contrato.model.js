"use strict";

const {
  pool
} = require("../config/database");

async function findAll() {
  const [rows] =
    await pool.query(`
      SELECT
        c.id_contrato,
        c.id_solicitud_credito,
        c.numero_contrato,
        c.monto_contrato,
        c.plazo_meses,
        c.tasa_interes,
        c.fecha_inicio,
        c.fecha_vencimiento,
        c.estado_contrato,
        c.fecha_firma,
        c.estado,
        c.fecha_creacion,
        c.fecha_actualizacion,

        sc.numero_solicitud,
        sc.estado_solicitud,

        cl.nombres AS cliente_nombres,
        cl.apellidos AS cliente_apellidos,
        cl.numero_documento AS cliente_documento,

        pc.nombre AS producto_nombre

      FROM contrato c

      INNER JOIN solicitud_credito sc
        ON sc.id_solicitud_credito =
           c.id_solicitud_credito

      INNER JOIN cliente cl
        ON cl.id_cliente =
           sc.id_cliente

      INNER JOIN producto_credito pc
        ON pc.id_producto_credito =
           sc.id_producto_credito

      ORDER BY
        c.id_contrato DESC
    `);

  return rows;
}

async function findById(id) {
  const [rows] =
    await pool.query(
      `
        SELECT
          c.*,

          sc.numero_solicitud,
          sc.estado_solicitud,
          sc.finalidad_credito,

          cl.nombres AS cliente_nombres,
          cl.apellidos AS cliente_apellidos,
          cl.numero_documento AS cliente_documento,
          cl.correo AS cliente_correo,

          pc.nombre AS producto_nombre

        FROM contrato c

        INNER JOIN solicitud_credito sc
          ON sc.id_solicitud_credito =
             c.id_solicitud_credito

        INNER JOIN cliente cl
          ON cl.id_cliente =
             sc.id_cliente

        INNER JOIN producto_credito pc
          ON pc.id_producto_credito =
             sc.id_producto_credito

        WHERE
          c.id_contrato = ?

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
          c.*,
          sc.numero_solicitud,
          sc.estado_solicitud

        FROM contrato c

        INNER JOIN solicitud_credito sc
          ON sc.id_solicitud_credito =
             c.id_solicitud_credito

        WHERE
          c.id_solicitud_credito = ?

        LIMIT 1
      `,
      [solicitudId]
    );

  return rows[0] || null;
}

async function findDecisionBySolicitudId(
  solicitudId
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          id_decision_credito,
          id_solicitud_credito,
          tipo_decision,
          monto_aprobado,
          plazo_aprobado_meses,
          tasa_interes_aprobada

        FROM decision_credito

        WHERE
          id_solicitud_credito = ?

        LIMIT 1
      `,
      [solicitudId]
    );

  return rows[0] || null;
}

async function create(data) {
  const [result] =
    await pool.query(
      `
        INSERT INTO contrato (
          id_solicitud_credito,
          numero_contrato,
          monto_contrato,
          plazo_meses,
          tasa_interes,
          fecha_inicio,
          fecha_vencimiento,
          estado_contrato,
          fecha_firma,
          estado
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), 1)
      `,
      [
        data.id_solicitud_credito,
        data.numero_contrato,
        data.monto_contrato,
        data.plazo_meses,
        data.tasa_interes,
        data.fecha_inicio,
        data.fecha_vencimiento,
        data.estado_contrato
      ]
    );

  return result.insertId;
}

module.exports = {
  findAll,
  findById,
  findBySolicitudId,
  findDecisionBySolicitudId,
  create
};