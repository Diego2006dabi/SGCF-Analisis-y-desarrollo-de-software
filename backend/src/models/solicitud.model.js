"use strict";

const {
  pool
} = require("../config/database");

async function findAll() {
  const [rows] =
    await pool.query(`
      SELECT
        sc.id_solicitud_credito,
        sc.numero_solicitud,
        sc.id_cliente,
        sc.id_producto_credito,
        sc.id_usuario_asesor,
        sc.monto_solicitado,
        sc.plazo_solicitado_meses,
        sc.finalidad_credito,
        sc.estado_solicitud,
        sc.observaciones,
        sc.fecha_solicitud,
        sc.estado,
        sc.fecha_creacion,
        sc.fecha_actualizacion,

        c.tipo_documento,
        c.numero_documento,
        c.nombres AS cliente_nombres,
        c.apellidos AS cliente_apellidos,
        c.correo AS cliente_correo,
        c.telefono AS cliente_telefono,
        c.actividad_economica,
        c.ingresos_mensuales,
        c.egresos_mensuales,

        pc.nombre AS producto_nombre,
        pc.descripcion AS producto_descripcion,
        pc.monto_minimo AS producto_monto_minimo,
        pc.monto_maximo AS producto_monto_maximo,
        pc.tasa_interes AS producto_tasa_interes,
        pc.plazo_minimo_meses AS producto_plazo_minimo_meses,
        pc.plazo_maximo_meses AS producto_plazo_maximo_meses

      FROM solicitud_credito sc

      INNER JOIN cliente c
        ON c.id_cliente = sc.id_cliente

      INNER JOIN producto_credito pc
        ON pc.id_producto_credito =
           sc.id_producto_credito

      ORDER BY
        sc.id_solicitud_credito DESC
    `);

  return rows;
}

async function findById(id) {
  const [rows] =
    await pool.query(
      `
        SELECT
          sc.*,

          c.tipo_documento,
          c.numero_documento,
          c.nombres AS cliente_nombres,
          c.apellidos AS cliente_apellidos,
          c.fecha_nacimiento,
          c.correo AS cliente_correo,
          c.telefono AS cliente_telefono,
          c.direccion AS cliente_direccion,
          c.actividad_economica,
          c.ingresos_mensuales,
          c.egresos_mensuales,

          pc.nombre AS producto_nombre,
          pc.descripcion AS producto_descripcion,
          pc.monto_minimo AS producto_monto_minimo,
          pc.monto_maximo AS producto_monto_maximo,
          pc.tasa_interes AS producto_tasa_interes,
          pc.plazo_minimo_meses AS producto_plazo_minimo_meses,
          pc.plazo_maximo_meses AS producto_plazo_maximo_meses

        FROM solicitud_credito sc

        INNER JOIN cliente c
          ON c.id_cliente = sc.id_cliente

        INNER JOIN producto_credito pc
          ON pc.id_producto_credito =
             sc.id_producto_credito

        WHERE
          sc.id_solicitud_credito = ?

        LIMIT 1
      `,
      [id]
    );

  return rows[0] || null;
}

async function findByClienteId(
  clienteId
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          sc.*,

          c.nombres AS cliente_nombres,
          c.apellidos AS cliente_apellidos,

          pc.nombre AS producto_nombre,
          pc.descripcion AS producto_descripcion,
          pc.tasa_interes AS producto_tasa_interes

        FROM solicitud_credito sc

        INNER JOIN cliente c
          ON c.id_cliente = sc.id_cliente

        INNER JOIN producto_credito pc
          ON pc.id_producto_credito =
             sc.id_producto_credito

        WHERE
          sc.id_cliente = ?

        ORDER BY
          sc.id_solicitud_credito DESC
      `,
      [clienteId]
    );

  return rows;
}

async function findClienteById(id) {
  const [rows] =
    await pool.query(
      `
        SELECT
          id_cliente,
          estado
        FROM cliente
        WHERE id_cliente = ?
        LIMIT 1
      `,
      [id]
    );

  return rows[0] || null;
}

async function findProductoById(id) {
  const [rows] =
    await pool.query(
      `
        SELECT
          id_producto_credito,
          nombre,
          monto_minimo,
          monto_maximo,
          plazo_minimo_meses,
          plazo_maximo_meses,
          estado
        FROM producto_credito
        WHERE id_producto_credito = ?
        LIMIT 1
      `,
      [id]
    );

  return rows[0] || null;
}

async function findUsuarioById(id) {
  const [rows] =
    await pool.query(
      `
        SELECT id_usuario
        FROM usuario
        WHERE id_usuario = ?
        LIMIT 1
      `,
      [id]
    );

  return rows[0] || null;
}

async function create(data) {
  const [result] =
    await pool.query(
      `
        INSERT INTO solicitud_credito (
          numero_solicitud,
          id_cliente,
          id_producto_credito,
          id_usuario_asesor,
          monto_solicitado,
          plazo_solicitado_meses,
          finalidad_credito,
          estado_solicitud,
          observaciones,
          estado
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        data.numero_solicitud,
        data.id_cliente,
        data.id_producto_credito,
        data.id_usuario_asesor,
        data.monto_solicitado,
        data.plazo_solicitado_meses,
        data.finalidad_credito,
        data.estado_solicitud,
        data.observaciones,
        1
      ]
    );

  return result.insertId;
}

module.exports = {
  findAll,
  findById,
  findByClienteId,
  findClienteById,
  findProductoById,
  findUsuarioById,
  create
};