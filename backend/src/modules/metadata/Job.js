const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    technology: { type: String, required: true }, // PySpark, SQL, SAS…
    application: { type: mongoose.Schema.Types.ObjectId, ref: "Application" },
    codeLocation: { type: String },
    schedule: { type: String },
    lastRunStatus: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);
