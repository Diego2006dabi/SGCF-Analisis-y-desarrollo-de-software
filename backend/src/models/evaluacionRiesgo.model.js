"use strict";

const {
  pool
} = require("../config/database");

async function findAll() {
  const [rows] =
    await pool.query(`
      SELECT
        er.id_evaluacion_riesgo,
        er.id_solicitud_credito,
        er.id_usuario_analista,
        er.ingresos_verificados,
        er.egresos_verificados,
        er.capacidad_pago,
        er.nivel_endeudamiento,
        er.puntaje_riesgo,
        er.nivel_riesgo,
        er.resultado_evaluacion,
        er.observaciones,
        er.fecha_evaluacion,
        er.estado,
        er.fecha_creacion,
        er.fecha_actualizacion,

        sc.numero_solicitud,
        sc.monto_solicitado,
        sc.plazo_solicitado_meses,
        sc.estado_solicitud,

        c.nombres AS cliente_nombres,
        c.apellidos AS cliente_apellidos,
        c.numero_documento AS cliente_documento,

        pc.nombre AS producto_nombre,
        pc.tasa_interes AS producto_tasa_interes

      FROM evaluacion_riesgo er

      INNER JOIN solicitud_credito sc
        ON sc.id_solicitud_credito =
           er.id_solicitud_credito

      INNER JOIN cliente c
        ON c.id_cliente =
           sc.id_cliente

      INNER JOIN producto_credito pc
        ON pc.id_producto_credito =
           sc.id_producto_credito

      ORDER BY
        er.id_evaluacion_riesgo DESC
    `);

  return rows;
}

async function findById(id) {
  const [rows] =
    await pool.query(
      `
        SELECT
          er.*,

          sc.numero_solicitud,
          sc.monto_solicitado,
          sc.plazo_solicitado_meses,
          sc.finalidad_credito,
          sc.estado_solicitud,

          c.nombres AS cliente_nombres,
          c.apellidos AS cliente_apellidos,
          c.numero_documento AS cliente_documento,
          c.ingresos_mensuales,
          c.egresos_mensuales,

          pc.nombre AS producto_nombre,
          pc.tasa_interes AS producto_tasa_interes

        FROM evaluacion_riesgo er

        INNER JOIN solicitud_credito sc
          ON sc.id_solicitud_credito =
             er.id_solicitud_credito

        INNER JOIN cliente c
          ON c.id_cliente =
             sc.id_cliente

        INNER JOIN producto_credito pc
          ON pc.id_producto_credito =
             sc.id_producto_credito

        WHERE
          er.id_evaluacion_riesgo = ?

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
          er.*,
          sc.numero_solicitud,
          sc.estado_solicitud

        FROM evaluacion_riesgo er

        INNER JOIN solicitud_credito sc
          ON sc.id_solicitud_credito =
             er.id_solicitud_credito

        WHERE
          er.id_solicitud_credito = ?

        ORDER BY
          er.id_evaluacion_riesgo DESC
      `,
      [solicitudId]
    );

  return rows;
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
        INSERT INTO evaluacion_riesgo (
          id_solicitud_credito,
          id_usuario_analista,
          ingresos_verificados,
          egresos_verificados,
          capacidad_pago,
          nivel_endeudamiento,
          puntaje_riesgo,
          nivel_riesgo,
          resultado_evaluacion,
          observaciones,
          fecha_evaluacion,
          estado
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), 1)
      `,
      [
        data.id_solicitud_credito,
        data.id_usuario_analista,
        data.ingresos_verificados,
        data.egresos_verificados,
        data.capacidad_pago,
        data.nivel_endeudamiento,
        data.puntaje_riesgo,
        data.nivel_riesgo,
        data.resultado_evaluacion,
        data.observaciones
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