const Dataset = require("../metadata/Dataset");
const Job = require("../metadata/Job");
const System = require("../metadata/System");
const LineageNode = require("./LineageNode");
const LineageEdge = require("./LineageEdge");


async function upsertSystem(name, env, type = "database") {
  if (!name) return null;
  return System.findOneAndUpdate(
    { name, environment: env },
    { name, environment: env, type },
    { new: true, upsert: true }
  );
}

async function upsertDataset(d, domain, env) {
  const system = await upsertSystem(d.system, env);
  return Dataset.findOneAndUpdate(
    { name: d.name, environment: env },
    {
      name: d.name,
      type: d.type || "table",
      domain,
      environment: env,
      system: system ? system._id : undefined
    },
    { new: true, upsert: true }
  );
}

async function upsertJob(jobPayload, domain) {
  return Job.findOneAndUpdate(
    { name: jobPayload.name },
    {
      name: jobPayload.name,
      technology: jobPayload.technology || jobPayload.language || "unknown",
      codeLocation: jobPayload.codeLocation
    },
    { new: true, upsert: true }
  );
}

async function ingestLineageEvent(event) {
  const domain = event.domain || null;
  const env = event.environment || "Dev";

  const job = await upsertJob(event.job, domain);
  const inputDatasets = await Promise.all(
    (event.inputs || []).map((d) => upsertDataset(d, domain, env))
  );
  const outputDatasets = await Promise.all(
    (event.outputs || []).map((d) => upsertDataset(d, domain, env))
  );

  const jobNode = await LineageNode.findOneAndUpdate(
    { refType: "job", refId: job._id },
    {
      refType: "job",
      refId: job._id,
      label: job.name,
      domain,
      environment: env,
      technology: job.technology
    },
    { new: true, upsert: true }
  );

  const inputNodes = await Promise.all(
    inputDatasets.map((ds) =>
      LineageNode.findOneAndUpdate(
        { refType: "dataset", refId: ds._id },
        {
          refType: "dataset",
          refId: ds._id,
          label: ds.name,
          domain: ds.domain,
          environment: ds.environment
        },
        { new: true, upsert: true }
      )
    )
  );

  const outputNodes = await Promise.all(
    outputDatasets.map((ds) =>
      LineageNode.findOneAndUpdate(
        { refType: "dataset", refId: ds._id },
        {
          refType: "dataset",
          refId: ds._id,
          label: ds.name,
          domain: ds.domain,
          environment: ds.environment
        },
        { new: true, upsert: true }
      )
    )
  );

  const edges = [];

  for (const n of inputNodes) {
    edges.push({
      sourceNode: n._id,
      targetNode: jobNode._id,
      relation: "feeds",
      runId: event.runId
    });
  }

  for (const n of outputNodes) {
    edges.push({
      sourceNode: jobNode._id,
      targetNode: n._id,
      relation: "produces",
      runId: event.runId
    });
  }

  if (edges.length > 0) {
    await LineageEdge.insertMany(edges);
  }

  return true;
}

async function getLineageGraph({ nodeId, depth, viewMode }) {
  if (!nodeId) {
    throw new Error("nodeId is required");
  }

  const cleanId = String(nodeId).trim();

  // 1) Center node
  const centerNode = await LineageNode.findById(cleanId);
  if (!centerNode) {
    const err = new Error("Node not found");
    err.statusCode = 404;
    throw err;
  }

  // 2) BFS over the lineage graph (both upstream + downstream, no depth limit)
  const visitedNodeIds = new Set();
  const visitedEdgeIds = new Set();
  const queue = [];

  visitedNodeIds.add(centerNode._id.toString());
  queue.push(centerNode._id);

  const allEdges = [];

  while (queue.length > 0) {
    const currentId = queue.shift();

    // Build edge filter: all edges touching this node (ignore viewMode for now)
    const edgeFilter = {
      $or: [{ sourceNode: currentId }, { targetNode: currentId }]
    };

    // If you later want to support technical/business views again:
    if (viewMode) {
      edgeFilter.viewMode = viewMode;
    }

    const edges = await LineageEdge.find(edgeFilter);

    for (const e of edges) {
      const edgeIdStr = e._id.toString();
      if (!visitedEdgeIds.has(edgeIdStr)) {
        visitedEdgeIds.add(edgeIdStr);
        allEdges.push(e);
      }

      // Neighbors: both ends of the edge
      const neighbors = [
        e.sourceNode.toString(),
        e.targetNode.toString()
      ];

      for (const nId of neighbors) {
        if (!visitedNodeIds.has(nId)) {
          visitedNodeIds.add(nId);
          queue.push(nId);
        }
      }
    }
  }

  // 3) Load all visited nodes in one shot
  const nodes = await LineageNode.find({
    _id: { $in: Array.from(visitedNodeIds) }
  });

  return {
    centerNodeId: centerNode._id,
    nodes,
    edges: allEdges
  };
}

async function findNodesByLabel(label) {
  const regex = new RegExp("^" + label + "$", "i");
  const nodes = await LineageNode.find({ label: regex }).limit(20);
  return nodes;
}

module.exports = {
  ingestLineageEvent,
  getLineageGraph,
  findNodesByLabel
};
