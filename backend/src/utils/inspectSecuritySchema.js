"use strict";

require("dotenv").config();

const {
  pool
} = require("../config/database");

const TABLES = [
  "auditoria_operacion",
  "usuario",
  "rol",
  "usuario_rol"
];

async function inspectTable(
  tableName
) {
  console.log(
    "\n============================================================"
  );

  console.log(
    `TABLA: ${tableName}`
  );

  console.log(
    "============================================================"
  );

  const [columns] =
    await pool.query(
      `
        SELECT
          COLUMN_NAME,
          COLUMN_TYPE,
          IS_NULLABLE,
          COLUMN_KEY,
          COLUMN_DEFAULT,
          EXTRA
        FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = ?
          AND TABLE_NAME = ?
        ORDER BY ORDINAL_POSITION
      `,
      [
        process.env.DB_NAME,
        tableName
      ]
    );

  console.log("\nCOLUMNAS:");

  if (
    columns.length === 0
  ) {
    console.log(
      "No se encontraron columnas."
    );
  } else {
    console.table(
      columns
    );
  }

  const [foreignKeys] =
    await pool.query(
      `
        SELECT
          COLUMN_NAME,
          CONSTRAINT_NAME,
          REFERENCED_TABLE_NAME,
          REFERENCED_COLUMN_NAME
        FROM information_schema.KEY_COLUMN_USAGE
        WHERE TABLE_SCHEMA = ?
          AND TABLE_NAME = ?
          AND REFERENCED_TABLE_NAME IS NOT NULL
        ORDER BY COLUMN_NAME
      `,
      [
        process.env.DB_NAME,
        tableName
      ]
    );

  console.log(
    "\nRELACIONES:"
  );

  if (
    foreignKeys.length === 0
  ) {
    console.log(
      "Sin claves foraneas."
    );
  } else {
    console.table(
      foreignKeys
    );
  }

  const [indexes] =
    await pool.query(
      `
        SELECT
          INDEX_NAME,
          COLUMN_NAME,
          NON_UNIQUE,
          SEQ_IN_INDEX
        FROM information_schema.STATISTICS
        WHERE TABLE_SCHEMA = ?
          AND TABLE_NAME = ?
        ORDER BY
          INDEX_NAME,
          SEQ_IN_INDEX
      `,
      [
        process.env.DB_NAME,
        tableName
      ]
    );

  console.log(
    "\nINDICES:"
  );

  if (
    indexes.length === 0
  ) {
    console.log(
      "Sin indices."
    );
  } else {
    console.table(
      indexes
    );
  }
}

async function run() {
  try {
    console.log(
      "\n============================================================"
    );

    console.log(
      "SGCF - INSPECCION DE AUDITORIA Y SEGURIDAD"
    );

    console.log(
      "============================================================"
    );

    for (
      const tableName
      of TABLES
    ) {
      await inspectTable(
        tableName
      );
    }

    console.log(
      "\n============================================================"
    );

    console.log(
      "INSPECCION FINALIZADA"
    );

    console.log(
      "============================================================\n"
    );
  } catch (error) {
    console.error(
      "\nERROR AL INSPECCIONAR:"
    );

    console.error(
      error.message
    );
  } finally {
    await pool.end();
  }
}

run();