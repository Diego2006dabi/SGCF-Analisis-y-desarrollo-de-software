"use strict";

const express = require("express");
const controller = require("../controllers/portal.controller");
const { requireAuth, requireRole } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/me", requireAuth, controller.resumen);
router.get("/destinatarios", requireAuth, requireRole("CLIENTE"), controller.destinatarios);
router.post("/transferencias", requireAuth, requireRole("CLIENTE"), controller.transferencia);
router.post("/solicitudes", requireAuth, requireRole("CLIENTE"), controller.crearSolicitud);
router.get("/solicitudes/:id", requireAuth, requireRole("CLIENTE"), controller.solicitudDetalle);
router.post("/pagos/proxima-cuota", requireAuth, requireRole("CLIENTE"), controller.pagarCredito);
router.post("/soporte", requireAuth, controller.soporte);
router.get("/soporte/config", requireAuth, controller.supportConfig);
router.get("/admin/resumen", requireAuth, requireRole("ADMINISTRADOR"), controller.adminResumen);
router.get("/admin/clientes", requireAuth, requireRole("ADMINISTRADOR"), controller.adminClientes);
router.get("/admin/clientes/:id", requireAuth, requireRole("ADMINISTRADOR"), controller.adminClienteDetalle);
router.get("/admin/usuarios", requireAuth, requireRole("ADMINISTRADOR"), controller.adminUsuarios);
router.get("/admin/movimientos", requireAuth, requireRole("ADMINISTRADOR"), controller.adminMovimientos);
router.get("/admin/soportes", requireAuth, requireRole("ADMINISTRADOR"), controller.adminSoportes);
router.patch("/admin/usuarios/:id/estado", requireAuth, requireRole("ADMINISTRADOR"), controller.adminUsuarioEstado);

module.exports = router;
