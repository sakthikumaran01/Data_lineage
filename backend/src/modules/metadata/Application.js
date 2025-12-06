const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    owner: { type: String },
    domain: { type: String } // Sales, Purchase, Revenue, etc.
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
