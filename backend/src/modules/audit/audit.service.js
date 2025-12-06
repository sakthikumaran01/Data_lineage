const AuditLog = require("./AuditLog");

async function logAction({ userEmail, userRole, action, entityType, entityId, details }) {
  if (!userEmail) {
    userEmail = "system@local";
  }

  const log = new AuditLog({
    userEmail,
    userRole,
    action,
    entityType,
    entityId,
    details
  });

  return log.save();
}

// For Audit & Logs tab
async function listLogs({ limit = 100 }) {
  const safeLimit = Math.min(Number(limit) || 100, 500);
  return AuditLog.find({})
    .sort({ createdAt: -1 })
    .limit(safeLimit);
}

module.exports = {
  logAction,
  listLogs
};
