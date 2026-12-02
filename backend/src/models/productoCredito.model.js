"use strict";

const {
  pool
} = require("../config/database");

async function findAll() {
  const [rows] =
    await pool.query(`
      SELECT *
      FROM producto_credito
    `);

  return rows;
}

module.exports = {
  findAll
};