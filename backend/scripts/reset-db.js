"use strict";

require("dotenv").config();

const mysql = require("mysql2/promise");
const { run } = require("./init-db");

async function reset() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || ""
  });

  try {
    await connection.query("DROP DATABASE IF EXISTS sgcf");
  } finally {
    await connection.end();
  }

  await run();
}

reset().catch((error) => {
  console.error("Error reiniciando SGCF:", error.message);
  process.exit(1);
});
