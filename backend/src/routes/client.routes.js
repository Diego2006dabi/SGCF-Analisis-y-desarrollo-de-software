"use strict";

const express = require("express");
const controller = require("../controllers/client.controller");
const { asyncHandler } = require("../utils/http");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth, requireRole("CLIENTE"));

router.get("/dashboard", asyncHandler(controller.dashboard));
router.get("/requests", asyncHandler(controller.requests));
router.get("/requests/:id", asyncHandler(controller.requestDetail));
router.post("/requests", asyncHandler(controller.createRequest));
router.get("/products", asyncHandler(controller.products));
router.get("/documents", asyncHandler(controller.documents));
router.get("/profile", asyncHandler(controller.profile));
router.get("/movements", asyncHandler(controller.movements));
router.post("/transfers", asyncHandler(controller.transfer));
router.post("/loans/:contractId/pay-next", asyncHandler(controller.payNextQuota));

module.exports = router;
