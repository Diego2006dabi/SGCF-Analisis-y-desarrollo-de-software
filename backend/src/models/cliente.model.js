"use strict";

const {
  pool
} = require("../config/database");

async function findAll() {
  const [rows] =
    await pool.query(`
      SELECT *
      FROM cliente
      ORDER BY id_cliente DESC
    `);

  return rows;
}

async function findById(id) {
  const [rows] =
    await pool.query(
      `
        SELECT *
        FROM cliente
        WHERE id_cliente = ?
        LIMIT 1
      `,
      [id]
    );

  return rows[0] || null;
}

module.exports = {
  findAll,
  findById
};