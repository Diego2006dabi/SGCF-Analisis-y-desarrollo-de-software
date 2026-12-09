"use strict";

const { pool } = require("../config/database");

async function listRequests() {
  const [rows] = await pool.query(
    `SELECT sc.*,
            c.nombres AS cliente_nombres,
            c.apellidos AS cliente_apellidos,
            c.correo AS cliente_correo,
            c.telefono AS cliente_telefono,
            pc.nombre AS producto_nombre,
            CONCAT(COALESCE(a.nombres,''), ' ', COALESCE(a.apellidos,'')) AS responsable,
            er.id_evaluacion_riesgo,
            er.nivel_riesgo,
            er.puntaje_riesgo,
            dc.id_decision_credito,
            dc.decision,
            co.id_contrato,
            co.numero_contrato
     FROM solicitud_credito sc
     INNER JOIN cliente c ON c.id_cliente = sc.id_cliente
     INNER JOIN producto_credito pc ON pc.id_producto_credito = sc.id_producto_credito
     LEFT JOIN usuario a ON a.id_usuario = sc.id_usuario_asesor
     LEFT JOIN evaluacion_riesgo er ON er.id_solicitud_credito = sc.id_solicitud_credito AND er.estado = 1
     LEFT JOIN decision_credito dc ON dc.id_solicitud_credito = sc.id_solicitud_credito AND dc.estado = 1
     LEFT JOIN contrato co ON co.id_solicitud_credito = sc.id_solicitud_credito
     WHERE sc.estado = 1
     ORDER BY sc.fecha_solicitud DESC`
  );
  return rows;
}

async function getRequest(requestId) {
  const [rows] = await pool.query(
    `SELECT sc.*,
            c.tipo_documento, c.numero_documento,
            c.nombres AS cliente_nombres, c.apellidos AS cliente_apellidos,
            c.correo AS cliente_correo, c.telefono AS cliente_telefono,
            c.actividad_economica, c.ingresos_mensuales, c.egresos_mensuales,
            pc.nombre AS producto_nombre, pc.descripcion AS producto_descripcion,
            pc.tasa_interes, pc.monto_minimo, pc.monto_maximo,
            CONCAT(COALESCE(a.nombres,''), ' ', COALESCE(a.apellidos,'')) AS responsable,
            er.id_evaluacion_riesgo, er.ingresos_verificados, er.egresos_verificados,
            er.capacidad_pago, er.nivel_endeudamiento, er.puntaje_riesgo,
            er.nivel_riesgo, er.resultado_evaluacion, er.observaciones AS evaluacion_observaciones,
            er.fecha_evaluacion,
            dc.id_decision_credito, dc.decision, dc.monto_aprobado,
            dc.plazo_aprobado_meses, dc.motivo AS decision_motivo, dc.fecha_decision,
            co.id_contrato, co.numero_contrato, co.estado_contrato
     FROM solicitud_credito sc
     INNER JOIN cliente c ON c.id_cliente = sc.id_cliente
     INNER JOIN producto_credito pc ON pc.id_producto_credito = sc.id_producto_credito
     LEFT JOIN usuario a ON a.id_usuario = sc.id_usuario_asesor
     LEFT JOIN evaluacion_riesgo er ON er.id_solicitud_credito = sc.id_solicitud_credito AND er.estado = 1
     LEFT JOIN decision_credito dc ON dc.id_solicitud_credito = sc.id_solicitud_credito AND dc.estado = 1
     LEFT JOIN contrato co ON co.id_solicitud_credito = sc.id_solicitud_credito
     WHERE sc.id_solicitud_credito = ? AND sc.estado = 1
     LIMIT 1`,
    [requestId]
  );

  if (!rows.length) return null;

  const [[requestDocuments], [clientDocuments], [products], [previousRequests]] = await Promise.all([
    pool.query(
      `SELECT * FROM documento_solicitud
       WHERE id_solicitud_credito = ? ORDER BY fecha_carga DESC`,
      [requestId]
    ),
    pool.query(
      `SELECT * FROM documento_usuario
       WHERE id_cliente = ? ORDER BY fecha_creacion DESC`,
      [rows[0].id_cliente]
    ),
    pool.query(
      `SELECT cb.*, co.id_contrato, co.numero_contrato, co.estado_contrato
       FROM cliente c
       LEFT JOIN cuenta_bancaria cb ON cb.id_cliente = c.id_cliente
       LEFT JOIN solicitud_credito sc2 ON sc2.id_cliente = c.id_cliente
       LEFT JOIN contrato co ON co.id_solicitud_credito = sc2.id_solicitud_credito
       WHERE c.id_cliente = ?`,
      [rows[0].id_cliente]
    ),
    pool.query(
      `SELECT id_solicitud_credito, numero_solicitud, estado_solicitud
       FROM solicitud_credito
       WHERE id_cliente = ? AND id_solicitud_credito <> ? AND estado = 1`,
      [rows[0].id_cliente, requestId]
    )
  ]);

  return {
    solicitud: rows[0],
    documentosSolicitud: requestDocuments,
    documentosCliente: clientDocuments,
    productosExistentes: products,
    solicitudesPrevias: previousRequests
  };
}

async function internalUsers() {
  const [rows] = await pool.query(
    `SELECT u.id_usuario, u.nombres, u.apellidos,
            GROUP_CONCAT(DISTINCT r.nombre ORDER BY r.nombre SEPARATOR ',') AS roles
     FROM usuario u
     INNER JOIN usuario_rol ur ON ur.id_usuario = u.id_usuario AND ur.estado = 1
     INNER JOIN rol r ON r.id_rol = ur.id_rol AND r.estado = 1
     WHERE u.estado = 1 AND u.id_cliente IS NULL
     GROUP BY u.id_usuario
     ORDER BY u.nombres, u.apellidos`
  );
  return rows;
}

async function reassign(requestId, userId) {
  const [result] = await pool.query(
    `UPDATE solicitud_credito
     SET id_usuario_asesor = ?
     WHERE id_solicitud_credito = ? AND estado = 1`,
    [userId, requestId]
  );
  return result.affectedRows === 1;
}

async function requestInformation(requestId, note) {
  const [result] = await pool.query(
    `UPDATE solicitud_credito
     SET estado_solicitud = 'documentacion',
         observaciones = CONCAT_WS('\n', NULLIF(observaciones,''), ?)
     WHERE id_solicitud_credito = ? AND estado = 1`,
    [note, requestId]
  );
  return result.affectedRows === 1;
}

async function createEvaluationAndAdvance(data) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [existing] = await connection.query(
      `SELECT id_evaluacion_riesgo FROM evaluacion_riesgo
       WHERE id_solicitud_credito = ? AND estado = 1 LIMIT 1 FOR UPDATE`,
      [data.requestId]
    );

    if (existing.length) {
      await connection.rollback();
      return { code: "EXISTS", id: existing[0].id_evaluacion_riesgo };
    }

    const [result] = await connection.query(
      `INSERT INTO evaluacion_riesgo
       (id_solicitud_credito, id_usuario_analista, ingresos_verificados,
        egresos_verificados, capacidad_pago, nivel_endeudamiento,
        puntaje_riesgo, nivel_riesgo, resultado_evaluacion, observaciones,
        fecha_evaluacion, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), 1)`,
      [
        data.requestId,
        data.analystId,
        data.income,
        data.expenses,
        data.capacity,
        data.debtRatio,
        data.score,
        data.risk,
        data.result,
        data.observations || null
      ]
    );

    await connection.query(
      `UPDATE solicitud_credito
       SET estado_solicitud = 'pendiente_decision'
       WHERE id_solicitud_credito = ?`,
      [data.requestId]
    );

    await connection.commit();
    return { code: "CREATED", id: result.insertId };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function pendingDecisions() {
  const [rows] = await pool.query(
    `SELECT sc.id_solicitud_credito, sc.numero_solicitud, sc.monto_solicitado,
            sc.plazo_solicitado_meses, sc.estado_solicitud,
            c.nombres AS cliente_nombres, c.apellidos AS cliente_apellidos,
            pc.nombre AS producto_nombre,
            er.puntaje_riesgo, er.nivel_riesgo, er.resultado_evaluacion,
            er.capacidad_pago, er.nivel_endeudamiento
     FROM solicitud_credito sc
     INNER JOIN cliente c ON c.id_cliente = sc.id_cliente
     INNER JOIN producto_credito pc ON pc.id_producto_credito = sc.id_producto_credito
     INNER JOIN evaluacion_riesgo er ON er.id_solicitud_credito = sc.id_solicitud_credito AND er.estado = 1
     LEFT JOIN decision_credito dc ON dc.id_solicitud_credito = sc.id_solicitud_credito AND dc.estado = 1
     WHERE dc.id_decision_credito IS NULL
       AND sc.estado_solicitud = 'pendiente_decision'
       AND sc.estado = 1
     ORDER BY er.fecha_evaluacion DESC`
  );
  return rows;
}

async function decide(data) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [existing] = await connection.query(
      `SELECT id_decision_credito FROM decision_credito
       WHERE id_solicitud_credito = ? AND estado = 1 LIMIT 1 FOR UPDATE`,
      [data.requestId]
    );
    if (existing.length) {
      await connection.rollback();
      return { code: "EXISTS" };
    }

    const [result] = await connection.query(
      `INSERT INTO decision_credito
       (id_solicitud_credito, id_usuario_aprobador, decision,
        monto_aprobado, plazo_aprobado_meses, motivo, fecha_decision, estado)
       VALUES (?, ?, ?, ?, ?, ?, NOW(), 1)`,
      [
        data.requestId,
        data.approverId,
        data.decision,
        data.amount,
        data.term,
        data.reason || null
      ]
    );

    const status = data.decision === "RECHAZADA" ? "rechazada" : "aprobada";
    await connection.query(
      `UPDATE solicitud_credito SET estado_solicitud = ? WHERE id_solicitud_credito = ?`,
      [status, data.requestId]
    );

    await connection.commit();
    return { code: "CREATED", id: result.insertId, status };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function pendingFormalization() {
  const [rows] = await pool.query(
    `SELECT sc.id_solicitud_credito, sc.numero_solicitud, sc.id_cliente,
            c.nombres AS cliente_nombres, c.apellidos AS cliente_apellidos,
            pc.nombre AS producto_nombre, pc.tasa_interes,
            dc.decision, dc.monto_aprobado, dc.plazo_aprobado_meses, dc.fecha_decision
     FROM solicitud_credito sc
     INNER JOIN cliente c ON c.id_cliente = sc.id_cliente
     INNER JOIN producto_credito pc ON pc.id_producto_credito = sc.id_producto_credito
     INNER JOIN decision_credito dc ON dc.id_solicitud_credito = sc.id_solicitud_credito AND dc.estado = 1
     LEFT JOIN contrato co ON co.id_solicitud_credito = sc.id_solicitud_credito
     WHERE dc.decision IN ('APROBADA','APROBADA_CONDICIONADA')
       AND co.id_contrato IS NULL
       AND sc.estado_solicitud = 'aprobada'
       AND sc.estado = 1
     ORDER BY dc.fecha_decision ASC`
  );
  return rows;
}

async function formalizeAndDisburse(data) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [requestRows] = await connection.query(
      `SELECT sc.id_solicitud_credito, sc.id_cliente, pc.tasa_interes,
              dc.monto_aprobado, dc.plazo_aprobado_meses, dc.decision
       FROM solicitud_credito sc
       INNER JOIN producto_credito pc ON pc.id_producto_credito = sc.id_producto_credito
       INNER JOIN decision_credito dc ON dc.id_solicitud_credito = sc.id_solicitud_credito AND dc.estado = 1
       LEFT JOIN contrato co ON co.id_solicitud_credito = sc.id_solicitud_credito
       WHERE sc.id_solicitud_credito = ?
         AND dc.decision IN ('APROBADA','APROBADA_CONDICIONADA')
         AND co.id_contrato IS NULL
       LIMIT 1 FOR UPDATE`,
      [data.requestId]
    );

    if (!requestRows.length) {
      await connection.rollback();
      return { code: "NOT_AVAILABLE" };
    }

    const request = requestRows[0];
    const amount = Number(request.monto_aprobado);
    const term = Number(request.plazo_aprobado_meses);
    const rate = Number(request.tasa_interes);

    const [accountRows] = await connection.query(
      `SELECT * FROM cuenta_bancaria
       WHERE id_cliente = ? LIMIT 1 FOR UPDATE`,
      [request.id_cliente]
    );

    let accountId;
    if (accountRows.length) {
      accountId = accountRows[0].id_cuenta;
    } else {
      const accountNumber = `4582${String(request.id_cliente).padStart(6, "0")}`;
      const [accountResult] = await connection.query(
        `INSERT INTO cuenta_bancaria
         (id_cliente, numero_cuenta, tipo_cuenta, saldo_disponible, saldo_total,
          estado_cuenta, fecha_apertura)
         VALUES (?, ?, 'Cuenta de desembolso', 0, 0, 'ACTIVA', CURDATE())`,
        [request.id_cliente, accountNumber]
      );
      accountId = accountResult.insertId;
    }

    const contractNumber = `CON-${new Date().getFullYear()}-${String(data.requestId).padStart(6, "0")}`;
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + term);

    const [contractResult] = await connection.query(
      `INSERT INTO contrato
       (id_solicitud_credito, numero_contrato, monto_contrato, plazo_meses,
        tasa_interes, fecha_inicio, fecha_vencimiento, estado_contrato)
       VALUES (?, ?, ?, ?, ?, CURDATE(), ?, 'ACTIVO')`,
      [data.requestId, contractNumber, amount, term, rate, endDate.toISOString().slice(0, 10)]
    );

    const contractId = contractResult.insertId;
    const payment = rate > 0
      ? amount * rate / (1 - Math.pow(1 + rate, -term))
      : amount / term;

    let balance = amount;
    for (let installment = 1; installment <= term; installment += 1) {
      const interest = balance * rate;
      const capital = installment === term ? balance : Math.max(payment - interest, 0);
      const total = capital + interest;
      balance = Math.max(balance - capital, 0);
      const dueDate = new Date();
      dueDate.setMonth(dueDate.getMonth() + installment);

      await connection.query(
        `INSERT INTO cuota
         (id_contrato, numero_cuota, fecha_vencimiento, capital, interes,
          monto_cuota, saldo_pendiente, estado_cuota)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDIENTE')`,
        [
          contractId,
          installment,
          dueDate.toISOString().slice(0, 10),
          Number(capital.toFixed(2)),
          Number(interest.toFixed(2)),
          Number(total.toFixed(2)),
          Number(total.toFixed(2))
        ]
      );
    }

    await connection.query(
      `UPDATE cuenta_bancaria
       SET saldo_disponible = saldo_disponible + ?, saldo_total = saldo_total + ?
       WHERE id_cuenta = ?`,
      [amount, amount, accountId]
    );

    const reference = `DES-${Date.now()}-${data.requestId}`;
    await connection.query(
      `INSERT INTO movimiento_cuenta
       (id_cuenta, naturaleza, tipo_movimiento, monto, descripcion,
        referencia, estado_movimiento, nivel_riesgo)
       VALUES (?, 'ENTRADA', 'DESEMBOLSO', ?, ?, ?, 'COMPLETADA', 'BAJO')`,
      [accountId, amount, `Desembolso ${contractNumber}`, reference]
    );

    await connection.query(
      `UPDATE solicitud_credito
       SET estado_solicitud = 'desembolsada'
       WHERE id_solicitud_credito = ?`,
      [data.requestId]
    );

    await connection.commit();
    return { code: "COMPLETED", contractId, contractNumber, accountId, amount };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  listRequests,
  getRequest,
  internalUsers,
  reassign,
  requestInformation,
  createEvaluationAndAdvance,
  pendingDecisions,
  decide,
  pendingFormalization,
  formalizeAndDisburse
};
