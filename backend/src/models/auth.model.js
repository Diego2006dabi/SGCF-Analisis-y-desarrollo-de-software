"use strict";

const {
  pool
} = require("../config/database");

async function findUsuarioByCorreo(
  correo
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          id_usuario,
          numero_documento,
          tipo_documento,
          nombres,
          apellidos,
          correo,
          password_hash,
          estado,
          intentos_fallidos,
          bloqueado_hasta,
          ultimo_acceso,
          fecha_creacion,
          fecha_actualizacion
        FROM usuario
        WHERE correo = ?
        LIMIT 1
      `,
      [correo]
    );

  return rows[0] || null;
}

async function findUsuarioById(
  idUsuario
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          id_usuario,
          numero_documento,
          tipo_documento,
          nombres,
          apellidos,
          correo,
          password_hash,
          estado,
          intentos_fallidos,
          bloqueado_hasta,
          ultimo_acceso,
          fecha_creacion,
          fecha_actualizacion
        FROM usuario
        WHERE id_usuario = ?
        LIMIT 1
      `,
      [idUsuario]
    );

  return rows[0] || null;
}

async function findRolesByUsuarioId(
  idUsuario
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          r.id_rol,
          r.nombre,
          r.descripcion
        FROM usuario_rol ur

        INNER JOIN rol r
          ON r.id_rol =
             ur.id_rol

        WHERE
          ur.id_usuario = ?
          AND ur.estado = 1
          AND r.estado = 1

        ORDER BY
          r.nombre ASC
      `,
      [idUsuario]
    );

  return rows;
}

async function incrementarIntentosFallidos(
  idUsuario
) {
  await pool.query(
    `
      UPDATE usuario
      SET intentos_fallidos =
        intentos_fallidos + 1
      WHERE id_usuario = ?
    `,
    [idUsuario]
  );
}

async function bloquearUsuario(
  idUsuario,
  minutos
) {
  await pool.query(
    `
      UPDATE usuario
      SET
        bloqueado_hasta =
          DATE_ADD(
            NOW(),
            INTERVAL ? MINUTE
          ),
        intentos_fallidos = 0
      WHERE id_usuario = ?
    `,
    [
      minutos,
      idUsuario
    ]
  );
}

async function limpiarIntentosFallidos(
  idUsuario
) {
  await pool.query(
    `
      UPDATE usuario
      SET
        intentos_fallidos = 0,
        bloqueado_hasta = NULL,
        ultimo_acceso = NOW()
      WHERE id_usuario = ?
    `,
    [idUsuario]
  );
}

async function actualizarPassword(
  idUsuario,
  passwordHash
) {
  await pool.query(
    `
      UPDATE usuario
      SET
        password_hash = ?,
        intentos_fallidos = 0,
        bloqueado_hasta = NULL
      WHERE id_usuario = ?
    `,
    [passwordHash, idUsuario]
  );
}

module.exports = {
  findUsuarioByCorreo,
  findUsuarioById,
  findRolesByUsuarioId,
  incrementarIntentosFallidos,
  bloquearUsuario,
  limpiarIntentosFallidos,
  actualizarPassword
};