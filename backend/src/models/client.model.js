"use strict";

const { pool } = require("../config/database");

async function getClient(clientId) {
  const [rows] = await pool.query(
    "SELECT * FROM cliente WHERE id_cliente = ? AND estado = 1 LIMIT 1",
    [clientId]
  );
  return rows[0] || null;
}

async function getAccount(clientId) {
  const [rows] = await pool.query(
    `SELECT * FROM cuenta_bancaria
     WHERE id_cliente = ? AND estado_cuenta = 'ACTIVA'
     LIMIT 1`,
    [clientId]
  );
  return rows[0] || null;
}

async function getMovements(clientId, limit = 20) {
  const [rows] = await pool.query(
    `SELECT m.*,
            od.numero_cuenta AS cuenta_destino
     FROM movimiento_cuenta m
     INNER JOIN cuenta_bancaria c ON c.id_cuenta = m.id_cuenta
     LEFT JOIN cuenta_bancaria od ON od.id_cuenta = m.id_cuenta_destino
     WHERE c.id_cliente = ?
     ORDER BY m.fecha_movimiento DESC
     LIMIT ?`,
    [clientId, Number(limit)]
  );
  return rows;
}

async function getRequests(clientId) {
  const [rows] = await pool.query(
    `SELECT sc.*, pc.nombre AS producto_nombre
     FROM solicitud_credito sc
     INNER JOIN producto_credito pc
       ON pc.id_producto_credito = sc.id_producto_credito
     WHERE sc.id_cliente = ? AND sc.estado = 1
     ORDER BY sc.fecha_solicitud DESC`,
    [clientId]
  );
  return rows;
}

async function getRequestById(clientId, requestId) {
  const [rows] = await pool.query(
    `SELECT sc.*, pc.nombre AS producto_nombre,
            er.puntaje_riesgo, er.nivel_riesgo, er.resultado_evaluacion,
            dc.decision, dc.monto_aprobado, dc.plazo_aprobado_meses,
            co.id_contrato, co.numero_contrato, co.estado_contrato
     FROM solicitud_credito sc
     INNER JOIN producto_credito pc
       ON pc.id_producto_credito = sc.id_producto_credito
     LEFT JOIN evaluacion_riesgo er
       ON er.id_solicitud_credito = sc.id_solicitud_credito AND er.estado = 1
     LEFT JOIN decision_credito dc
       ON dc.id_solicitud_credito = sc.id_solicitud_credito AND dc.estado = 1
     LEFT JOIN contrato co
       ON co.id_solicitud_credito = sc.id_solicitud_credito
     WHERE sc.id_cliente = ? AND sc.id_solicitud_credito = ? AND sc.estado = 1
     LIMIT 1`,
    [clientId, requestId]
  );

  if (!rows.length) return null;

  const [documents] = await pool.query(
    `SELECT * FROM documento_solicitud
     WHERE id_solicitud_credito = ?
     ORDER BY fecha_carga DESC`,
    [requestId]
  );

  return {
    solicitud: rows[0],
    documentos: documents
  };
}

async function getContracts(clientId) {
  const [rows] = await pool.query(
    `SELECT co.*,
            pc.nombre AS producto_nombre,
            sc.numero_solicitud,
            (
              SELECT q.id_cuota
              FROM cuota q
              WHERE q.id_contrato = co.id_contrato
                AND q.estado_cuota = 'PENDIENTE'
              ORDER BY q.numero_cuota ASC
              LIMIT 1
            ) AS proxima_cuota_id,
            (
              SELECT q.monto_cuota
              FROM cuota q
              WHERE q.id_contrato = co.id_contrato
                AND q.estado_cuota = 'PENDIENTE'
              ORDER BY q.numero_cuota ASC
              LIMIT 1
            ) AS proxima_cuota_monto,
            (
              SELECT q.fecha_vencimiento
              FROM cuota q
              WHERE q.id_contrato = co.id_contrato
                AND q.estado_cuota = 'PENDIENTE'
              ORDER BY q.numero_cuota ASC
              LIMIT 1
            ) AS proxima_cuota_fecha
     FROM contrato co
     INNER JOIN solicitud_credito sc
       ON sc.id_solicitud_credito = co.id_solicitud_credito
     INNER JOIN producto_credito pc
       ON pc.id_producto_credito = sc.id_producto_credito
     WHERE sc.id_cliente = ?
     ORDER BY co.fecha_inicio DESC`,
    [clientId]
  );
  return rows;
}

async function getDocuments(clientId) {
  const [rows] = await pool.query(
    `SELECT * FROM documento_usuario
     WHERE id_cliente = ?
     ORDER BY fecha_creacion DESC`,
    [clientId]
  );
  return rows;
}

async function getLicense(userId) {
  const [rows] = await pool.query(
    `SELECT * FROM licencia_usuario
     WHERE id_usuario = ? LIMIT 1`,
    [userId]
  );
  return rows[0] || null;
}

async function getCreditProducts() {
  const [rows] = await pool.query(
    `SELECT * FROM producto_credito
     WHERE estado = 1
     ORDER BY nombre`
  );
  return rows;
}

async function findDefaultAdvisor() {
  const [rows] = await pool.query(
    `SELECT u.id_usuario
     FROM usuario u
     INNER JOIN usuario_rol ur ON ur.id_usuario = u.id_usuario AND ur.estado = 1
     INNER JOIN rol r ON r.id_rol = ur.id_rol AND r.estado = 1
     WHERE u.estado = 1 AND r.nombre = 'ASESOR'
     ORDER BY u.id_usuario
     LIMIT 1`
  );
  return rows[0]?.id_usuario || null;
}

async function createRequest(data) {
  const [result] = await pool.query(
    `INSERT INTO solicitud_credito
     (numero_solicitud, id_cliente, id_producto_credito, id_usuario_asesor,
      monto_solicitado, plazo_solicitado_meses, finalidad_credito,
      estado_solicitud, observaciones, fecha_solicitud, estado)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'registrada', NULL, NOW(), 1)`,
    [
      data.numero,
      data.clientId,
      data.productId,
      data.advisorId,
      data.amount,
      data.term,
      data.purpose
    ]
  );
  return result.insertId;
}

async function getProductById(productId) {
  const [rows] = await pool.query(
    `SELECT * FROM producto_credito
     WHERE id_producto_credito = ? AND estado = 1 LIMIT 1`,
    [productId]
  );
  return rows[0] || null;
}

async function transfer({ clientId, destinationNumber, amount, description, reference }) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [sourceRows] = await connection.query(
      `SELECT * FROM cuenta_bancaria
       WHERE id_cliente = ? AND estado_cuenta = 'ACTIVA'
       LIMIT 1 FOR UPDATE`,
      [clientId]
    );

    if (!sourceRows.length) { await connection.rollback(); return { code: "NO_SOURCE_ACCOUNT" }; }
    const source = sourceRows[0];

    const [destinationRows] = await connection.query(
      `SELECT * FROM cuenta_bancaria
       WHERE numero_cuenta = ? AND estado_cuenta = 'ACTIVA'
       LIMIT 1 FOR UPDATE`,
      [destinationNumber]
    );

    if (!destinationRows.length) { await connection.rollback(); return { code: "NO_DESTINATION_ACCOUNT" }; }
    const destination = destinationRows[0];

    if (Number(source.id_cuenta) === Number(destination.id_cuenta)) {
      await connection.rollback();
      return { code: "SAME_ACCOUNT" };
    }

    if (Number(source.saldo_disponible) < amount) {
      await connection.rollback();
      return { code: "INSUFFICIENT_BALANCE", balance: Number(source.saldo_disponible) };
    }

    const highRisk = amount >= 5000000 || amount > Number(source.saldo_disponible) * 0.6;

    if (highRisk) {
      await connection.query(
        `INSERT INTO movimiento_cuenta
         (id_cuenta, id_cuenta_destino, naturaleza, tipo_movimiento, monto,
          descripcion, referencia, estado_movimiento, nivel_riesgo)
         VALUES (?, ?, 'SALIDA', 'TRANSFERENCIA', ?, ?, ?, 'PENDIENTE_VALIDACION', 'ALTO')`,
        [source.id_cuenta, destination.id_cuenta, amount, description, reference]
      );

      await connection.commit();
      return { code: "PENDING_REVIEW", reference };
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
      `INSERT INTO movimiento_cuenta
       (id_cuenta, id_cuenta_destino, naturaleza, tipo_movimiento, monto,
        descripcion, referencia, estado_movimiento, nivel_riesgo)
       VALUES
       (?, ?, 'SALIDA', 'TRANSFERENCIA', ?, ?, ?, 'COMPLETADA', 'BAJO'),
       (?, ?, 'ENTRADA', 'TRANSFERENCIA', ?, ?, ?, 'COMPLETADA', 'BAJO')`,
      [
        source.id_cuenta,
        destination.id_cuenta,
        amount,
        description,
        reference,
        destination.id_cuenta,
        source.id_cuenta,
        amount,
        `Transferencia recibida: ${description}`,
        reference
      ]
    );

    await connection.commit();
    return { code: "COMPLETED", reference };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function payNextQuota({ clientId, contractId, reference }) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [accountRows] = await connection.query(
      `SELECT * FROM cuenta_bancaria
       WHERE id_cliente = ? AND estado_cuenta = 'ACTIVA'
       LIMIT 1 FOR UPDATE`,
      [clientId]
    );

    if (!accountRows.length) { await connection.rollback(); return { code: "NO_ACCOUNT" }; }
    const account = accountRows[0];

    const [contractRows] = await connection.query(
      `SELECT co.id_contrato
       FROM contrato co
       INNER JOIN solicitud_credito sc ON sc.id_solicitud_credito = co.id_solicitud_credito
       WHERE co.id_contrato = ? AND sc.id_cliente = ? AND co.estado_contrato = 'ACTIVO'
       LIMIT 1`,
      [contractId, clientId]
    );

    if (!contractRows.length) { await connection.rollback(); return { code: "NO_CONTRACT" }; }

    const [quotaRows] = await connection.query(
      `SELECT * FROM cuota
       WHERE id_contrato = ? AND estado_cuota = 'PENDIENTE'
       ORDER BY numero_cuota ASC
       LIMIT 1 FOR UPDATE`,
      [contractId]
    );

    if (!quotaRows.length) { await connection.rollback(); return { code: "NO_PENDING_QUOTA" }; }
    const quota = quotaRows[0];
    const amount = Number(quota.saldo_pendiente);

    if (Number(account.saldo_disponible) < amount) {
      await connection.rollback();
      return { code: "INSUFFICIENT_BALANCE", amount };
    }

    await connection.query(
      `UPDATE cuenta_bancaria
       SET saldo_disponible = saldo_disponible - ?, saldo_total = saldo_total - ?
       WHERE id_cuenta = ?`,
      [amount, amount, account.id_cuenta]
    );

    const [paymentResult] = await connection.query(
      `INSERT INTO pago
       (id_contrato, referencia_pago, monto_pago, fecha_pago, estado_pago)
       VALUES (?, ?, ?, NOW(), 'APLICADO')`,
      [contractId, reference, amount]
    );

    await connection.query(
      `INSERT INTO aplicacion_pago
       (id_pago, id_cuota, monto_aplicado)
       VALUES (?, ?, ?)`,
      [paymentResult.insertId, quota.id_cuota, amount]
    );

    await connection.query(
      `UPDATE cuota
       SET saldo_pendiente = 0, estado_cuota = 'PAGADA', fecha_pago = NOW()
       WHERE id_cuota = ?`,
      [quota.id_cuota]
    );

    await connection.query(
      `INSERT INTO movimiento_cuenta
       (id_cuenta, naturaleza, tipo_movimiento, monto, descripcion,
        referencia, estado_movimiento, nivel_riesgo)
       VALUES (?, 'SALIDA', 'PAGO_CREDITO', ?, ?, ?, 'COMPLETADA', 'BAJO')`,
      [account.id_cuenta, amount, `Pago cuota ${quota.numero_cuota}`, reference]
    );

    await connection.commit();
    return { code: "COMPLETED", amount, quota: quota.numero_cuota, reference };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  getClient,
  getAccount,
  getMovements,
  getRequests,
  getRequestById,
  getContracts,
  getDocuments,
  getLicense,
  getCreditProducts,
  findDefaultAdvisor,
  createRequest,
  getProductById,
  transfer,
  payNextQuota
};
