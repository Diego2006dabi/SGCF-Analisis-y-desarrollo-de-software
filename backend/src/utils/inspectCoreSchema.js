"use strict";

require("dotenv").config();

const {
  pool
} = require("../config/database");

const CORE_TABLES = [
  "cliente",
  "producto_credito",
  "solicitud_credito",
  "usuario"
];

async function inspectCoreSchema() {
  try {
    console.log(
      "\n========================================"
    );

    console.log(
      " SGCF - INSPECCION DE ESQUEMA PRINCIPAL"
    );

    console.log(
      "========================================\n"
    );

    for (
      const tableName
      of CORE_TABLES
    ) {
      console.log(
        "\n----------------------------------------"
      );

      console.log(
        `TABLA: ${tableName}`
      );

      console.log(
        "----------------------------------------"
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

      console.table(
        columns
      );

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
          `,
          [
            process.env.DB_NAME,
            tableName
          ]
        );

      console.log(
        `\nRELACIONES DE ${tableName}:`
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
    }

    console.log(
      "\n========================================"
    );

    console.log(
      " INSPECCION FINALIZADA"
    );

    console.log(
      "========================================\n"
    );
  } catch (error) {
    console.error(
      "\nERROR AL INSPECCIONAR EL ESQUEMA:"
    );

    console.error(
      error.message
    );
  } finally {
    await pool.end();
  }
}

inspectCoreSchema();