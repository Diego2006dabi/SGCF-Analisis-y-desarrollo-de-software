"use strict";

const {
  getTables,
  getSchemaStructure,
  getSchemaSummary
} = require(
  "../services/schema.service"
);

async function listTables(req, res) {
  try {
    const tables =
      await getTables();

    return res.status(200).json({
      success: true,

      database:
        process.env.DB_NAME,

      count:
        tables.length,

      data:
        tables
    });
  } catch (error) {
    console.error(
      "Error consultando tablas:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "No fue posible consultar las tablas de la base de datos."
    });
  }
}

async function schemaSummary(req, res) {
  try {
    const summary =
      await getSchemaSummary();

    return res.status(200).json({
      success: true,
      data:
        summary
    });
  } catch (error) {
    console.error(
      "Error generando resumen del esquema:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "No fue posible generar el resumen del esquema."
    });
  }
}

async function schemaStructure(req, res) {
  try {
    const structure =
      await getSchemaStructure();

    return res.status(200).json({
      success: true,
      data:
        structure
    });
  } catch (error) {
    console.error(
      "Error consultando estructura:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "No fue posible consultar la estructura de la base de datos."
    });
  }
}

module.exports = {
  listTables,
  schemaSummary,
  schemaStructure
};