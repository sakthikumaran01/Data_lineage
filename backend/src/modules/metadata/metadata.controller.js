const service = require("./metadata.service");

// SYSTEMS
async function listSystems(req, res, next) {
  try {
    const { domain, environment } = req.query;
    const systems = await service.listSystems({ domain, environment });
    res.json(systems);
  } catch (err) {
    next(err);
  }
}

async function createSystem(req, res, next) {
  try {
    const system = await service.createSystem(req.body);
    res.status(201).json(system);
  } catch (err) {
    next(err);
  }
}

async function updateSystem(req, res, next) {
  try {
    const system = await service.updateSystem(req.params.id, req.body);
    res.json(system);
  } catch (err) {
    next(err);
  }
}

async function deleteSystem(req, res, next) {
  try {
    await service.deleteSystem(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// APPLICATIONS
async function listApplications(req, res, next) {
  try {
    const { domain } = req.query;
    const apps = await service.listApplications({ domain });
    res.json(apps);
  } catch (err) {
    next(err);
  }
}

async function createApplication(req, res, next) {
  try {
    const app = await service.createApplication(req.body);
    res.status(201).json(app);
  } catch (err) {
    next(err);
  }
}

async function updateApplication(req, res, next) {
  try {
    const app = await service.updateApplication(req.params.id, req.body);
    res.json(app);
  } catch (err) {
    next(err);
  }
}

async function deleteApplication(req, res, next) {
  try {
    await service.deleteApplication(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// DATASETS
async function listDatasets(req, res, next) {
  try {
    const { domain, environment, systemId, appId, search } = req.query;
    const datasets = await service.listDatasets({
      domain,
      environment,
      systemId,
      appId,
      search
    });
    res.json(datasets);
  } catch (err) {
    next(err);
  }
}

async function createDataset(req, res, next) {
  try {
    const ds = await service.createDataset(req.body);
    res.status(201).json(ds);
  } catch (err) {
    next(err);
  }
}

async function updateDataset(req, res, next) {
  try {
    const ds = await service.updateDataset(req.params.id, req.body);
    res.json(ds);
  } catch (err) {
    next(err);
  }
}

async function deleteDataset(req, res, next) {
  try {
    await service.deleteDataset(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// JOBS
async function listJobs(req, res, next) {
  try {
    const { domain, technology, appId, search } = req.query;
    const jobs = await service.listJobs({
      domain,
      technology,
      appId,
      search
    });
    res.json(jobs);
  } catch (err) {
    next(err);
  }
}

async function createJob(req, res, next) {
  try {
    const job = await service.createJob(req.body);
    res.status(201).json(job);
  } catch (err) {
    next(err);
  }
}

async function updateJob(req, res, next) {
  try {
    const job = await service.updateJob(req.params.id, req.body);
    res.json(job);
  } catch (err) {
    next(err);
  }
}

async function deleteJob(req, res, next) {
  try {
    await service.deleteJob(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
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
