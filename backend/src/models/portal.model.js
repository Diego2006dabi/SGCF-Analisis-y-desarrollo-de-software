"use strict";

const { pool } = require("../config/database");

async function getUsuarioPortal(idUsuario) {
  const [rows] = await pool.query(`
    SELECT u.id_usuario, u.id_cliente, u.nombres, u.apellidos, u.correo,
           u.numero_documento, u.tipo_documento, u.ultimo_acceso,
           c.telefono, c.direccion, c.actividad_economica,
           c.ingresos_mensuales, c.egresos_mensuales
    FROM usuario u
    LEFT JOIN cliente c ON c.id_cliente = u.id_cliente
    WHERE u.id_usuario = ?
    LIMIT 1
  `, [idUsuario]);
  return rows[0] || null;
}

async function getRoles(idUsuario) {
  const [rows] = await pool.query(`
    SELECT r.nombre
    FROM usuario_rol ur
    JOIN rol r ON r.id_rol = ur.id_rol
    WHERE ur.id_usuario = ? AND ur.estado = 1 AND r.estado = 1
    ORDER BY r.nombre
  `, [idUsuario]);
  return rows.map((row) => row.nombre);
}

async function getCuentaByCliente(idCliente, connection = pool) {
  const [rows] = await connection.query(`
    SELECT id_cuenta, numero_cuenta, tipo_cuenta, saldo_disponible,
           saldo_total, estado_cuenta, fecha_apertura
    FROM cuenta_bancaria
    WHERE id_cliente = ? AND estado = 1
    LIMIT 1
  `, [idCliente]);
  return rows[0] || null;
}

async function getMovimientos(idCuenta, limit = 20) {
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const [rows] = await pool.query(`
    SELECT id_movimiento, tipo_movimiento, naturaleza, descripcion, monto,
           saldo_resultante, estado_movimiento, referencia, fecha_movimiento
    FROM movimiento_cuenta
    WHERE id_cuenta = ? AND estado = 1
    ORDER BY fecha_movimiento DESC, id_movimiento DESC
    LIMIT ${safeLimit}
  `, [idCuenta]);
  return rows;
}

async function getLicencia(idUsuario) {
  const [rows] = await pool.query(`
    SELECT id_licencia, codigo_licencia, tipo_licencia, estado_licencia,
           fecha_inicio, fecha_vencimiento, imagen_url, observaciones
    FROM licencia_usuario
    WHERE id_usuario = ? AND estado = 1
    ORDER BY id_licencia DESC
    LIMIT 1
  `, [idUsuario]);
  return rows[0] || null;
}

async function getDocumentos(idUsuario) {
  const [rows] = await pool.query(`
    SELECT id_documento_usuario, categoria, nombre, descripcion, archivo_url,
           imagen_referencia_url, estado_validacion, fecha_emision, fecha_vencimiento
    FROM documento_usuario
    WHERE id_usuario = ? AND estado = 1
    ORDER BY categoria, id_documento_usuario
  `, [idUsuario]);
  return rows;
}

async function getSolicitudes(idCliente) {
  if (!idCliente) return [];
  const [rows] = await pool.query(`
    SELECT s.id_solicitud_credito, s.numero_solicitud, p.nombre AS producto,
           s.monto_solicitado, s.plazo_solicitado_meses, s.estado_solicitud,
           s.fecha_solicitud
    FROM solicitud_credito s
    JOIN producto_credito p ON p.id_producto_credito = s.id_producto_credito
    WHERE s.id_cliente = ? AND s.estado = 1
    ORDER BY s.fecha_solicitud DESC
  `, [idCliente]);
  return rows;
}

async function getProximoPago(idCliente) {
  if (!idCliente) return null;
  const [rows] = await pool.query(`
    SELECT cu.id_cuota, cu.numero_cuota, cu.valor_cuota, cu.saldo_pendiente,
           cu.fecha_vencimiento, co.numero_contrato
    FROM cuota cu
    JOIN contrato co ON co.id_contrato = cu.id_contrato
    JOIN solicitud_credito s ON s.id_solicitud_credito = co.id_solicitud_credito
    WHERE s.id_cliente = ?
      AND cu.estado = 1
      AND cu.saldo_pendiente > 0
    ORDER BY cu.fecha_vencimiento ASC
    LIMIT 1
  `, [idCliente]);
  return rows[0] || null;
}

async function getProductosActivos(idCliente) {
  if (!idCliente) return [];
  const products = [];
  const cuenta = await getCuentaByCliente(idCliente);
  if (cuenta) products.push({ tipo: "cuenta", nombre: cuenta.tipo_cuenta, estado: cuenta.estado_cuenta });

  const [creditos] = await pool.query(`
    SELECT co.numero_contrato, co.estado_contrato, pc.nombre
    FROM contrato co
    JOIN solicitud_credito s ON s.id_solicitud_credito = co.id_solicitud_credito
    JOIN producto_credito pc ON pc.id_producto_credito = s.id_producto_credito
    WHERE s.id_cliente = ? AND co.estado = 1
    ORDER BY co.id_contrato DESC
  `, [idCliente]);
  creditos.forEach((item) => products.push({ tipo: "prestamo", nombre: item.nombre, estado: item.estado_contrato }));
  return products;
}

async function getCuentasDestino(idCuentaOrigen) {
  const [rows] = await pool.query(`
    SELECT cb.id_cuenta, cb.numero_cuenta, cb.tipo_cuenta,
           c.nombres, c.apellidos
    FROM cuenta_bancaria cb
    JOIN cliente c ON c.id_cliente = cb.id_cliente
    WHERE cb.estado = 1 AND cb.estado_cuenta = 'ACTIVA' AND cb.id_cuenta <> ?
    ORDER BY c.nombres, c.apellidos
  `, [idCuentaOrigen]);
  return rows;
}

async function transferir({ idCliente, idCuentaDestino, monto, concepto }) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const origen = await getCuentaByCliente(idCliente, connection);
    if (!origen) throw Object.assign(new Error("No tienes una cuenta activa."), { status: 404 });

    const [destinoRows] = await connection.query(`
      SELECT id_cuenta, saldo_disponible, saldo_total
      FROM cuenta_bancaria
      WHERE id_cuenta = ? AND estado = 1 AND estado_cuenta = 'ACTIVA'
      FOR UPDATE
    `, [idCuentaDestino]);
    const destino = destinoRows[0];
    if (!destino) throw Object.assign(new Error("La cuenta destino no está disponible."), { status: 404 });
    if (Number(origen.id_cuenta) === Number(destino.id_cuenta)) {
      throw Object.assign(new Error("No puedes transferir a la misma cuenta."), { status: 400 });
    }

    const [origenLockRows] = await connection.query(`
      SELECT saldo_disponible, saldo_total
      FROM cuenta_bancaria WHERE id_cuenta = ? FOR UPDATE
    `, [origen.id_cuenta]);
    const origenLock = origenLockRows[0];
    const amount = Number(monto);
    if (!Number.isFinite(amount) || amount <= 0) throw Object.assign(new Error("El monto debe ser mayor a cero."), { status: 400 });
    if (Number(origenLock.saldo_disponible) < amount) throw Object.assign(new Error("Saldo insuficiente."), { status: 400 });

    const saldoOrigen = Number(origenLock.saldo_disponible) - amount;
    const saldoDestino = Number(destino.saldo_disponible) + amount;
    await connection.query(`UPDATE cuenta_bancaria SET saldo_disponible=?, saldo_total=? WHERE id_cuenta=?`, [saldoOrigen, saldoOrigen, origen.id_cuenta]);
    await connection.query(`UPDATE cuenta_bancaria SET saldo_disponible=?, saldo_total=? WHERE id_cuenta=?`, [saldoDestino, saldoDestino, destino.id_cuenta]);

    const baseRef = `TRF-${Date.now()}-${Math.floor(Math.random()*10000)}`;
    await connection.query(`
      INSERT INTO movimiento_cuenta
      (id_cuenta,id_cuenta_contraparte,tipo_movimiento,naturaleza,descripcion,monto,saldo_resultante,estado_movimiento,referencia)
      VALUES (?,?,?,?,?,?,?,?,?)
    `, [origen.id_cuenta,destino.id_cuenta,"TRANSFERENCIA","SALIDA",concepto || "Transferencia enviada",amount,saldoOrigen,"COMPLETADO",`${baseRef}-S`]);
    await connection.query(`
      INSERT INTO movimiento_cuenta
      (id_cuenta,id_cuenta_contraparte,tipo_movimiento,naturaleza,descripcion,monto,saldo_resultante,estado_movimiento,referencia)
      VALUES (?,?,?,?,?,?,?,?,?)
    `, [destino.id_cuenta,origen.id_cuenta,"TRANSFERENCIA","ENTRADA",concepto || "Transferencia recibida",amount,saldoDestino,"COMPLETADO",`${baseRef}-E`]);

    await connection.commit();
    return { referencia: baseRef, saldoDisponible: saldoOrigen };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function crearSoporte({ idUsuario, asunto, mensaje, canalPreferido }) {
  const [result] = await pool.query(`
    INSERT INTO solicitud_soporte (id_usuario, asunto, mensaje, canal_preferido)
    VALUES (?, ?, ?, ?)
  `, [idUsuario, asunto, mensaje, canalPreferido || "SGCF"]);
  return { id_solicitud_soporte: result.insertId, estado_soporte: "ABIERTA" };
}

async function getAdminResumen() {
  const [[clientes]] = await pool.query(`SELECT COUNT(*) total FROM cliente WHERE estado=1`);
  const [[usuarios]] = await pool.query(`SELECT COUNT(*) total FROM usuario WHERE estado=1`);
  const [[solicitudes]] = await pool.query(`SELECT COUNT(*) total FROM solicitud_credito WHERE estado=1`);
  const [[cartera]] = await pool.query(`SELECT COALESCE(SUM(saldo_pendiente),0) total FROM cuota WHERE estado=1`);
  const [[movimientos]] = await pool.query(`SELECT COUNT(*) total FROM movimiento_cuenta WHERE DATE(fecha_movimiento)=CURRENT_DATE`);
  const [[soportes]] = await pool.query(`SELECT COUNT(*) total FROM solicitud_soporte WHERE estado_soporte='ABIERTA' AND estado=1`);
  return {
    clientesActivos: Number(clientes.total), usuariosActivos: Number(usuarios.total),
    solicitudesActivas: Number(solicitudes.total), saldoCartera: Number(cartera.total),
    operacionesHoy: Number(movimientos.total), inquietudesAbiertas: Number(soportes.total)
  };
}

async function getAdminClientes() {
  const [rows] = await pool.query(`
    SELECT c.id_cliente, c.nombres, c.apellidos, c.correo, c.telefono,
           c.actividad_economica, c.ingresos_mensuales, c.egresos_mensuales,
           cb.numero_cuenta, cb.saldo_disponible, cb.estado_cuenta,
           COUNT(DISTINCT s.id_solicitud_credito) solicitudes,
           COUNT(DISTINCT co.id_contrato) creditos
    FROM cliente c
    LEFT JOIN cuenta_bancaria cb ON cb.id_cliente=c.id_cliente AND cb.estado=1
    LEFT JOIN solicitud_credito s ON s.id_cliente=c.id_cliente AND s.estado=1
    LEFT JOIN contrato co ON co.id_solicitud_credito=s.id_solicitud_credito AND co.estado=1
    WHERE c.estado=1
    GROUP BY c.id_cliente,c.nombres,c.apellidos,c.correo,c.telefono,c.actividad_economica,
             c.ingresos_mensuales,c.egresos_mensuales,cb.numero_cuenta,cb.saldo_disponible,cb.estado_cuenta
    ORDER BY c.nombres,c.apellidos
  `);
  return rows;
}

async function getAdminUsuarios() {
  const [rows] = await pool.query(`
    SELECT u.id_usuario,u.nombres,u.apellidos,u.correo,u.numero_documento,u.tipo_documento,
           u.estado,u.ultimo_acceso,u.id_cliente,
           GROUP_CONCAT(r.nombre ORDER BY r.nombre SEPARATOR ', ') roles,
           l.codigo_licencia,l.estado_licencia,l.fecha_vencimiento,
           (SELECT COUNT(*) FROM solicitud_soporte ss WHERE ss.id_usuario=u.id_usuario AND ss.estado_soporte='ABIERTA' AND ss.estado=1) inquietudes_abiertas
    FROM usuario u
    LEFT JOIN usuario_rol ur ON ur.id_usuario=u.id_usuario AND ur.estado=1
    LEFT JOIN rol r ON r.id_rol=ur.id_rol AND r.estado=1
    LEFT JOIN licencia_usuario l ON l.id_usuario=u.id_usuario AND l.estado=1
    GROUP BY u.id_usuario,u.nombres,u.apellidos,u.correo,u.numero_documento,u.tipo_documento,
             u.estado,u.ultimo_acceso,u.id_cliente,l.codigo_licencia,l.estado_licencia,l.fecha_vencimiento
    ORDER BY u.id_usuario
  `);
  return rows;
}

async function getAdminMovimientos() {
  const [rows] = await pool.query(`
    SELECT mc.id_movimiento, mc.tipo_movimiento, mc.naturaleza, mc.descripcion, mc.monto,
           mc.estado_movimiento, mc.referencia, mc.fecha_movimiento,
           c.nombres, c.apellidos, cb.numero_cuenta
    FROM movimiento_cuenta mc
    JOIN cuenta_bancaria cb ON cb.id_cuenta=mc.id_cuenta
    JOIN cliente c ON c.id_cliente=cb.id_cliente
    WHERE mc.estado=1
    ORDER BY mc.fecha_movimiento DESC, mc.id_movimiento DESC
    LIMIT 20
  `);
  return rows;
}

async function getAdminSoportes() {
  const [rows] = await pool.query(`
    SELECT ss.id_solicitud_soporte, ss.asunto, ss.mensaje, ss.canal_preferido, ss.estado_soporte,
           ss.fecha_solicitud, u.nombres, u.apellidos, u.correo
    FROM solicitud_soporte ss
    JOIN usuario u ON u.id_usuario=ss.id_usuario
    WHERE ss.estado=1
    ORDER BY ss.fecha_solicitud DESC
    LIMIT 20
  `);
  return rows;
}

async function updateAdminUsuarioEstado(idUsuario, estado) {
  const normalized = Number(estado) === 1 ? 1 : 0;
  const [result] = await pool.query(`UPDATE usuario SET estado=? WHERE id_usuario=?`, [normalized, idUsuario]);
  if (!result.affectedRows) throw Object.assign(new Error("Usuario no encontrado."), { status: 404 });
  return { id_usuario: Number(idUsuario), estado: normalized };
}

async function crearSolicitudCliente(idCliente, payload) {
  const [products] = await pool.query(`
    SELECT id_producto_credito, monto_minimo, monto_maximo, plazo_minimo_meses, plazo_maximo_meses
    FROM producto_credito WHERE id_producto_credito=? AND estado=1 LIMIT 1
  `, [payload.id_producto_credito]);
  const product = products[0];
  if (!product) throw Object.assign(new Error("Producto de crédito no disponible."), { status: 404 });
  const amount=Number(payload.monto_solicitado); const term=Number(payload.plazo_solicitado_meses);
  if (!Number.isFinite(amount) || amount < Number(product.monto_minimo) || amount > Number(product.monto_maximo))
    throw Object.assign(new Error("El monto está fuera del rango permitido para el producto."), { status: 400 });
  if (!Number.isInteger(term) || term < Number(product.plazo_minimo_meses) || term > Number(product.plazo_maximo_meses))
    throw Object.assign(new Error("El plazo está fuera del rango permitido para el producto."), { status: 400 });
  const [advisors] = await pool.query(`
    SELECT u.id_usuario FROM usuario u
    JOIN usuario_rol ur ON ur.id_usuario=u.id_usuario AND ur.estado=1
    JOIN rol r ON r.id_rol=ur.id_rol AND r.nombre='ASESOR' AND r.estado=1
    WHERE u.estado=1 ORDER BY u.id_usuario LIMIT 1
  `);
  if (!advisors[0]) throw Object.assign(new Error("No hay un asesor activo disponible."), { status: 503 });
  const number=`SOL-${new Date().getFullYear()}-${Date.now().toString().slice(-8)}`;
  const [result] = await pool.query(`
    INSERT INTO solicitud_credito
    (numero_solicitud,id_cliente,id_producto_credito,id_usuario_asesor,monto_solicitado,plazo_solicitado_meses,finalidad_credito,estado_solicitud,observaciones,estado)
    VALUES (?,?,?,?,?,?,?,'registrada',?,1)
  `,[number,idCliente,payload.id_producto_credito,advisors[0].id_usuario,amount,term,String(payload.finalidad_credito||'').trim().slice(0,255),String(payload.observaciones||'').trim().slice(0,500)]);
  return { id_solicitud_credito: result.insertId, numero_solicitud:number, estado_solicitud:'registrada' };
}

async function getAdminClienteDetalle(idCliente) {
  const [clients] = await pool.query(`SELECT * FROM cliente WHERE id_cliente=? AND estado=1 LIMIT 1`, [idCliente]);
  const cliente=clients[0];
  if (!cliente) throw Object.assign(new Error("Cliente no encontrado."), { status:404 });
  const cuenta=await getCuentaByCliente(idCliente);
  const movimientos=cuenta?await getMovimientos(cuenta.id_cuenta,30):[];
  const solicitudes=await getSolicitudes(idCliente);
  const [docs]=await pool.query(`
    SELECT du.* FROM documento_usuario du
    WHERE du.id_cliente=? AND du.estado=1 ORDER BY du.id_documento_usuario DESC
  `,[idCliente]);
  const [riesgos]=await pool.query(`
    SELECT er.*, s.numero_solicitud FROM evaluacion_riesgo er
    JOIN solicitud_credito s ON s.id_solicitud_credito=er.id_solicitud_credito
    WHERE s.id_cliente=? AND er.estado=1 ORDER BY er.fecha_evaluacion DESC
  `,[idCliente]);
  const [contratos]=await pool.query(`
    SELECT co.*, pc.nombre producto FROM contrato co
    JOIN solicitud_credito s ON s.id_solicitud_credito=co.id_solicitud_credito
    JOIN producto_credito pc ON pc.id_producto_credito=s.id_producto_credito
    WHERE s.id_cliente=? AND co.estado=1 ORDER BY co.id_contrato DESC
  `,[idCliente]);
  const [pagos]=await pool.query(`
    SELECT p.* FROM pago p
    JOIN contrato co ON co.id_contrato=p.id_contrato
    JOIN solicitud_credito s ON s.id_solicitud_credito=co.id_solicitud_credito
    WHERE s.id_cliente=? AND p.estado=1 ORDER BY p.fecha_pago DESC
  `,[idCliente]);
  return { cliente, cuenta, movimientos, solicitudes, documentos:docs, evaluaciones:riesgos, contratos, pagos };
}

async function getCreditoCliente(idCliente) {
  if (!idCliente) return null;
  const [contracts] = await pool.query(`
    SELECT co.*, pc.nombre producto, s.numero_solicitud
    FROM contrato co
    JOIN solicitud_credito s ON s.id_solicitud_credito=co.id_solicitud_credito
    JOIN producto_credito pc ON pc.id_producto_credito=s.id_producto_credito
    WHERE s.id_cliente=? AND co.estado=1
    ORDER BY co.id_contrato DESC LIMIT 1
  `,[idCliente]);
  const contrato=contracts[0]; if(!contrato)return null;
  const [cuotas]=await pool.query(`SELECT * FROM cuota WHERE id_contrato=? AND estado=1 ORDER BY numero_cuota`,[contrato.id_contrato]);
  const [pagos]=await pool.query(`SELECT * FROM pago WHERE id_contrato=? AND estado=1 ORDER BY fecha_pago DESC`,[contrato.id_contrato]);
  return { contrato, cuotas, pagos };
}

async function pagarProximaCuota(idCliente) {
  const connection=await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [accounts]=await connection.query(`SELECT * FROM cuenta_bancaria WHERE id_cliente=? AND estado=1 AND estado_cuenta='ACTIVA' FOR UPDATE`,[idCliente]);
    const cuenta=accounts[0]; if(!cuenta)throw Object.assign(new Error("No tienes una cuenta activa."),{status:404});
    const [rows]=await connection.query(`
      SELECT q.*,co.id_contrato FROM cuota q
      JOIN contrato co ON co.id_contrato=q.id_contrato
      JOIN solicitud_credito s ON s.id_solicitud_credito=co.id_solicitud_credito
      WHERE s.id_cliente=? AND q.estado=1 AND q.saldo_pendiente>0
      ORDER BY q.fecha_vencimiento ASC LIMIT 1 FOR UPDATE
    `,[idCliente]);
    const cuota=rows[0]; if(!cuota)throw Object.assign(new Error("No tienes cuotas pendientes."),{status:404});
    const amount=Number(cuota.saldo_pendiente); if(Number(cuenta.saldo_disponible)<amount)throw Object.assign(new Error("Saldo insuficiente para pagar la próxima cuota."),{status:400});
    const newBalance=Number(cuenta.saldo_disponible)-amount;
    await connection.query(`UPDATE cuenta_bancaria SET saldo_disponible=?,saldo_total=? WHERE id_cuenta=?`,[newBalance,newBalance,cuenta.id_cuenta]);
    const ref=`PAG-CTA-${Date.now()}`;
    const [pay]=await connection.query(`INSERT INTO pago (id_contrato,monto_pago,fecha_pago,medio_pago,referencia_pago,estado_pago,observaciones,estado) VALUES (?, ?, NOW(), 'Cuenta SGCF', ?, 'aplicado', 'Pago desde portal cliente', 1)`,[cuota.id_contrato,amount,ref]);
    await connection.query(`INSERT INTO aplicacion_pago (id_pago,id_cuota,monto_aplicado,fecha_aplicacion,estado) VALUES (?, ?, ?, NOW(), 1)`,[pay.insertId,cuota.id_cuota,amount]);
    await connection.query(`UPDATE cuota SET saldo_pendiente=0,estado_cuota='PAGADA',fecha_pago=NOW() WHERE id_cuota=?`,[cuota.id_cuota]);
    await connection.query(`INSERT INTO movimiento_cuenta (id_cuenta,tipo_movimiento,naturaleza,descripcion,monto,saldo_resultante,estado_movimiento,referencia) VALUES (?, 'PAGO_CREDITO', 'SALIDA', ?, ?, ?, 'COMPLETADO', ?)`,[cuenta.id_cuenta,`Pago cuota ${cuota.numero_cuota}`,amount,newBalance,`MOV-${ref}`]);
    await connection.commit();
    return { referencia_pago:ref, monto:amount, numero_cuota:cuota.numero_cuota, saldo_disponible:newBalance };
  } catch(error){await connection.rollback();throw error;} finally{connection.release();}
}

async function getSolicitudClienteDetalle(idCliente, idSolicitud) {
  const [rows]=await pool.query(`
    SELECT s.*, pc.nombre producto_nombre, pc.descripcion producto_descripcion
    FROM solicitud_credito s
    JOIN producto_credito pc ON pc.id_producto_credito=s.id_producto_credito
    WHERE s.id_solicitud_credito=? AND s.id_cliente=? AND s.estado=1 LIMIT 1
  `,[idSolicitud,idCliente]);
  const solicitud=rows[0]; if(!solicitud)throw Object.assign(new Error("Solicitud no encontrada."),{status:404});
  const [evaluaciones]=await pool.query(`SELECT * FROM evaluacion_riesgo WHERE id_solicitud_credito=? AND estado=1 ORDER BY fecha_evaluacion DESC`,[idSolicitud]);
  const [decisiones]=await pool.query(`SELECT * FROM decision_credito WHERE id_solicitud_credito=? AND estado=1 ORDER BY fecha_decision DESC`,[idSolicitud]);
  const [contratos]=await pool.query(`SELECT * FROM contrato WHERE id_solicitud_credito=? AND estado=1 ORDER BY id_contrato DESC`,[idSolicitud]);
  return { solicitud, evaluacion:evaluaciones[0]||null, decision:decisiones[0]||null, contrato:contratos[0]||null };
}

module.exports = {
  getUsuarioPortal, getRoles, getCuentaByCliente, getMovimientos, getLicencia,
  getDocumentos, getSolicitudes, getProximoPago, getProductosActivos, getCuentasDestino,
  transferir, crearSoporte, getAdminResumen, getAdminClientes, getAdminUsuarios, getAdminMovimientos, getAdminSoportes, updateAdminUsuarioEstado, crearSolicitudCliente, getAdminClienteDetalle, getCreditoCliente, pagarProximaCuota, getSolicitudClienteDetalle
};
