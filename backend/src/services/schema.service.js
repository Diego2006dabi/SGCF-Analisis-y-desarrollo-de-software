"use strict";

const {
  pool
} = require("../config/database");

async function getTables() {
  const [rows] = await pool.query(
    `
      SELECT
        TABLE_NAME AS tableName,
        ENGINE AS engine,
        TABLE_COLLATION AS collation,
        TABLE_ROWS AS estimatedRows
      FROM information_schema.TABLES
      WHERE TABLE_SCHEMA = ?
      ORDER BY TABLE_NAME
    `,
    [
      process.env.DB_NAME
    ]
  );

  return rows;
}

async function getColumns() {
  const [rows] = await pool.query(
    `
      SELECT
        TABLE_NAME AS tableName,
        ORDINAL_POSITION AS position,
        COLUMN_NAME AS columnName,
        COLUMN_TYPE AS columnType,
        DATA_TYPE AS dataType,
        IS_NULLABLE AS isNullable,
        COLUMN_DEFAULT AS defaultValue,
        COLUMN_KEY AS columnKey,
        EXTRA AS extra,
        CHARACTER_SET_NAME AS characterSet,
        COLLATION_NAME AS collation
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = ?
      ORDER BY
        TABLE_NAME,
        ORDINAL_POSITION
    `,
    [
      process.env.DB_NAME
    ]
  );

  return rows;
}

async function getForeignKeys() {
  const [rows] = await pool.query(
    `
      SELECT
        kcu.CONSTRAINT_NAME AS constraintName,
        kcu.TABLE_NAME AS tableName,
        kcu.COLUMN_NAME AS columnName,
        kcu.REFERENCED_TABLE_NAME AS referencedTableName,
        kcu.REFERENCED_COLUMN_NAME AS referencedColumnName,
        rc.UPDATE_RULE AS updateRule,
        rc.DELETE_RULE AS deleteRule
      FROM information_schema.KEY_COLUMN_USAGE kcu
      INNER JOIN information_schema.REFERENTIAL_CONSTRAINTS rc
        ON rc.CONSTRAINT_SCHEMA = kcu.CONSTRAINT_SCHEMA
        AND rc.CONSTRAINT_NAME = kcu.CONSTRAINT_NAME
        AND rc.TABLE_NAME = kcu.TABLE_NAME
      WHERE
        kcu.CONSTRAINT_SCHEMA = ?
        AND kcu.REFERENCED_TABLE_NAME IS NOT NULL
      ORDER BY
        kcu.TABLE_NAME,
        kcu.CONSTRAINT_NAME,
        kcu.ORDINAL_POSITION
    `,
    [
      process.env.DB_NAME
    ]
  );

  return rows;
}

async function getIndexes() {
  const [rows] = await pool.query(
    `
      SELECT
        TABLE_NAME AS tableName,
        INDEX_NAME AS indexName,
        NON_UNIQUE AS nonUnique,
        SEQ_IN_INDEX AS sequenceInIndex,
        COLUMN_NAME AS columnName,
        INDEX_TYPE AS indexType
      FROM information_schema.STATISTICS
      WHERE TABLE_SCHEMA = ?
      ORDER BY
        TABLE_NAME,
        INDEX_NAME,
        SEQ_IN_INDEX
    `,
    [
      process.env.DB_NAME
    ]
  );

  return rows;
}

async function getSchemaStructure() {
  const [
    tables,
    columns,
    foreignKeys,
    indexes
  ] = await Promise.all([
    getTables(),
    getColumns(),
    getForeignKeys(),
    getIndexes()
  ]);

  const structure =
    tables.map(
      (table) => {
        const tableColumns =
          columns.filter(
            (column) =>
              column.tableName
              === table.tableName
          );

        const tableForeignKeys =
          foreignKeys.filter(
            (foreignKey) =>
              foreignKey.tableName
              === table.tableName
          );

        const tableIndexes =
          indexes.filter(
            (index) =>
              index.tableName
              === table.tableName
          );

        return {
          ...table,

          columns:
            tableColumns,

          foreignKeys:
            tableForeignKeys,

          indexes:
            tableIndexes
        };
      }
    );

  return {
    database:
      process.env.DB_NAME,

    tableCount:
      structure.length,

    foreignKeyCount:
      foreignKeys.length,

    tables:
      structure
  };
}

async function getSchemaSummary() {
  const structure =
    await getSchemaStructure();

  return {
    database:
      structure.database,

    tableCount:
      structure.tableCount,

    foreignKeyCount:
      structure.foreignKeyCount,

    tables:
      structure.tables.map(
        (table) => ({
          tableName:
            table.tableName,

          columnCount:
            table.columns.length,

          primaryKeys:
            table.columns
              .filter(
                (column) =>
                  column.columnKey
                  === "PRI"
              )
              .map(
                (column) =>
                  column.columnName
              ),

          foreignKeys:
            table.foreignKeys.map(
              (foreignKey) => ({
                column:
                  foreignKey.columnName,

                references:
                  `${foreignKey.referencedTableName}.${foreignKey.referencedColumnName}`,

                constraint:
                  foreignKey.constraintName
              })
            )
        })
      )
  };
}

module.exports = {
  getTables,
  getColumns,
  getForeignKeys,
  getIndexes,
  getSchemaStructure,
  getSchemaSummary
};