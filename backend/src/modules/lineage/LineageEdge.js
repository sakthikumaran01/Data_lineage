const mongoose = require("mongoose");

const lineageEdgeSchema = new mongoose.Schema(
  {
    sourceNode: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LineageNode",
      required: true
    },
    targetNode: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LineageNode",
      required: true
    },
    relation: { type: String, enum: ["feeds", "produces"], required: true },
    viewMode: {
      type: String,
      enum: ["technical", "business"],
      default: "technical"
    },
    runId: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model("LineageEdge", lineageEdgeSchema);
