"use strict";

const express = require("express");
const controller = require("../controllers/workflow.controller");
const { asyncHandler } = require("../utils/http");
const { requireAuth, requireInternal, requireRole } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth, requireInternal);

router.get("/requests", asyncHandler(controller.requests));
router.get("/requests/:id", asyncHandler(controller.requestDetail));
router.get("/requests/:id/checklist", asyncHandler(controller.checklist));
router.get("/internal-users", asyncHandler(controller.internalUsers));
router.patch("/requests/:id/reassign", requireRole("ADMINISTRADOR", "ASESOR"), asyncHandler(controller.reassign));
router.post("/requests/:id/request-information", requireRole("ADMINISTRADOR", "ASESOR", "ANALISTA"), asyncHandler(controller.requestInformation));
router.post("/requests/:id/evaluation", requireRole("ADMINISTRADOR", "ANALISTA"), asyncHandler(controller.evaluate));
router.get("/decisions/pending", asyncHandler(controller.pendingDecisions));
router.post("/requests/:id/decision", requireRole("ADMINISTRADOR", "ANALISTA"), asyncHandler(controller.decide));
router.get("/formalization/pending", asyncHandler(controller.pendingFormalization));
router.post("/requests/:id/formalize", requireRole("ADMINISTRADOR", "FORMALIZACION"), asyncHandler(controller.formalize));

module.exports = router;
