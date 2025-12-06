const System = require("./System");
const Application = require("./Application");
const Dataset = require("./Dataset");
const Job = require("./Job");

// SYSTEMS
async function listSystems({ domain, environment }) {
  const filter = {};
  if (environment) filter.environment = environment;
  // domain is usually on apps/datasets; keep system domain-free for now
  return System.find(filter).sort({ name: 1 });
}

async function createSystem(payload) {
  const system = new System({
    name: payload.name,
    type: payload.type || "database",
    environment: payload.environment || "Dev"
  });
  return system.save();
}

async function updateSystem(id, payload) {
  return System.findByIdAndUpdate(
    id,
    {
      name: payload.name,
      type: payload.type,
      environment: payload.environment
    },
    { new: true }
  );
}

async function deleteSystem(id) {
  await System.findByIdAndDelete(id);
}

// APPLICATIONS
async function listApplications({ domain }) {
  const filter = {};
  if (domain) filter.domain = domain;
  return Application.find(filter).sort({ name: 1 });
}

async function createApplication(payload) {
  const app = new Application({
    name: payload.name,
    owner: payload.owner,
    domain: payload.domain
  });
  return app.save();
}

async function updateApplication(id, payload) {
  return Application.findByIdAndUpdate(
    id,
    {
      name: payload.name,
      owner: payload.owner,
      domain: payload.domain
    },
    { new: true }
  );
}

async function deleteApplication(id) {
  await Application.findByIdAndDelete(id);
}

// DATASETS
async function listDatasets({ domain, environment, systemId, appId, search }) {
  const filter = {};
  if (domain) filter.domain = domain;
  if (environment) filter.environment = environment;
  if (systemId) filter.system = systemId;
  if (appId) filter.application = appId;
  if (search) {
    filter.name = { $regex: search, $options: "i" };
  }

  return Dataset.find(filter)
    .populate("system")
    .populate("application")
    .sort({ name: 1 });
}

async function createDataset(payload) {
  const ds = new Dataset({
    name: payload.name,
    type: payload.type || "table",
    domain: payload.domain,
    environment: payload.environment || "Dev",
    system: payload.system,
    application: payload.application,
    schema: payload.schema,
    owner: payload.owner,
    tags: payload.tags || []
  });
  return ds.save();
}

async function updateDataset(id, payload) {
  return Dataset.findByIdAndUpdate(
    id,
    {
      name: payload.name,
      type: payload.type,
      domain: payload.domain,
      environment: payload.environment,
      system: payload.system,
      application: payload.application,
      schema: payload.schema,
      owner: payload.owner,
      tags: payload.tags
    },
    { new: true }
  );
}

async function deleteDataset(id) {
  await Dataset.findByIdAndDelete(id);
}

// JOBS
async function listJobs({ domain, technology, appId, search }) {
  const filter = {};
  if (domain) filter.domain = domain; // we may later add domain to Job model explicitly
  if (technology) filter.technology = technology;
  if (appId) filter.application = appId;
  if (search) {
    filter.name = { $regex: search, $options: "i" };
  }

  return Job.find(filter)
    .populate("application")
    .sort({ name: 1 });
}

async function createJob(payload) {
  const job = new Job({
    name: payload.name,
    technology: payload.technology,
    application: payload.application,
    codeLocation: payload.codeLocation,
    schedule: payload.schedule,
    lastRunStatus: payload.lastRunStatus
  });
  return job.save();
}

async function updateJob(id, payload) {
  return Job.findByIdAndUpdate(
    id,
    {
      name: payload.name,
      technology: payload.technology,
      application: payload.application,
      codeLocation: payload.codeLocation,
      schedule: payload.schedule,
      lastRunStatus: payload.lastRunStatus
    },
    { new: true }
  );
}

async function deleteJob(id) {
  await Job.findByIdAndDelete(id);
}

module.exports = {
  listSystems,
  createSystem,
  updateSystem,
  deleteSystem,
  listApplications,
  createApplication,
  updateApplication,
  deleteApplication,
  listDatasets,
  createDataset,
  updateDataset,
  deleteDataset,
  listJobs,
  createJob,
  updateJob,
  deleteJob
};
