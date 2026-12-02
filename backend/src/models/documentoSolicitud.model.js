"use strict";

const {
  pool
} = require("../config/database");

async function findAll() {
  const [rows] =
    await pool.query(`
      SELECT
        ds.id_documento_solicitud,
        ds.id_solicitud_credito,
        ds.tipo_documento,
        ds.nombre_archivo,
        ds.ruta_archivo,
        ds.tipo_mime,
        ds.tamano_bytes,
        ds.hash_archivo,
        ds.estado_validacion,
        ds.observaciones,
        ds.fecha_carga,
        ds.estado,
        ds.fecha_creacion,
        ds.fecha_actualizacion,

        sc.numero_solicitud,
        sc.estado_solicitud

      FROM documento_solicitud ds

      INNER JOIN solicitud_credito sc
        ON sc.id_solicitud_credito =
           ds.id_solicitud_credito

      ORDER BY
        ds.id_documento_solicitud DESC
    `);

  return rows;
}

async function findById(id) {
  const [rows] =
    await pool.query(
      `
        SELECT
          ds.id_documento_solicitud,
          ds.id_solicitud_credito,
          ds.tipo_documento,
          ds.nombre_archivo,
          ds.ruta_archivo,
          ds.tipo_mime,
          ds.tamano_bytes,
          ds.hash_archivo,
          ds.estado_validacion,
          ds.observaciones,
          ds.fecha_carga,
          ds.estado,
          ds.fecha_creacion,
          ds.fecha_actualizacion,

          sc.numero_solicitud,
          sc.estado_solicitud

        FROM documento_solicitud ds

        INNER JOIN solicitud_credito sc
          ON sc.id_solicitud_credito =
             ds.id_solicitud_credito

        WHERE
          ds.id_documento_solicitud = ?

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
          id_documento_solicitud,
          id_solicitud_credito,
          tipo_documento,
          nombre_archivo,
          ruta_archivo,
          tipo_mime,
          tamano_bytes,
          hash_archivo,
          estado_validacion,
          observaciones,
          fecha_carga,
          estado,
          fecha_creacion,
          fecha_actualizacion

        FROM documento_solicitud

        WHERE
          id_solicitud_credito = ?

        ORDER BY
          id_documento_solicitud DESC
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

module.exports = {
  findAll,
  findById,
  findBySolicitudId,
  solicitudExists
};