"use strict";

const {
  pool
} = require("../config/database");

async function findAll() {
  const [rows] =
    await pool.query(`
      SELECT
        p.id_pago,
        p.id_contrato,
        p.monto_pago,
        p.fecha_pago,
        p.medio_pago,
        p.referencia_pago,
        p.estado_pago,
        p.observaciones,
        p.estado,
        p.fecha_creacion,
        p.fecha_actualizacion,

        c.numero_contrato,
        c.monto_contrato,
        c.estado_contrato,

        sc.numero_solicitud,

        cl.nombres AS cliente_nombres,
        cl.apellidos AS cliente_apellidos

      FROM pago p

      INNER JOIN contrato c
        ON c.id_contrato =
           p.id_contrato

      INNER JOIN solicitud_credito sc
        ON sc.id_solicitud_credito =
           c.id_solicitud_credito

      INNER JOIN cliente cl
        ON cl.id_cliente =
           sc.id_cliente

      ORDER BY
        p.id_pago DESC
    `);

  return rows;
}

async function findById(id) {
  const [rows] =
    await pool.query(
      `
        SELECT
          p.*,

          c.numero_contrato,
          c.monto_contrato,
          c.plazo_meses,
          c.tasa_interes,
          c.estado_contrato,

          sc.numero_solicitud,

          cl.nombres AS cliente_nombres,
          cl.apellidos AS cliente_apellidos,
          cl.numero_documento AS cliente_documento

        FROM pago p

        INNER JOIN contrato c
          ON c.id_contrato =
             p.id_contrato

        INNER JOIN solicitud_credito sc
          ON sc.id_solicitud_credito =
             c.id_solicitud_credito

        INNER JOIN cliente cl
          ON cl.id_cliente =
             sc.id_cliente

        WHERE
          p.id_pago = ?

        LIMIT 1
      `,
      [id]
    );

  return rows[0] || null;
}

async function findByContratoId(
  contratoId
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          id_pago,
          id_contrato,
          monto_pago,
          fecha_pago,
          medio_pago,
          referencia_pago,
          estado_pago,
          observaciones,
          estado,
          fecha_creacion,
          fecha_actualizacion

        FROM pago

        WHERE
          id_contrato = ?

        ORDER BY
          fecha_pago DESC,
          id_pago DESC
      `,
      [contratoId]
    );

  return rows;
}

async function findContratoById(
  contratoId
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          id_contrato,
          numero_contrato,
          monto_contrato,
          estado_contrato,
          estado

        FROM contrato

        WHERE
          id_contrato = ?

        LIMIT 1
      `,
      [contratoId]
    );

  return rows[0] || null;
}

async function findByReferencia(
  referencia
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          id_pago
        FROM pago
        WHERE referencia_pago = ?
        LIMIT 1
      `,
      [referencia]
    );

  return rows[0] || null;
}

async function create(data) {
  const [result] =
    await pool.query(
      `
        INSERT INTO pago (
          id_contrato,
          monto_pago,
          fecha_pago,
          medio_pago,
          referencia_pago,
          estado_pago,
          observaciones,
          estado
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, 1)
      `,
      [
        data.id_contrato,
        data.monto_pago,
        data.fecha_pago,
        data.medio_pago,
        data.referencia_pago,
        data.estado_pago,
        data.observaciones
      ]
    );

  return result.insertId;
}

module.exports = {
  findAll,
  findById,
  findByContratoId,
  findContratoById,
  findByReferencia,
  create
};