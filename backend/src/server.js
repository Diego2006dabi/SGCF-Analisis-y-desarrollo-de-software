"use strict";

require("dotenv").config();

const app = require("./app");

const {
  testDatabaseConnection
} = require("./config/database");

const PORT =
  Number(process.env.PORT) || 3000;

async function startServer() {
  try {
    const database =
      await testDatabaseConnection();

    console.log("");
    console.log(
      "========================================="
    );

    console.log(
      " SGCF - Sistema de Gestion de Creditos"
    );

    console.log(
      "========================================="
    );

    console.log(
      `Base de datos conectada: ${database.database}`
    );

    app.listen(
      PORT,
      () => {
        console.log(
          `Servidor: http://localhost:${PORT}`
        );

        console.log(
          `Health: http://localhost:${PORT}/api/health`
        );

        console.log(
          "========================================="
        );

        console.log("");
      }
    );
  } catch (error) {
    console.error("");
    console.error(
      "No fue posible iniciar SGCF."
    );

    console.error(
      "Error de conexion MySQL:"
    );

    console.error(
      error.message
    );

    console.error("");

    process.exit(1);
  }
}

startServer();