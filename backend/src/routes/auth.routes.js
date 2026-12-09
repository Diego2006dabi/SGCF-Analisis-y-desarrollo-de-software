"use strict";

const express = require("express");
const controller = require("../controllers/auth.controller");
const { asyncHandler } = require("../utils/http");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.post("/login", asyncHandler(controller.login));
router.post("/logout", asyncHandler(controller.logout));
router.get("/me", requireAuth, asyncHandler(controller.me));

module.exports = router;
