// backend/src/modules/ingest/ingest.routes.js
const express = require("express");
const router = express.Router();

const { ingestLineage, ingestDemoRetail } = require("./ingest.controller");

// Real-time lineage ingest
router.post("/lineage", ingestLineage);

// Convenience demo endpoint
router.post("/demo/retail", ingestDemoRetail);

module.exports = router;
