const mongoose = require("mongoose");

const AuditLogSchema = new mongoose.Schema(
  {
    userEmail: { type: String, required: true },
    userRole: { type: String },
    action: { type: String, required: true },        // e.g. "USER_CREATE", "SYSTEM_DELETE"
    entityType: { type: String },                    // "User", "System", "Application"
    entityId: { type: String },
    details: { type: Object }                        // free-form metadata
  },
  { timestamps: true }
);

module.exports = mongoose.model("AuditLog", AuditLogSchema);
