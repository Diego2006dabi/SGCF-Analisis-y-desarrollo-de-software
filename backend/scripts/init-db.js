"use strict";

require("dotenv").config();

const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");

const ROOT = path.resolve(__dirname, "../..");
const SCHEMA_PATH = path.join(ROOT, "database", "schema.sql");

const DEMO_PASSWORD = process.env.SGCF_DEMO_PASSWORD || "SGCF2026!Demo";

async function openBootstrapConnection() {
  return mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true,
    charset: "utf8mb4"
  });
}

async function ensureRole(connection, nombre, descripcion) {
  await connection.query(
    `INSERT INTO rol (nombre, descripcion, estado)
     VALUES (?, ?, 1)
     ON DUPLICATE KEY UPDATE descripcion = VALUES(descripcion), estado = 1`,
    [nombre, descripcion]
  );

  const [rows] = await connection.query(
    "SELECT id_rol FROM rol WHERE nombre = ? LIMIT 1",
    [nombre]
  );

  return rows[0].id_rol;
}

async function ensureClient(connection, client) {
  await connection.query(
    `INSERT INTO cliente (
       tipo_documento, numero_documento, nombres, apellidos, fecha_nacimiento,
       correo, telefono, direccion, actividad_economica,
       ingresos_mensuales, egresos_mensuales, estado
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
     ON DUPLICATE KEY UPDATE
       nombres = VALUES(nombres), apellidos = VALUES(apellidos),
       telefono = VALUES(telefono), direccion = VALUES(direccion),
       actividad_economica = VALUES(actividad_economica),
       ingresos_mensuales = VALUES(ingresos_mensuales),
       egresos_mensuales = VALUES(egresos_mensuales), estado = 1`,
    [
      client.tipo_documento,
      client.numero_documento,
      client.nombres,
      client.apellidos,
      client.fecha_nacimiento,
      client.correo,
      client.telefono,
      client.direccion,
      client.actividad_economica,
      client.ingresos_mensuales,
      client.egresos_mensuales
    ]
  );

  const [rows] = await connection.query(
    "SELECT id_cliente FROM cliente WHERE correo = ? LIMIT 1",
    [client.correo]
  );

  return rows[0].id_cliente;
}

async function ensureUser(connection, user, passwordHash, roleId) {
  await connection.query(
    `INSERT INTO usuario (
       id_cliente, numero_documento, tipo_documento, nombres, apellidos,
       correo, password_hash, estado, intentos_fallidos
     ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0)
     ON DUPLICATE KEY UPDATE
       id_cliente = VALUES(id_cliente), nombres = VALUES(nombres),
       apellidos = VALUES(apellidos), password_hash = VALUES(password_hash),
       estado = 1, intentos_fallidos = 0, bloqueado_hasta = NULL`,
    [
      user.id_cliente || null,
      user.numero_documento,
      user.tipo_documento,
      user.nombres,
      user.apellidos,
      user.correo,
      passwordHash
    ]
  );

  const [rows] = await connection.query(
    "SELECT id_usuario FROM usuario WHERE correo = ? LIMIT 1",
    [user.correo]
  );

  const userId = rows[0].id_usuario;

  await connection.query(
    `INSERT INTO usuario_rol (id_usuario, id_rol, estado)
     VALUES (?, ?, 1)
     ON DUPLICATE KEY UPDATE estado = 1`,
    [userId, roleId]
  );

  return userId;
}

async function ensureProduct(connection, product) {
  await connection.query(
    `INSERT INTO producto_credito (
       nombre, descripcion, monto_minimo, monto_maximo, tasa_interes,
       plazo_minimo_meses, plazo_maximo_meses, estado
     ) VALUES (?, ?, ?, ?, ?, ?, ?, 1)
     ON DUPLICATE KEY UPDATE
       descripcion = VALUES(descripcion), monto_minimo = VALUES(monto_minimo),
       monto_maximo = VALUES(monto_maximo), tasa_interes = VALUES(tasa_interes),
       plazo_minimo_meses = VALUES(plazo_minimo_meses),
       plazo_maximo_meses = VALUES(plazo_maximo_meses), estado = 1`,
    [
      product.nombre,
      product.descripcion,
      product.monto_minimo,
      product.monto_maximo,
      product.tasa_interes,
      product.plazo_minimo_meses,
      product.plazo_maximo_meses
    ]
  );

  const [rows] = await connection.query(
    "SELECT id_producto_credito FROM producto_credito WHERE nombre = ? LIMIT 1",
    [product.nombre]
  );

  return rows[0].id_producto_credito;
}

async function ensureAccount(connection, clientId, number, balance, date) {
  await connection.query(
    `INSERT INTO cuenta_bancaria (
       id_cliente, numero_cuenta, tipo_cuenta, saldo_disponible,
       saldo_total, estado_cuenta, fecha_apertura
     ) VALUES (?, ?, 'Cuenta de ahorros', ?, ?, 'ACTIVA', ?)
     ON DUPLICATE KEY UPDATE estado_cuenta = 'ACTIVA'`,
    [clientId, number, balance, balance, date]
  );

  const [rows] = await connection.query(
    "SELECT id_cuenta FROM cuenta_bancaria WHERE id_cliente = ? LIMIT 1",
    [clientId]
  );

  return rows[0].id_cuenta;
}

async function ensureRequest(connection, data) {
  await connection.query(
    `INSERT INTO solicitud_credito (
       numero_solicitud, id_cliente, id_producto_credito, id_usuario_asesor,
       monto_solicitado, plazo_solicitado_meses, finalidad_credito,
       estado_solicitud, observaciones, fecha_solicitud, estado
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
     ON DUPLICATE KEY UPDATE id_usuario_asesor = COALESCE(id_usuario_asesor, VALUES(id_usuario_asesor))`,
    [
      data.numero,
      data.clientId,
      data.productId,
      data.advisorId || null,
      data.amount,
      data.term,
      data.purpose,
      data.status,
      data.observations || null,
      data.date
    ]
  );

  const [rows] = await connection.query(
    "SELECT id_solicitud_credito FROM solicitud_credito WHERE numero_solicitud = ? LIMIT 1",
    [data.numero]
  );

  return rows[0].id_solicitud_credito;
}

async function seedDemo(connection) {
  const roles = new Map();
  const roleData = [
    ["ADMINISTRADOR", "Administración general del SGCF."],
    ["ANALISTA", "Evaluación financiera y de riesgo."],
    ["ASESOR", "Registro y seguimiento de solicitudes."],
    ["FORMALIZACION", "Formalización y desembolso."],
    ["SEGURIDAD", "Revisión de operaciones inusuales."],
    ["AUDITORIA", "Consulta de auditoría y trazabilidad."],
    ["CLIENTE", "Cliente digital del SGCF."]
  ];

  for (const [name, description] of roleData) {
    roles.set(name, await ensureRole(connection, name, description));
  }

  const clientsSeed = [
    {
      key: "juliana",
      tipo_documento: "CC",
      numero_documento: "1100100001",
      nombres: "Juliana",
      apellidos: "Perez",
      fecha_nacimiento: "1995-04-18",
      correo: "juliana.perez@sgcf.local",
      telefono: "3000000001",
      direccion: "Bogotá D.C.",
      actividad_economica: "Profesional independiente",
      ingresos_mensuales: 5200000,
      egresos_mensuales: 2400000
    },
    {
      key: "miguel",
      tipo_documento: "CC",
      numero_documento: "1100100002",
      nombres: "Miguel",
      apellidos: "Lopez",
      fecha_nacimiento: "1994-08-12",
      correo: "miguel.lopez@sgcf.local",
      telefono: "3000000002",
      direccion: "Bogotá D.C.",
      actividad_economica: "Ingeniería y proyectos",
      ingresos_mensuales: 7800000,
      egresos_mensuales: 3100000
    },
    {
      key: "julian",
      tipo_documento: "CC",
      numero_documento: "1100100003",
      nombres: "Julian",
      apellidos: "Aguilera",
      fecha_nacimiento: "1992-02-22",
      correo: "julian.aguilera@sgcf.local",
      telefono: "3000000003",
      direccion: "Bogotá D.C.",
      actividad_economica: "Comercio",
      ingresos_mensuales: 6500000,
      egresos_mensuales: 2700000
    },
    {
      key: "juan",
      tipo_documento: "CC",
      numero_documento: "1100100004",
      nombres: "Juan Jose",
      apellidos: "Rojas Prado",
      fecha_nacimiento: "1989-11-03",
      correo: "juan.rojas@sgcf.local",
      telefono: "3000000004",
      direccion: "Bogotá D.C.",
      actividad_economica: "Servicios empresariales",
      ingresos_mensuales: 11500000,
      egresos_mensuales: 4200000
    }
  ];

  const clientIds = new Map();
  for (const client of clientsSeed) {
    clientIds.set(client.key, await ensureClient(connection, client));
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const userIds = new Map();

  const internalUsers = [
    ["alejandro", "1000000001", "Alejandro", "Acosta", "alejandro.acosta@sgcf.local", "ADMINISTRADOR"],
    ["laura", "1000000002", "Laura", "Martinez", "laura.martinez@sgcf.local", "ANALISTA"],
    ["daniel", "1000000003", "Daniel", "Gomez", "daniel.gomez@sgcf.local", "ASESOR"],
    ["sofia", "1000000004", "Sofia", "Ramirez", "sofia.ramirez@sgcf.local", "FORMALIZACION"],
    ["andres", "1000000005", "Andres", "Torres", "andres.torres@sgcf.local", "SEGURIDAD"],
    ["natalia", "1000000006", "Natalia", "Herrera", "natalia.herrera@sgcf.local", "AUDITORIA"]
  ];

  for (const [key, doc, names, lastnames, email, role] of internalUsers) {
    const id = await ensureUser(
      connection,
      {
        id_cliente: null,
        numero_documento: doc,
        tipo_documento: "CC",
        nombres: names,
        apellidos: lastnames,
        correo: email
      },
      passwordHash,
      roles.get(role)
    );
    userIds.set(key, id);
  }

  for (const client of clientsSeed) {
    const id = await ensureUser(
      connection,
      {
        id_cliente: clientIds.get(client.key),
        numero_documento: client.numero_documento,
        tipo_documento: client.tipo_documento,
        nombres: client.nombres,
        apellidos: client.apellidos,
        correo: client.correo
      },
      passwordHash,
      roles.get("CLIENTE")
    );
    userIds.set(client.key, id);
  }

  for (const [key, idUsuario] of userIds.entries()) {
    await connection.query(
      `INSERT INTO licencia_usuario (
         id_usuario, codigo_licencia, tipo_licencia, estado_licencia,
         fecha_inicio, fecha_vencimiento, observaciones
       ) VALUES (?, ?, ?, 'ACTIVA', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 YEAR), ?)
       ON DUPLICATE KEY UPDATE estado_licencia = 'ACTIVA', fecha_vencimiento = VALUES(fecha_vencimiento)`,
      [
        idUsuario,
        `SGCF-2026-${String(idUsuario).padStart(5, "0")}`,
        clientIds.has(key) ? "SGCF Cliente" : "SGCF Entidad",
        "Licencia ficticia para demostración académica."
      ]
    );
  }

  for (const client of clientsSeed) {
    const userId = userIds.get(client.key);
    const clientId = clientIds.get(client.key);

    await connection.query(
      `INSERT INTO documento_usuario
       (id_usuario, id_cliente, categoria, nombre, descripcion, estado_validacion)
       SELECT ?, ?, 'IDENTIDAD', 'Documento de identidad',
              'Documento ficticio de identidad para la beta.', 'VALIDADO'
       WHERE NOT EXISTS (
         SELECT 1 FROM documento_usuario
         WHERE id_usuario = ? AND categoria = 'IDENTIDAD'
       )`,
      [userId, clientId, userId]
    );
  }

  const products = new Map();
  const productsSeed = [
    {
      key: "personal",
      nombre: "Credito Personal",
      descripcion: "Crédito de libre destinación para personas naturales.",
      monto_minimo: 1000000,
      monto_maximo: 50000000,
      tasa_interes: 0.018,
      plazo_minimo_meses: 6,
      plazo_maximo_meses: 48
    },
    {
      key: "libre",
      nombre: "Libre Inversion",
      descripcion: "Financiación flexible para necesidades personales.",
      monto_minimo: 2000000,
      monto_maximo: 80000000,
      tasa_interes: 0.019,
      plazo_minimo_meses: 6,
      plazo_maximo_meses: 60
    },
    {
      key: "capital",
      nombre: "Capital de Trabajo",
      descripcion: "Financiación para actividad productiva y empresarial.",
      monto_minimo: 5000000,
      monto_maximo: 150000000,
      tasa_interes: 0.0165,
      plazo_minimo_meses: 6,
      plazo_maximo_meses: 36
    }
  ];

  for (const product of productsSeed) {
    products.set(product.key, await ensureProduct(connection, product));
  }

  const accountIds = new Map();
  accountIds.set("miguel", await ensureAccount(connection, clientIds.get("miguel"), "4582000001", 8450000, "2025-03-12"));
  accountIds.set("juliana", await ensureAccount(connection, clientIds.get("juliana"), "4582000002", 2500000, "2026-09-01"));
  accountIds.set("julian", await ensureAccount(connection, clientIds.get("julian"), "4582000003", 6200000, "2026-05-16"));
  accountIds.set("juan", await ensureAccount(connection, clientIds.get("juan"), "4582000004", 18750000, "2026-02-20"));

  const movements = [
    [accountIds.get("miguel"), null, "ENTRADA", "TRANSFERENCIA", 350000, "Transferencia recibida", "TRX-SEED-001", "COMPLETADA", "BAJO", "2026-12-01 09:10:00"],
    [accountIds.get("miguel"), null, "SALIDA", "COMPRA", 125000, "Pago establecimiento", "TRX-SEED-002", "COMPLETADA", "BAJO", "2026-11-30 18:30:00"],
    [accountIds.get("juan"), accountIds.get("julian"), "SALIDA", "TRANSFERENCIA", 9000000, "Transferencia inusual pendiente de validación", "TRX-RISK-001", "PENDIENTE_VALIDACION", "ALTO", "2026-12-08 14:35:00"]
  ];

  for (const movement of movements) {
    await connection.query(
      `INSERT IGNORE INTO movimiento_cuenta
       (id_cuenta, id_cuenta_destino, naturaleza, tipo_movimiento, monto,
        descripcion, referencia, estado_movimiento, nivel_riesgo, fecha_movimiento)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      movement
    );
  }

  const requests = [];
  requests.push(await ensureRequest(connection, {
    numero: "SOL-2026-0001",
    clientId: clientIds.get("juliana"),
    productId: products.get("personal"),
    advisorId: userIds.get("daniel"),
    amount: 12000000,
    term: 24,
    purpose: "Libre destinación",
    status: "registrada",
    date: "2026-12-01 10:15:00"
  }));

  requests.push(await ensureRequest(connection, {
    numero: "SOL-2026-MIG-001",
    clientId: clientIds.get("miguel"),
    productId: products.get("personal"),
    advisorId: userIds.get("daniel"),
    amount: 15000000,
    term: 24,
    purpose: "Consolidación de obligaciones",
    status: "desembolsada",
    date: "2026-06-10 09:00:00"
  }));

  requests.push(await ensureRequest(connection, {
    numero: "SOL-2026-JUL-002",
    clientId: clientIds.get("julian"),
    productId: products.get("libre"),
    advisorId: userIds.get("daniel"),
    amount: 8000000,
    term: 18,
    purpose: "Compra de equipos",
    status: "pendiente_decision",
    date: "2026-12-04 11:20:00"
  }));

  requests.push(await ensureRequest(connection, {
    numero: "SOL-2026-JUA-001",
    clientId: clientIds.get("juan"),
    productId: products.get("capital"),
    advisorId: userIds.get("daniel"),
    amount: 30000000,
    term: 24,
    purpose: "Capital de trabajo",
    status: "evaluacion",
    date: "2026-12-05 14:10:00"
  }));

  requests.push(await ensureRequest(connection, {
    numero: "SOL-2026-JUL-003",
    clientId: clientIds.get("juliana"),
    productId: products.get("libre"),
    advisorId: userIds.get("daniel"),
    amount: 6000000,
    term: 12,
    purpose: "Educación",
    status: "documentacion",
    date: "2026-12-07 08:40:00"
  }));

  requests.push(await ensureRequest(connection, {
    numero: "SOL-2026-JUA-002",
    clientId: clientIds.get("juan"),
    productId: products.get("personal"),
    advisorId: userIds.get("daniel"),
    amount: 10000000,
    term: 18,
    purpose: "Adecuación de vivienda",
    status: "registrada",
    date: "2026-12-08 16:00:00"
  }));

  const miguelRequestId = requests[1];
  await connection.query(
    `INSERT INTO evaluacion_riesgo
     (id_solicitud_credito, id_usuario_analista, ingresos_verificados,
      egresos_verificados, capacidad_pago, nivel_endeudamiento,
      puntaje_riesgo, nivel_riesgo, resultado_evaluacion, observaciones)
     VALUES (?, ?, 7800000, 3100000, 4700000, 0.4600, 742, 'MEDIO', 'FAVORABLE', 'Evaluación beta inicial.')
     ON DUPLICATE KEY UPDATE id_evaluacion_riesgo = id_evaluacion_riesgo`,
    [miguelRequestId, userIds.get("laura")]
  );

  await connection.query(
    `INSERT INTO decision_credito
     (id_solicitud_credito, id_usuario_aprobador, decision, monto_aprobado,
      plazo_aprobado_meses, motivo)
     VALUES (?, ?, 'APROBADA', 15000000, 24, 'Capacidad de pago suficiente.')
     ON DUPLICATE KEY UPDATE id_decision_credito = id_decision_credito`,
    [miguelRequestId, userIds.get("alejandro")]
  );

  await connection.query(
    `INSERT INTO contrato
     (id_solicitud_credito, numero_contrato, monto_contrato, plazo_meses,
      tasa_interes, fecha_inicio, fecha_vencimiento, estado_contrato)
     VALUES (?, 'CON-2026-MIG-001', 15000000, 24, 0.018,
             '2026-06-15', '2028-06-15', 'ACTIVO')
     ON DUPLICATE KEY UPDATE id_contrato = id_contrato`,
    [miguelRequestId]
  );

  const [contractRows] = await connection.query(
    "SELECT id_contrato FROM contrato WHERE numero_contrato = 'CON-2026-MIG-001' LIMIT 1"
  );

  const contractId = contractRows[0].id_contrato;
  const quotas = [
    [6, "2026-11-15", 625000, 225000, 850000, 0, "PAGADA", "2026-11-15 10:00:00"],
    [7, "2026-12-15", 635000, 215000, 850000, 850000, "PENDIENTE", null],
    [8, "2027-01-15", 645000, 205000, 850000, 850000, "PENDIENTE", null],
    [9, "2027-02-15", 655000, 195000, 850000, 850000, "PENDIENTE", null]
  ];

  for (const quota of quotas) {
    await connection.query(
      `INSERT INTO cuota
       (id_contrato, numero_cuota, fecha_vencimiento, capital, interes,
        monto_cuota, saldo_pendiente, estado_cuota, fecha_pago)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE estado_cuota = VALUES(estado_cuota), saldo_pendiente = VALUES(saldo_pendiente)`,
      [contractId, ...quota]
    );
  }

  await connection.query(
    `INSERT INTO documento_usuario
     (id_usuario, id_cliente, categoria, nombre, descripcion, estado_validacion)
     SELECT ?, ?, 'CONTRATO', 'Contrato de crédito', 'Contrato ficticio de Juliana.', 'PENDIENTE'
     WHERE NOT EXISTS (
       SELECT 1 FROM documento_usuario WHERE id_usuario = ? AND categoria = 'CONTRATO'
     )`,
    [userIds.get("juliana"), clientIds.get("juliana"), userIds.get("juliana")]
  );

  await connection.query(
    `INSERT INTO auditoria_operacion
     (id_usuario, accion, entidad, id_entidad, detalle, fecha_evento)
     SELECT ?, 'SEED_BETA', 'sistema', NULL,
            JSON_OBJECT('descripcion', 'Datos ficticios iniciales creados para demostración.'), NOW()
     WHERE NOT EXISTS (
       SELECT 1 FROM auditoria_operacion WHERE accion = 'SEED_BETA'
     )`,
    [userIds.get("alejandro")]
  );
}

async function run() {
  const connection = await openBootstrapConnection();

  try {
    const schema = fs.readFileSync(SCHEMA_PATH, "utf8");
    await connection.query(schema);
    await connection.query("USE sgcf");
    await seedDemo(connection);

    console.log("\n✓ Base local SGCF preparada correctamente.");
    console.log("✓ Usuario administrador: alejandro.acosta@sgcf.local");
    console.log("✓ Usuario cliente: juliana.perez@sgcf.local");
    console.log("✓ Contraseña demo definida por SGCF_DEMO_PASSWORD.");
  } finally {
    await connection.end();
  }
}

if (require.main === module) {
  run().catch((error) => {
    console.error("\nError preparando la base SGCF:", error.message);
    process.exit(1);
  });
}

module.exports = { run };
