const service = require("./admin.service");

// USERS
async function getUsers(req, res, next) {
  try {
    const users = await service.listUsers();
    res.json(users);
  } catch (err) {
    next(err);
  }
}

async function addUser(req, res, next) {
  try {
    const user = await service.createUser(req, req.body);
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const user = await service.updateUser(req, req.params.id, req.body);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

async function removeUser(req, res, next) {
  try {
    await service.deleteUser(req, req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// ROLES
async function getRoles(req, res, next) {
  try {
    const roles = service.listRoles();
    res.json(roles);
  } catch (err) {
    next(err);
  }
}

// SYSTEMS
async function getSystems(req, res, next) {
  try {
    const systems = await service.listSystems();
    res.json(systems);
  } catch (err) {
    next(err);
  }
}

async function addSystem(req, res, next) {
  try {
    const system = await service.createSystem(req, req.body);
    res.status(201).json(system);
  } catch (err) {
    next(err);
  }
}

async function updateSystem(req, res, next) {
  try {
    const system = await service.updateSystem(req, req.params.id, req.body);
    res.json(system);
  } catch (err) {
    next(err);
  }
}

async function removeSystem(req, res, next) {
  try {
    await service.deleteSystem(req, req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// APPLICATIONS
async function getApplications(req, res, next) {
  try {
    const apps = await service.listApplications();
    res.json(apps);
  } catch (err) {
    next(err);
  }
}

async function addApplication(req, res, next) {
  try {
    const app = await service.createApplication(req, req.body);
    res.status(201).json(app);
  } catch (err) {
    next(err);
  }
}

async function updateApplication(req, res, next) {
  try {
    const app = await service.updateApplication(req, req.params.id, req.body);
    res.json(app);
  } catch (err) {
    next(err);
  }
}

async function removeApplication(req, res, next) {
  try {
    await service.deleteApplication(req, req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getUsers,
  addUser,
  updateUser,
  removeUser,
  getRoles,
  getSystems,
  addSystem,
  updateSystem,
  removeSystem,
  getApplications,
  addApplication,
  updateApplication,
  removeApplication
};
