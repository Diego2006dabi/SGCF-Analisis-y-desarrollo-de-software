"use strict";

require("dotenv").config();

const app = require("./app");
const { testDatabaseConnection } = require("./config/database");

const port = Number(process.env.PORT || 3000);

async function start() {
  try {
    const database = await testDatabaseConnection();
    console.log(
      `SGCF conectado a MySQL: ${database.database} | ${database.serverTime}`
    );

    app.listen(port, () => {
      console.log(`SGCF disponible en http://localhost:${port}`);
    });
  } catch (error) {
    console.error("No fue posible iniciar SGCF:", error.message);
    process.exit(1);
  }
}

start();
