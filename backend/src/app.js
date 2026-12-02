"use strict";

const express =
  require("express");

const path =
  require("path");

const cors =
  require("cors");

const helmet =
  require("helmet");

const morgan =
  require("morgan");

const session =
  require("express-session");

const healthRoutes =
  require("./routes/health.routes");

const schemaRoutes =
  require("./routes/schema.routes");

const clienteRoutes =
  require("./routes/cliente.routes");

const solicitudRoutes =
  require("./routes/solicitud.routes");

const productoCreditoRoutes =
  require(
    "./routes/productoCredito.routes"
  );

const documentoSolicitudRoutes =
  require(
    "./routes/documentoSolicitud.routes"
  );

const evaluacionRiesgoRoutes =
  require(
    "./routes/evaluacionRiesgo.routes"
  );

const decisionCreditoRoutes =
  require(
    "./routes/decisionCredito.routes"
  );

const contratoRoutes =
  require(
    "./routes/contrato.routes"
  );

const cuotaRoutes =
  require(
    "./routes/cuota.routes"
  );

const pagoRoutes =
  require(
    "./routes/pago.routes"
  );

const aplicacionPagoRoutes =
  require(
    "./routes/aplicacionPago.routes"
  );

const auditoriaRoutes =
  require(
    "./routes/auditoria.routes"
  );

const authRoutes =
  require(
    "./routes/auth.routes"
  );

const app =
  express();

app.disable(
  "x-powered-by"
);

app.use(
  helmet({
    crossOriginResourcePolicy:
      false
  })
);

app.use(
  cors({
    origin: true,
    credentials: true
  })
);

app.use(
  express.json({
    limit: "2mb"
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "2mb"
  })
);

app.use(
  session({
    name: "sgcf.sid",

    secret:
      process.env.SESSION_SECRET ||
      "sgcf-development-secret",

    resave: false,

    saveUninitialized: false,

    cookie: {
      httpOnly: true,

      secure:
        process.env.NODE_ENV ===
        "production",

      sameSite: "lax",

      maxAge:
        1000 *
        60 *
        60 *
        8
    }
  })
);

app.use(
  morgan("dev")
);

const frontendPath =
  path.resolve(
    __dirname,
    "../../frontend"
  );

app.use(
  "/frontend",
  express.static(frontendPath)
);

app.get(
  "/",
  (req, res) => {
    return res.redirect(
      "/frontend/pages/auth/login.html"
    );
  }
);

app.get(
  "/api",
  (req, res) => {
    return res.status(200).json({
      success: true,
      application: "Sistema de Gestion de Creditos Financieros",
      acronym: "SGCF",
      apiVersion: "1.0.0",
      message: "Backend SGCF disponible."
    });
  }
);

app.use(
  "/api/health",
  healthRoutes
);

app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/schema",
  schemaRoutes
);

app.use(
  "/api/clientes",
  clienteRoutes
);

app.use(
  "/api/solicitudes",
  solicitudRoutes
);

app.use(
  "/api/productos-credito",
  productoCreditoRoutes
);

app.use(
  "/api/documentos-solicitud",
  documentoSolicitudRoutes
);

app.use(
  "/api/evaluaciones-riesgo",
  evaluacionRiesgoRoutes
);

app.use(
  "/api/decisiones-credito",
  decisionCreditoRoutes
);

app.use(
  "/api/contratos",
  contratoRoutes
);

app.use(
  "/api/cuotas",
  cuotaRoutes
);

app.use(
  "/api/pagos",
  pagoRoutes
);

app.use(
  "/api/aplicaciones-pago",
  aplicacionPagoRoutes
);

app.use(
  "/api/auditoria",
  auditoriaRoutes
);

app.use(
  (req, res) => {
    return res
      .status(404)
      .json({
        success: false,
        message:
          "El recurso solicitado no existe."
      });
  }
);

app.use(
  (
    error,
    req,
    res,
    next
  ) => {
    console.error(
      "Error no controlado:",
      error
    );

    return res
      .status(
        error.status || 500
      )
      .json({
        success: false,

        message:
          error.message ||
          "Error interno del servidor.",

        ...(error.bloqueado_hasta
          ? {
              bloqueado_hasta:
                error.bloqueado_hasta
            }
          : {})
      });
  }
);

module.exports = app;