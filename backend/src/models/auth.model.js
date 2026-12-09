"use strict";

const { pool } = require("../config/database");

async function findByEmail(email) {
  const [rows] = await pool.query(
    `SELECT
       u.id_usuario,
       u.id_cliente,
       u.numero_documento,
       u.tipo_documento,
       u.nombres,
       u.apellidos,
       u.correo,
       u.password_hash,
       u.estado,
       u.intentos_fallidos,
       u.bloqueado_hasta,
       u.ultimo_acceso,
       GROUP_CONCAT(DISTINCT r.nombre ORDER BY r.nombre SEPARATOR ',') AS roles
     FROM usuario u
     LEFT JOIN usuario_rol ur
       ON ur.id_usuario = u.id_usuario AND ur.estado = 1
     LEFT JOIN rol r
       ON r.id_rol = ur.id_rol AND r.estado = 1
     WHERE u.correo = ?
     GROUP BY u.id_usuario
     LIMIT 1`,
    [email]
  );

  if (!rows.length) return null;

  return {
    ...rows[0],
    roles: rows[0].roles ? rows[0].roles.split(",") : []
  };
}

async function recordFailedAttempt(userId, maxAttempts, lockMinutes) {
  await pool.query(
    `UPDATE usuario
     SET intentos_fallidos = intentos_fallidos + 1,
         bloqueado_hasta = CASE
           WHEN intentos_fallidos + 1 >= ?
             THEN DATE_ADD(NOW(), INTERVAL ? MINUTE)
           ELSE bloqueado_hasta
         END
     WHERE id_usuario = ?`,
    [maxAttempts, lockMinutes, userId]
  );
}

async function recordSuccessfulLogin(userId) {
  await pool.query(
    `UPDATE usuario
     SET intentos_fallidos = 0,
         bloqueado_hasta = NULL,
         ultimo_acceso = NOW()
     WHERE id_usuario = ?`,
    [userId]
  );
}

module.exports = {
  findByEmail,
  recordFailedAttempt,
  recordSuccessfulLogin
};
