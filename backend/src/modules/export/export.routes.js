const express = require("express");
const controller = require("./export.controller");

const router = express.Router();

// Export lineage as raw JSON graph
router.post("/lineage/json", controller.exportLineageJson);

// Export lineage as Excel (nodes + edges sheets)
router.post("/lineage/excel", controller.exportLineageExcel);

// Export lineage as Word (summary + tables)
router.post("/lineage/word", controller.exportLineageWord);

module.exports = router;
