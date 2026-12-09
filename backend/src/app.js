"use strict";

const path = require("path");
const express = require("express");
const session = require("express-session");
const helmet = require("helmet");
const morgan = require("morgan");

const authRoutes = require("./routes/auth.routes");
const clientRoutes = require("./routes/client.routes");
const adminRoutes = require("./routes/admin.routes");
const workflowRoutes = require("./routes/workflow.routes");
const { testDatabaseConnection } = require("./config/database");
const { asyncHandler } = require("./utils/http");
const { notFound, errorHandler } = require("./middleware/error");

const app = express();
const frontendPath = path.resolve(__dirname, "../../frontend");

app.disable("x-powered-by");
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);
app.use(morgan("dev"));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    name: "sgcf.sid",
    secret: process.env.SESSION_SECRET || "sgcf-local-development-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 8 * 60 * 60 * 1000
    }
  })
);

app.get(
  "/api/health",
  asyncHandler(async (_req, res) => {
    const database = await testDatabaseConnection();
    res.json({
      success: true,
      message: "SGCF API funcionando correctamente.",
      api: { status: "ONLINE" },
      database: {
        status: database.connected ? "CONNECTED" : "DISCONNECTED",
        name: database.database,
        serverTime: database.serverTime
      }
    });
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/client", clientRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/workflow", workflowRoutes);

app.use("/frontend", express.static(frontendPath));
app.get("/", (_req, res) => {
  res.redirect("/frontend/pages/auth/login.html");
});

app.use("/api", notFound);
app.use(errorHandler);

module.exports = app;
