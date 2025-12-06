// backend/src/modules/ingest/ingest.service.js
const Dataset = require("../metadata/Dataset");
const Job = require("../metadata/Job");
const System = require("../metadata/System");
const Application = require("../metadata/Application"); // optional now, future use
const LineageNode = require("../lineage/LineageNode");
const LineageEdge = require("../lineage/LineageEdge");

/**
 * Helper: find or create a System by name + environment.
 */
async function upsertSystem(systemName, environment) {
  if (!systemName) return null;

  const sys = await System.findOneAndUpdate(
    { name: systemName, environment },
    { name: systemName, environment, type: "database" },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  return sys;
}

/**
 * Helper: find or create Dataset metadata + lineage node.
 */
async function upsertDatasetWithNode(datasetName, options = {}) {
  const {
    domain = "Sales",
    environment = "Prod",
    systemName,
  } = options;

  let system = null;
  if (systemName) {
    system = await upsertSystem(systemName, environment);
  }

  const dataset = await Dataset.findOneAndUpdate(
    { name: datasetName },
    {
      name: datasetName,
      domain,
      environment,
      system: system ? system._id : undefined,
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  const node = await LineageNode.findOneAndUpdate(
    { refType: "dataset", refId: dataset._id },
    {
      refType: "dataset",
      refId: dataset._id,
      label: dataset.name,
      domain: dataset.domain,
      environment: dataset.environment,
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  return { dataset, node };
}

/**
 * Helper: find or create Job metadata + lineage node.
 */
async function upsertJobWithNode(jobDef = {}) {
  const {
    name,
    technology,
    domain = "Sales",
    environment = "Prod",
    applicationName,
  } = jobDef;

  if (!name) {
    throw new Error("Job name is required");
  }

  let application = null;
  if (applicationName) {
    application = await Application.findOneAndUpdate(
      { name: applicationName },
      { name: applicationName, domain },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  const job = await Job.findOneAndUpdate(
    { name },
    {
      name,
      technology,
      domain,
      environment,
      application: application ? application._id : undefined,
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  const node = await LineageNode.findOneAndUpdate(
    { refType: "job", refId: job._id },
    {
      refType: "job",
      refId: job._id,
      label: job.name,
      domain: job.domain,
      environment: job.environment,
      technology: job.technology,
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  return { job, node };
}

/**
 * Helper: ensure an edge exists between two nodes.
 */
async function upsertEdge(sourceNodeId, targetNodeId, relation, viewMode = "technical", runId) {
  const edge = await LineageEdge.findOneAndUpdate(
    {
      sourceNode: sourceNodeId,
      targetNode: targetNodeId,
      relation,
      viewMode,
      runId,
    },
    {
      sourceNode: sourceNodeId,
      targetNode: targetNodeId,
      relation,
      viewMode,
      runId,
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );
  return edge;
}

/**
 * Main service: ingest a lineage event.
 *
 * Expected payload shape:
 * {
 *   job: {
 *     name: "pyspark_aggregate_daily_sales",
 *     technology: "PySpark",
 *     domain: "Sales",
 *     environment: "Prod",
 *     applicationName: "Sales Reporting Suite",
 *     runId: "run_001"    // optional
 *   },
 *   inputs: [
 *     { type: "dataset", name: "raw.sales_transactions", systemName: "Oracle DWH Prod" }
 *   ],
 *   outputs: [
 *     { type: "dataset", name: "mart.daily_sales", systemName: "Teradata EDW Prod" }
 *   ]
 * }
 */
async function ingestLineageEvent(payload) {
  const { job: jobDef, inputs = [], outputs = [] } = payload;

  if (!jobDef || !jobDef.name) {
    throw new Error("job.name is required in payload");
  }

  const domain = jobDef.domain || "Sales";
  const environment = jobDef.environment || "Prod";
  const runId = jobDef.runId || undefined;

  // 1) Upsert Job node
  const { job, node: jobNode } = await upsertJobWithNode({
    ...jobDef,
    domain,
    environment,
  });

  // 2) Upsert datasets + edges: input dataset -> job (feeds)
  const inputResults = [];
  for (const inp of inputs) {
    if (!inp || !inp.name) continue;
    const { node: dsNode } = await upsertDatasetWithNode(inp.name, {
      domain: inp.domain || domain,
      environment: inp.environment || environment,
      systemName: inp.systemName,
    });

    await upsertEdge(dsNode._id, jobNode._id, "feeds", "technical", runId);
    inputResults.push(dsNode);
  }

  // 3) Upsert datasets + edges: job -> output dataset (produces)
  const outputResults = [];
  for (const out of outputs) {
    if (!out || !out.name) continue;
    const { node: dsNode } = await upsertDatasetWithNode(out.name, {
      domain: out.domain || domain,
      environment: out.environment || environment,
      systemName: out.systemName,
    });

    await upsertEdge(jobNode._id, dsNode._id, "produces", "technical", runId);
    outputResults.push(dsNode);
  }

  return {
    job: {
      id: job._id,
      name: job.name,
      technology: job.technology,
    },
    inputs: inputResults.map((n) => ({ id: n._id, label: n.label })),
    outputs: outputResults.map((n) => ({ id: n._id, label: n.label })),
  };
}

module.exports = {
  ingestLineageEvent,
};
