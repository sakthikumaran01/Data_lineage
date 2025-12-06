const express = require("express");
const controller = require("./search.controller");

const router = express.Router();

// GET /api/search
router.get("/", controller.globalSearch);

module.exports = router;
