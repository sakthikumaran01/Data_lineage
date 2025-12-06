const express = require("express");
const controller = require("./audit.controller");

const router = express.Router();

router.get("/logs", controller.getLogs);

module.exports = router;
