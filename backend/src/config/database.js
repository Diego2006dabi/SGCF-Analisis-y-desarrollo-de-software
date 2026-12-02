"use strict";

const mysql = require("mysql2/promise");

const sslEnabled =
  String(process.env.DB_ENABLE_SSL || "").toLowerCase() === "true";

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  charset: "utf8mb4",

  ssl: sslEnabled
    ? {
        minVersion: "TLSv1.2"
      }
    : undefined
});

async function testDatabaseConnection() {
  let connection;

  try {
    connection = await pool.getConnection();

    const [rows] = await connection.query(`
      SELECT
        DATABASE() AS databaseName,
        NOW() AS serverTime
    `);

    return {
      connected: true,
      database: rows[0].databaseName,
      serverTime: rows[0].serverTime
    };
  } catch (error) {
    console.error(
      "Error al conectar con la base de datos:",
      error.message
    );

    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

module.exports = {
  pool,
  testDatabaseConnection
};