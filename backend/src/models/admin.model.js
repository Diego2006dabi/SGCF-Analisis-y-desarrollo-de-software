"use strict";

const { pool } = require("../config/database");

async function getDashboard() {
  const [
    [clientRows],
    [requestRows],
    [portfolioRows],
    [alertRows],
    [operationRows],
    [recentRequests]
  ] = await Promise.all([
    pool.query("SELECT COUNT(*) AS total FROM cliente WHERE estado = 1"),
    pool.query(`SELECT COUNT(*) AS total FROM solicitud_credito
                WHERE estado = 1
                  AND estado_solicitud NOT IN ('rechazada','desembolsada','finalizada')`),
    pool.query(`SELECT COALESCE(SUM(q.saldo_pendiente),0) AS total
                FROM cuota q
                INNER JOIN contrato c ON c.id_contrato = q.id_contrato
                WHERE c.estado_contrato = 'ACTIVO' AND q.estado_cuota = 'PENDIENTE'`),
    pool.query(`SELECT COUNT(*) AS total FROM movimiento_cuenta
                WHERE estado_movimiento = 'PENDIENTE_VALIDACION'`),
    pool.query(`SELECT m.*, c.nombres, c.apellidos, cb.numero_cuenta
                FROM movimiento_cuenta m
                INNER JOIN cuenta_bancaria cb ON cb.id_cuenta = m.id_cuenta
                INNER JOIN cliente c ON c.id_cliente = cb.id_cliente
                ORDER BY m.fecha_movimiento DESC
                LIMIT 6`),
    pool.query(`SELECT sc.id_solicitud_credito, sc.numero_solicitud, sc.monto_solicitado,
                       sc.estado_solicitud, sc.fecha_solicitud,
                       c.nombres, c.apellidos, pc.nombre AS producto_nombre
                FROM solicitud_credito sc
                INNER JOIN cliente c ON c.id_cliente = sc.id_cliente
                INNER JOIN producto_credito pc ON pc.id_producto_credito = sc.id_producto_credito
                WHERE sc.estado = 1
                ORDER BY sc.fecha_solicitud DESC
                LIMIT 5`)
  ]);

  return {
    metrics: {
      clients: Number(clientRows[0].total),
      requests: Number(requestRows[0].total),
      portfolio: Number(portfolioRows[0].total),
      alerts: Number(alertRows[0].total)
    },
    operations: operationRows,
    recentRequests
  };
}

async function listClients() {
  const [rows] = await pool.query(
    `SELECT c.*,
            cb.numero_cuenta,
            cb.saldo_disponible,
            COUNT(DISTINCT sc.id_solicitud_credito) AS solicitudes,
            COUNT(DISTINCT co.id_contrato) AS creditos
     FROM cliente c
     LEFT JOIN cuenta_bancaria cb ON cb.id_cliente = c.id_cliente
     LEFT JOIN solicitud_credito sc ON sc.id_cliente = c.id_cliente AND sc.estado = 1
     LEFT JOIN contrato co ON co.id_solicitud_credito = sc.id_solicitud_credito
     WHERE c.estado = 1
     GROUP BY c.id_cliente, cb.id_cuenta
     ORDER BY c.nombres, c.apellidos`
  );
  return rows;
}

async function getClientDetail(clientId) {
  const [[clients], [accounts], [requests], [contracts], [movements], [documents], [evaluations]] =
    await Promise.all([
      pool.query("SELECT * FROM cliente WHERE id_cliente = ? LIMIT 1", [clientId]),
      pool.query("SELECT * FROM cuenta_bancaria WHERE id_cliente = ? LIMIT 1", [clientId]),
      pool.query(
        `SELECT sc.*, pc.nombre AS producto_nombre
         FROM solicitud_credito sc
         INNER JOIN producto_credito pc ON pc.id_producto_credito = sc.id_producto_credito
         WHERE sc.id_cliente = ? AND sc.estado = 1
         ORDER BY sc.fecha_solicitud DESC`,
        [clientId]
      ),
      pool.query(
        `SELECT co.*, sc.numero_solicitud, pc.nombre AS producto_nombre
         FROM contrato co
         INNER JOIN solicitud_credito sc ON sc.id_solicitud_credito = co.id_solicitud_credito
         INNER JOIN producto_credito pc ON pc.id_producto_credito = sc.id_producto_credito
         WHERE sc.id_cliente = ?
         ORDER BY co.fecha_inicio DESC`,
        [clientId]
      ),
      pool.query(
        `SELECT m.*
         FROM movimiento_cuenta m
         INNER JOIN cuenta_bancaria cb ON cb.id_cuenta = m.id_cuenta
         WHERE cb.id_cliente = ?
         ORDER BY m.fecha_movimiento DESC
         LIMIT 30`,
        [clientId]
      ),
      pool.query(
        `SELECT * FROM documento_usuario WHERE id_cliente = ? ORDER BY fecha_creacion DESC`,
        [clientId]
      ),
      pool.query(
        `SELECT er.*, sc.numero_solicitud
         FROM evaluacion_riesgo er
         INNER JOIN solicitud_credito sc ON sc.id_solicitud_credito = er.id_solicitud_credito
         WHERE sc.id_cliente = ? AND er.estado = 1
         ORDER BY er.fecha_evaluacion DESC`,
        [clientId]
      )
    ]);

  if (!clients.length) return null;

  return {
    cliente: clients[0],
    cuenta: accounts[0] || null,
    solicitudes: requests,
    contratos: contracts,
    movimientos: movements,
    documentos: documents,
    evaluaciones: evaluations
  };
}

async function listUsers() {
  const [rows] = await pool.query(
    `SELECT u.id_usuario, u.id_cliente, u.numero_documento, u.tipo_documento,
            u.nombres, u.apellidos, u.correo, u.estado, u.ultimo_acceso,
            GROUP_CONCAT(DISTINCT r.nombre ORDER BY r.nombre SEPARATOR ', ') AS roles,
            l.codigo_licencia, l.estado_licencia, l.fecha_vencimiento
     FROM usuario u
     LEFT JOIN usuario_rol ur ON ur.id_usuario = u.id_usuario AND ur.estado = 1
     LEFT JOIN rol r ON r.id_rol = ur.id_rol AND r.estado = 1
     LEFT JOIN licencia_usuario l ON l.id_usuario = u.id_usuario
     GROUP BY u.id_usuario, l.id_licencia
     ORDER BY u.nombres, u.apellidos`
  );
  return rows;
}

async function setUserStatus(userId, status) {
  const [result] = await pool.query(
    "UPDATE usuario SET estado = ? WHERE id_usuario = ?",
    [status, userId]
  );
  return result.affectedRows === 1;
}

async function listOperations(limit = 100) {
  const [rows] = await pool.query(
    `SELECT m.*, c.nombres, c.apellidos, cb.numero_cuenta,
            db.numero_cuenta AS numero_cuenta_destino
     FROM movimiento_cuenta m
     INNER JOIN cuenta_bancaria cb ON cb.id_cuenta = m.id_cuenta
     INNER JOIN cliente c ON c.id_cliente = cb.id_cliente
     LEFT JOIN cuenta_bancaria db ON db.id_cuenta = m.id_cuenta_destino
     ORDER BY m.fecha_movimiento DESC
     LIMIT ?`,
    [Number(limit)]
  );
  return rows;
}

async function listPortfolio() {
  const [rows] = await pool.query(
    `SELECT co.id_contrato, co.numero_contrato, co.monto_contrato, co.plazo_meses,
            co.tasa_interes, co.fecha_inicio, co.fecha_vencimiento, co.estado_contrato,
            c.nombres, c.apellidos, pc.nombre AS producto_nombre,
            COALESCE(SUM(q.saldo_pendiente),0) AS saldo_pendiente,
            SUM(CASE WHEN q.estado_cuota = 'PENDIENTE' THEN 1 ELSE 0 END) AS cuotas_pendientes
     FROM contrato co
     INNER JOIN solicitud_credito sc ON sc.id_solicitud_credito = co.id_solicitud_credito
     INNER JOIN cliente c ON c.id_cliente = sc.id_cliente
     INNER JOIN producto_credito pc ON pc.id_producto_credito = sc.id_producto_credito
     LEFT JOIN cuota q ON q.id_contrato = co.id_contrato
     GROUP BY co.id_contrato, c.id_cliente, pc.id_producto_credito
     ORDER BY co.fecha_inicio DESC`
  );
  return rows;
}

async function listSecurityAlerts() {
  const [rows] = await pool.query(
    `SELECT m.*, c.nombres, c.apellidos, cb.numero_cuenta,
            db.numero_cuenta AS numero_cuenta_destino,
            cb.saldo_disponible AS saldo_actual
     FROM movimiento_cuenta m
     INNER JOIN cuenta_bancaria cb ON cb.id_cuenta = m.id_cuenta
     INNER JOIN cliente c ON c.id_cliente = cb.id_cliente
     LEFT JOIN cuenta_bancaria db ON db.id_cuenta = m.id_cuenta_destino
     WHERE m.estado_movimiento = 'PENDIENTE_VALIDACION'
     ORDER BY m.fecha_movimiento DESC`
  );
  return rows;
}

async function resolveSecurityAlert(movementId, action) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.query(
      `SELECT * FROM movimiento_cuenta
       WHERE id_movimiento = ? AND estado_movimiento = 'PENDIENTE_VALIDACION'
       LIMIT 1 FOR UPDATE`,
      [movementId]
    );

    if (!rows.length) {
      await connection.rollback();
      return { code: "NOT_FOUND" };
    }

    const movement = rows[0];

    if (action === "RECHAZAR") {
      await connection.query(
        `UPDATE movimiento_cuenta
         SET estado_movimiento = 'RECHAZADA'
         WHERE id_movimiento = ?`,
        [movementId]
      );
      await connection.commit();
      return { code: "REJECTED", movement };
    }

    const [sourceRows] = await connection.query(
      "SELECT * FROM cuenta_bancaria WHERE id_cuenta = ? LIMIT 1 FOR UPDATE",
      [movement.id_cuenta]
    );
    const [destinationRows] = await connection.query(
      "SELECT * FROM cuenta_bancaria WHERE id_cuenta = ? LIMIT 1 FOR UPDATE",
      [movement.id_cuenta_destino]
    );

    if (!sourceRows.length || !destinationRows.length) {
      await connection.rollback();
      return { code: "ACCOUNT_NOT_FOUND" };
    }

    const source = sourceRows[0];
    const destination = destinationRows[0];
    const amount = Number(movement.monto);

    if (Number(source.saldo_disponible) < amount) {
      await connection.rollback();
      return { code: "INSUFFICIENT_BALANCE" };
    }

    await connection.query(
      `UPDATE cuenta_bancaria
       SET saldo_disponible = saldo_disponible - ?, saldo_total = saldo_total - ?
       WHERE id_cuenta = ?`,
      [amount, amount, source.id_cuenta]
    );

    await connection.query(
      `UPDATE cuenta_bancaria
       SET saldo_disponible = saldo_disponible + ?, saldo_total = saldo_total + ?
       WHERE id_cuenta = ?`,
      [amount, amount, destination.id_cuenta]
    );

    await connection.query(
      `UPDATE movimiento_cuenta
       SET estado_movimiento = 'COMPLETADA'
       WHERE id_movimiento = ?`,
      [movementId]
    );

    await connection.query(
      `INSERT INTO movimiento_cuenta
       (id_cuenta, id_cuenta_destino, naturaleza, tipo_movimiento, monto,
        descripcion, referencia, estado_movimiento, nivel_riesgo)
       VALUES (?, ?, 'ENTRADA', 'TRANSFERENCIA', ?, ?, ?, 'COMPLETADA', 'ALTO')`,
      [
        destination.id_cuenta,
        source.id_cuenta,
        amount,
        `Transferencia validada: ${movement.descripcion}`,
        movement.referencia
      ]
    );

    await connection.commit();
    return { code: "APPROVED", movement };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function listAudit(limit = 150) {
  const [rows] = await pool.query(
    `SELECT a.*, u.nombres, u.apellidos, u.correo
     FROM auditoria_operacion a
     LEFT JOIN usuario u ON u.id_usuario = a.id_usuario
     ORDER BY a.fecha_evento DESC
     LIMIT ?`,
    [Number(limit)]
  );
  return rows;
}

module.exports = {
  getDashboard,
  listClients,
  getClientDetail,
  listUsers,
  setUserStatus,
  listOperations,
  listPortfolio,
  listSecurityAlerts,
  resolveSecurityAlert,
  listAudit
};
