// backend/src/modules/ingest/ingest.controller.js
const { ingestLineageEvent } = require("./ingest.service");

/**
 * POST /api/ingest/lineage
 * Body: see ingestLineageEvent payload doc
 */
async function ingestLineage(req, res, next) {
  try {
    const result = await ingestLineageEvent(req.body || {});
    res.status(201).json({
      status: "ok",
      message: "Lineage ingested",
      result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Optional: a demo endpoint to quickly re-load the Retail example.
 * POST /api/ingest/demo/retail
 */
async function ingestDemoRetail(req, res, next) {
  try {
    // 1) PySpark job
    await ingestLineageEvent({
      job: {
        name: "pyspark_aggregate_daily_sales",
        technology: "PySpark",
        domain: "Sales",
        environment: "Prod",
        runId: "run_001",
      },
      inputs: [
        {
          type: "dataset",
          name: "raw.sales_transactions",
          systemName: "Oracle DWH Prod",
        },
      ],
      outputs: [
        {
          type: "dataset",
          name: "mart.daily_sales",
          systemName: "Teradata EDW Prod",
        },
      ],
    });

    // 2) SQL report job
    await ingestLineageEvent({
      job: {
        name: "sql_build_daily_sales_report",
        technology: "SQL",
        domain: "Sales",
        environment: "Prod",
        runId: "run_002",
      },
      inputs: [
        {
          type: "dataset",
          name: "mart.daily_sales",
          systemName: "Teradata EDW Prod",
        },
      ],
      outputs: [
        {
          type: "dataset",
          name: "rpt.daily_sales_summary",
          systemName: "Teradata EDW Prod",
        },
      ],
    });

    res.json({
      status: "ok",
      message: "Demo retail lineage ingested",
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  ingestLineage,
  ingestDemoRetail,
};
