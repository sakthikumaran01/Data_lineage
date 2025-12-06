const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { connectDB } = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

const lineageRoutes = require("./modules/lineage/lineage.routes");
const metadataRoutes = require("./modules/metadata/metadata.routes");
const searchRoutes = require("./modules/search/search.routes");
const adminRoutes = require("./modules/admin/admin.routes");
const auditRoutes = require("./modules/audit/audit.routes");
const exportRoutes = require("./modules/export/export.routes");
const ingestRoutes = require("./modules/ingest/ingest.routes");

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Lineage API is running" });
});

// Routes
app.use("/api/lineage", lineageRoutes);
app.use("/api/metadata", metadataRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/audit", auditRoutes);
app.use("/api/export", exportRoutes);
app.use("/api/metadata", metadataRoutes);
app.use("/api/ingest", ingestRoutes);

// Error handler
app.use(errorHandler);

module.exports = app;
