"use strict";

const express = require("express");
const controller = require("../controllers/admin.controller");
const { asyncHandler } = require("../utils/http");
const { requireAuth, requireInternal, requireRole } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth, requireInternal);

router.get("/dashboard", asyncHandler(controller.dashboard));
router.get("/clients", asyncHandler(controller.clients));
router.get("/clients/:id", asyncHandler(controller.clientDetail));
router.get("/operations", asyncHandler(controller.operations));
router.get("/portfolio", asyncHandler(controller.portfolio));
router.get("/security-alerts", asyncHandler(controller.securityAlerts));
router.patch(
  "/security-alerts/:id",
  requireRole("ADMINISTRADOR", "SEGURIDAD"),
  asyncHandler(controller.resolveSecurityAlert)
);
router.get("/audit", requireRole("ADMINISTRADOR", "AUDITORIA"), asyncHandler(controller.auditLog));
router.get("/users", requireRole("ADMINISTRADOR"), asyncHandler(controller.users));
router.patch("/users/:id/status", requireRole("ADMINISTRADOR"), asyncHandler(controller.userStatus));

module.exports = router;
