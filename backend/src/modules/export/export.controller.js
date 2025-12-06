const service = require("./export.service");

// POST /api/export/lineage/json
// Body: { "nodeId": "..." }
async function exportLineageJson(req, res, next) {
  try {
    const { nodeId, viewMode } = req.body || {};
    if (!nodeId) {
      return res.status(400).json({ error: "nodeId is required" });
    }

    const graph = await service.buildLineageGraph({ nodeId, viewMode });

    res.json({
      format: "json",
      centerNodeId: graph.centerNodeId,
      nodes: graph.nodes,
      edges: graph.edges
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/export/lineage/excel
// Body: { "nodeId": "..." }
async function exportLineageExcel(req, res, next) {
  try {
    const { nodeId, viewMode } = req.body || {};
    if (!nodeId) {
      return res.status(400).json({ error: "nodeId is required" });
    }

    const buffer = await service.buildLineageExcel({ nodeId, viewMode });

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="lineage_export_${nodeId}.xlsx"`
    );
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.send(buffer);
  } catch (err) {
    next(err);
  }
}

// POST /api/export/lineage/word
// Body: { "nodeId": "..." }
async function exportLineageWord(req, res, next) {
  try {
    const { nodeId, viewMode } = req.body || {};
    if (!nodeId) {
      return res.status(400).json({ error: "nodeId is required" });
    }

    const buffer = await service.buildLineageWord({ nodeId, viewMode });

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="lineage_export_${nodeId}.docx"`
    );
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );

    res.send(buffer);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  exportLineageJson,
  exportLineageExcel,
  exportLineageWord
};
