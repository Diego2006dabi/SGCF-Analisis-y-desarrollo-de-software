"use strict";

const { pool } = require("../config/database");

async function audit({
  userId = null,
  action,
  entity,
  entityId = null,
  detail = null,
  ip = null,
  connection = null
}) {
  const db = connection || pool;

  try {
    await db.query(
      `INSERT INTO auditoria_operacion
       (id_usuario, accion, entidad, id_entidad, detalle, ip_origen, fecha_evento)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [
        userId,
        action,
        entity,
        entityId,
        detail ? JSON.stringify(detail) : null,
        ip
      ]
    );
  } catch (error) {
    console.error("No fue posible registrar auditoría:", error.message);
  }
}

module.exports = { audit };
