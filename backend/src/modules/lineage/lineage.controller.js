// src/modules/lineage/lineage.controller.js
const service = require("./lineage.service");

// POST /api/lineage/events
async function ingestEvent(req, res, next) {
  try {
    await service.ingestLineageEvent(req.body);
    res.status(201).json({ message: "Lineage event stored" });
  } catch (err) {
    next(err);
  }
}

// GET /api/lineage/graph?nodeId=...&depth=&viewMode=
async function getGraph(req, res, next) {
  try {
    const { nodeId, depth, viewMode } = req.query;
    const graph = await service.getLineageGraph({ nodeId, depth, viewMode });
    res.json(graph);
  } catch (err) {
    next(err);
  }
}

// 🔹 NEW: GET /api/lineage/nodes?label=mart.daily_sales
async function findNodeByLabel(req, res, next) {
  try {
    const { label } = req.query;
    if (!label) {
      return res.status(400).json({ error: "label is required" });
    }
    const nodes = await service.findNodesByLabel(label);
    res.json(nodes);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  ingestEvent,
  getGraph,
  findNodeByLabel
};
