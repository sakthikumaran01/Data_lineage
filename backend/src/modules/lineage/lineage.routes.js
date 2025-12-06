// src/modules/lineage/lineage.routes.js
const express = require("express");
const controller = require("./lineage.controller");

const router = express.Router();

// Ingest lineage events (called by collectors)
router.post("/events", controller.ingestEvent);

// Get lineage graph for a node
router.get("/graph", controller.getGraph);

// 🔹 NEW: find nodes by label (e.g. mart.daily_sales)
router.get("/nodes", controller.findNodeByLabel);

module.exports = router;
