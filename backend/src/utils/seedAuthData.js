"use strict";

require("dotenv").config();

const bcrypt = require("bcrypt");
const { pool } = require("../config/database");

const ROLES = [
  ["ADMINISTRADOR", "Administrador general de la entidad financiera."],
  ["ANALISTA", "Analista encargado de evaluación crediticia."],
  ["ASESOR", "Asesor encargado del registro y seguimiento de solicitudes."],
  ["FORMALIZACION", "Usuario encargado de formalización de créditos."],
  ["SEGURIDAD", "Usuario encargado de revisión de operaciones y alertas."],
  ["AUDITORIA", "Usuario encargado de consulta y control de auditoría."]
];

const USUARIOS = [
  ["1000000001", "CC", "Alejandro", "Acosta", "alejandro.acosta@sgcf.local", "ADMINISTRADOR"],
  ["1000000002", "CC", "Laura", "Martinez", "laura.martinez@sgcf.local", "ANALISTA"],
  ["1000000003", "CC", "Daniel", "Gomez", "daniel.gomez@sgcf.local", "ASESOR"],
  ["1000000004", "CC", "Sofia", "Ramirez", "sofia.ramirez@sgcf.local", "FORMALIZACION"],
  ["1000000005", "CC", "Andres", "Torres", "andres.torres@sgcf.local", "SEGURIDAD"],
  ["1000000006", "CC", "Natalia", "Herrera", "natalia.herrera@sgcf.local", "AUDITORIA"]
];

async function assertSchema(connection) {
  const [rows] = await connection.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.TABLES
     WHERE TABLE_SCHEMA = ?
       AND TABLE_NAME IN ('usuario', 'rol', 'usuario_rol')`,
    [process.env.DB_NAME]
  );

  if (Number(rows[0].total) !== 3) {
    throw new Error(
      "Faltan las tablas usuario, rol o usuario_rol. Ejecuta primero database/scripts/01_schema.sql en MySQL Workbench."
    );
  }
}

async function getOrCreateRol(connection, nombre, descripcion) {
  const [rows] = await connection.query(
    "SELECT id_rol FROM rol WHERE nombre = ? LIMIT 1",
    [nombre]
  );

  if (rows.length) {
    await connection.query(
      "UPDATE rol SET descripcion = ?, estado = 1 WHERE id_rol = ?",
      [descripcion, rows[0].id_rol]
    );
    return rows[0].id_rol;
  }

  const [result] = await connection.query(
    "INSERT INTO rol (nombre, descripcion, estado) VALUES (?, ?, 1)",
    [nombre, descripcion]
  );

  return result.insertId;
}

async function getOrCreateUsuario(connection, usuario, passwordHash) {
  const [numeroDocumento, tipoDocumento, nombres, apellidos, correo] = usuario;

  const [rows] = await connection.query(
    "SELECT id_usuario FROM usuario WHERE correo = ? LIMIT 1",
    [correo]
  );

  if (rows.length) {
    await connection.query(
      `UPDATE usuario
       SET numero_documento = ?,
           tipo_documento = ?,
           nombres = ?,
           apellidos = ?,
           password_hash = ?,
           estado = 1,
           intentos_fallidos = 0,
           bloqueado_hasta = NULL
       WHERE id_usuario = ?`,
      [
        numeroDocumento,
        tipoDocumento,
        nombres,
        apellidos,
        passwordHash,
        rows[0].id_usuario
      ]
    );
    return rows[0].id_usuario;
  }

  const [result] = await connection.query(
    `INSERT INTO usuario (
       numero_documento,
       tipo_documento,
       nombres,
       apellidos,
       correo,
       password_hash,
       estado,
       intentos_fallidos,
       bloqueado_hasta,
       ultimo_acceso
     ) VALUES (?, ?, ?, ?, ?, ?, 1, 0, NULL, NULL)`,
    [numeroDocumento, tipoDocumento, nombres, apellidos, correo, passwordHash]
  );

  return result.insertId;
}

async function asignarRol(connection, idUsuario, idRol) {
  const [rows] = await connection.query(
    `SELECT id_usuario
     FROM usuario_rol
     WHERE id_usuario = ? AND id_rol = ?
     LIMIT 1`,
    [idUsuario, idRol]
  );

  if (rows.length) {
    await connection.query(
      "UPDATE usuario_rol SET estado = 1 WHERE id_usuario = ? AND id_rol = ?",
      [idUsuario, idRol]
    );
    return;
  }

  await connection.query(
    "INSERT INTO usuario_rol (id_usuario, id_rol, estado) VALUES (?, ?, 1)",
    [idUsuario, idRol]
  );
}

async function run() {
  const demoPassword = process.env.SGCF_DEMO_PASSWORD;

  if (!demoPassword) {
    throw new Error("Falta SGCF_DEMO_PASSWORD en backend/.env");
  }

  const connection = await pool.getConnection();

  try {
    await assertSchema(connection);
    await connection.beginTransaction();

    const rolesMap = new Map();
    for (const [nombre, descripcion] of ROLES) {
      const idRol = await getOrCreateRol(connection, nombre, descripcion);
      rolesMap.set(nombre, idRol);
      console.log(`Rol listo: ${nombre}`);
    }

    const passwordHash = await bcrypt.hash(demoPassword, 12);

    for (const usuario of USUARIOS) {
      const rol = usuario[5];
      const idUsuario = await getOrCreateUsuario(connection, usuario, passwordHash);
      await asignarRol(connection, idUsuario, rolesMap.get(rol));
      console.log(`Usuario listo: ${usuario[4]} -> ${rol}`);
    }

    await connection.commit();

    console.log("\nUsuarios beta creados/actualizados correctamente.");
    console.log("Administrador: alejandro.acosta@sgcf.local");
  } catch (error) {
    try {
      await connection.rollback();
    } catch (_) {}
    throw error;
  } finally {
    connection.release();
  }
}

run()
  .then(async () => {
    await pool.end();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("\nERROR AL PREPARAR USUARIOS BETA:");
    console.error(error.message);
    try {
      await pool.end();
    } catch (_) {}
    process.exit(1);
  });
