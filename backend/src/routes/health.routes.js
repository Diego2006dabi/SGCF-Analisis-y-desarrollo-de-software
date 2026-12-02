"use strict";

const express = require("express");

const {
  testDatabaseConnection
} = require("../config/database");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const database =
      await testDatabaseConnection();

    return res.status(200).json({
      success: true,
      message:
        "SGCF API funcionando correctamente.",
      api: {
        status: "ONLINE"
      },
      database: {
        status: "CONNECTED",
        name: database.database,
        serverTime: database.serverTime
      }
    });
  } catch (error) {
    console.error(
      "Error verificando MySQL:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "La API esta activa, pero no fue posible conectar con MySQL.",
      api: {
        status: "ONLINE"
      },
      database: {
        status: "DISCONNECTED"
      }
    });
  }
});

module.exports = router;