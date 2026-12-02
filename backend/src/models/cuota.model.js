"use strict";

const {
  pool
} = require("../config/database");

async function findAll() {
  const [rows] =
    await pool.query(`
      SELECT
        cu.id_cuota,
        cu.id_contrato,
        cu.numero_cuota,
        cu.valor_cuota,
        cu.fecha_vencimiento,
        cu.saldo_pendiente,
        cu.estado_cuota,
        cu.fecha_pago,
        cu.estado,
        cu.fecha_creacion,
        cu.fecha_actualizacion,

        co.numero_contrato,
        co.monto_contrato,
        co.plazo_meses,
        co.tasa_interes,
        co.estado_contrato,

        sc.numero_solicitud,

        cl.nombres AS cliente_nombres,
        cl.apellidos AS cliente_apellidos

      FROM cuota cu

      INNER JOIN contrato co
        ON co.id_contrato =
           cu.id_contrato

      INNER JOIN solicitud_credito sc
        ON sc.id_solicitud_credito =
           co.id_solicitud_credito

      INNER JOIN cliente cl
        ON cl.id_cliente =
           sc.id_cliente

      ORDER BY
        cu.id_contrato DESC,
        cu.numero_cuota ASC
    `);

  return rows;
}

async function findById(id) {
  const [rows] =
    await pool.query(
      `
        SELECT
          cu.*,

          co.numero_contrato,
          co.monto_contrato,
          co.plazo_meses,
          co.tasa_interes,
          co.fecha_inicio,
          co.fecha_vencimiento AS contrato_fecha_vencimiento,
          co.estado_contrato,

          sc.numero_solicitud,

          cl.nombres AS cliente_nombres,
          cl.apellidos AS cliente_apellidos,
          cl.numero_documento AS cliente_documento

        FROM cuota cu

        INNER JOIN contrato co
          ON co.id_contrato =
             cu.id_contrato

        INNER JOIN solicitud_credito sc
          ON sc.id_solicitud_credito =
             co.id_solicitud_credito

        INNER JOIN cliente cl
          ON cl.id_cliente =
             sc.id_cliente

        WHERE
          cu.id_cuota = ?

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
          id_cuota,
          id_contrato,
          numero_cuota,
          valor_cuota,
          fecha_vencimiento,
          saldo_pendiente,
          estado_cuota,
          fecha_pago,
          estado,
          fecha_creacion,
          fecha_actualizacion

        FROM cuota

        WHERE
          id_contrato = ?

        ORDER BY
          numero_cuota ASC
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
          plazo_meses,
          tasa_interes,
          fecha_inicio,
          fecha_vencimiento,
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

async function findByContratoAndNumero(
  contratoId,
  numeroCuota
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          id_cuota
        FROM cuota
        WHERE id_contrato = ?
          AND numero_cuota = ?
        LIMIT 1
      `,
      [
        contratoId,
        numeroCuota
      ]
    );

  return rows[0] || null;
}

async function create(data) {
  const [result] =
    await pool.query(
      `
        INSERT INTO cuota (
          id_contrato,
          numero_cuota,
          valor_cuota,
          fecha_vencimiento,
          saldo_pendiente,
          estado_cuota,
          fecha_pago,
          estado
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, 1)
      `,
      [
        data.id_contrato,
        data.numero_cuota,
        data.valor_cuota,
        data.fecha_vencimiento,
        data.saldo_pendiente,
        data.estado_cuota,
        data.fecha_pago
      ]
    );

  return result.insertId;
}

module.exports = {
  findAll,
  findById,
  findByContratoId,
  findContratoById,
  findByContratoAndNumero,
  create
};