const mongoose = require("mongoose");

const systemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, required: true }, // database, mainframe, lake, etc.
    environment: { type: String, enum: ["Dev", "Test", "Prod"], default: "Dev" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("System", systemSchema);
