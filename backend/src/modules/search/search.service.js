const Dataset = require("../metadata/Dataset");
const Job = require("../metadata/Job");
const System = require("../metadata/System");
const Application = require("../metadata/Application");

function buildRegex(query) {
  if (!query) return null;
  return { $regex: query, $options: "i" };
}

async function globalSearch(filters) {
  const {
    query,
    types,
    technologies,  // <-- array of techs
    environments,  // <-- array of envs
    domain,
  } = filters;

  const nameRegex = buildRegex(query);

  const includeDatasets = !types.length || types.includes("dataset");
  const includeJobs = !types.length || types.includes("job");
  const includeSystems = !types.length || types.includes("system");
  const includeApps = !types.length || types.includes("application");

  const tasks = [];

  // DATASETS
  if (includeDatasets) {
    const df = {};
    if (nameRegex) df.name = nameRegex;
    if (domain) df.domain = domain;
    if (environments && environments.length) {
      df.environment = { $in: environments };
    }

    tasks.push(
      Dataset.find(df)
        .populate("system")
        .populate("application")
        .limit(50)
        .then((rows) => ({ key: "datasets", rows }))
    );
  }

  // JOBS
  if (includeJobs) {
    const jf = {};
    if (nameRegex) jf.name = nameRegex;
    if (technologies && technologies.length) {
      jf.technology = { $in: technologies };
    }
    // if you later add domain/env fields to Job model, you can filter those too

    tasks.push(
      Job.find(jf)
        .populate("application")
        .limit(50)
        .then((rows) => ({ key: "jobs", rows }))
    );
  }

  // SYSTEMS
  if (includeSystems) {
    const sf = {};
    if (nameRegex) sf.name = nameRegex;
    if (environments && environments.length) {
      sf.environment = { $in: environments };
    }

    tasks.push(
      System.find(sf)
        .limit(50)
        .then((rows) => ({ key: "systems", rows }))
    );
  }

  // APPLICATIONS
  if (includeApps) {
    const af = {};
    if (nameRegex) af.name = nameRegex;
    if (domain) af.domain = domain;

    tasks.push(
      Application.find(af)
        .limit(50)
        .then((rows) => ({ key: "applications", rows }))
    );
  }

  const results = {
    datasets: [],
    jobs: [],
    systems: [],
    applications: [],
  };

  const resolved = await Promise.all(tasks);

  for (const r of resolved) {
    results[r.key] = r.rows.map((row) => normalizeResult(r.key, row));
  }

  return results;
}

function normalizeResult(type, row) {
  const base = {
    id: row._id,
    type,
  };

  switch (type) {
    case "datasets":
      return {
        ...base,
        name: row.name,
        domain: row.domain,
        environment: row.environment,
        systemName: row.system?.name,
        applicationName: row.application?.name,
        tags: row.tags || [],
      };
    case "jobs":
      return {
        ...base,
        name: row.name,
        technology: row.technology,
        applicationName: row.application?.name,
        lastRunStatus: row.lastRunStatus,
      };
    case "systems":
      return {
        ...base,
        name: row.name,
        environment: row.environment,
        systemType: row.type,
      };
    case "applications":
      return {
        ...base,
        name: row.name,
        domain: row.domain,
        owner: row.owner,
      };
    default:
      return base;
  }
}

module.exports = {
  globalSearch,
};
