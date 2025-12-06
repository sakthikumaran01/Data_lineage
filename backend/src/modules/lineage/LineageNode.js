const mongoose = require("mongoose");

const lineageNodeSchema = new mongoose.Schema(
  {
    refType: { type: String, enum: ["dataset", "job"], required: true },
    refId: { type: mongoose.Schema.Types.ObjectId, required: true },
    label: { type: String },
    domain: { type: String },
    environment: { type: String },
    technology: { type: String },
    system: { type: mongoose.Schema.Types.ObjectId, ref: "System" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("LineageNode", lineageNodeSchema);
