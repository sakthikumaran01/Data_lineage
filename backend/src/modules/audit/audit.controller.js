const service = require("./audit.service");

// GET /api/audit/logs?limit=100
async function getLogs(req, res, next) {
  try {
    const { limit } = req.query;
    const logs = await service.listLogs({ limit });
    res.json(logs);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getLogs
};
