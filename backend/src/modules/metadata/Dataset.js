const mongoose = require("mongoose");

const datasetSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ["table", "view", "file", "topic"],
      default: "table"
    },
    domain: { type: String },
    environment: {
      type: String,
      enum: ["Dev", "Test", "Prod"],
      default: "Dev"
    },
    system: { type: mongoose.Schema.Types.ObjectId, ref: "System" },
    application: { type: mongoose.Schema.Types.ObjectId, ref: "Application" },
    schema: { type: Object },
    owner: { type: String },
    tags: [{ type: String }]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Dataset", datasetSchema);
