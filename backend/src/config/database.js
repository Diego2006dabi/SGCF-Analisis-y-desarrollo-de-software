"use strict";

const mysql = require("mysql2/promise");

const sslEnabled =
  String(process.env.DB_ENABLE_SSL || "false").toLowerCase() === "true";

const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "sgcf",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: "utf8mb4",
  ssl: sslEnabled ? { minVersion: "TLSv1.2" } : undefined
});

async function testDatabaseConnection() {
  const connection = await pool.getConnection();

  try {
    const [rows] = await connection.query(
      "SELECT DATABASE() AS databaseName, NOW() AS serverTime"
    );

    return {
      connected: true,
      database: rows[0].databaseName,
      serverTime: rows[0].serverTime
    };
  } finally {
    connection.release();
  }
}

module.exports = {
  pool,
  testDatabaseConnection
};
