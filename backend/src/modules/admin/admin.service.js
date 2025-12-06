const User = require("./User");
const System = require("../metadata/System");
const Application = require("../metadata/Application");
const auditService = require("../audit/audit.service");

// Helper to safely get actor info
function getActorFromReq(req) {
  return {
    userEmail: req.headers["x-user-email"] || "unknown@local",
    userRole: req.headers["x-user-role"] || "system"
  };
}

// ---------- USERS ----------

async function listUsers() {
  return User.find({}).sort({ createdAt: -1 });
}

async function createUser(req, payload) {
  const actor = getActorFromReq(req);

  const user = new User({
    name: payload.name,
    email: payload.email,
    role: payload.role,
    status: payload.status || "active"
  });

  const saved = await user.save();

  await auditService.logAction({
    ...actor,
    action: "USER_CREATE",
    entityType: "User",
    entityId: saved._id.toString(),
    details: { email: saved.email, role: saved.role }
  });

  return saved;
}

async function updateUser(req, id, payload) {
  const actor = getActorFromReq(req);

  const updated = await User.findByIdAndUpdate(
    id,
    {
      name: payload.name,
      role: payload.role,
      status: payload.status
    },
    { new: true }
  );

  if (updated) {
    await auditService.logAction({
      ...actor,
      action: "USER_UPDATE",
      entityType: "User",
      entityId: updated._id.toString(),
      details: { email: updated.email, role: updated.role, status: updated.status }
    });
  }

  return updated;
}

async function deleteUser(req, id) {
  const actor = getActorFromReq(req);

  const existing = await User.findById(id);
  if (!existing) return;

  await User.findByIdAndDelete(id);

  await auditService.logAction({
    ...actor,
    action: "USER_DELETE",
    entityType: "User",
    entityId: id,
    details: { email: existing.email, role: existing.role }
  });
}

// ---------- ROLES (simple static list for hackathon) ----------

function listRoles() {
  return [
    {
      name: "admin",
      description: "Full access, manage users, roles and applications",
      permissions: ["*"]
    },
    {
      name: "developer",
      description: "Can view and edit lineage, metadata, troubleshoot issues",
      permissions: ["view_lineage", "edit_metadata", "view_reports"]
    },
    {
      name: "business",
      description: "Can view lineage, search data, export reports",
      permissions: ["view_lineage", "view_reports"]
    }
  ];
}

// ---------- SYSTEMS (Admin-flavoured wrappers) ----------

async function listSystems() {
  return System.find({}).sort({ name: 1 });
}

async function createSystem(req, payload) {
  const actor = getActorFromReq(req);

  const system = new System({
    name: payload.name,
    type: payload.type || "database",
    environment: payload.environment || "Dev"
  });

  const saved = await system.save();

  await auditService.logAction({
    ...actor,
    action: "SYSTEM_CREATE",
    entityType: "System",
    entityId: saved._id.toString(),
    details: { name: saved.name, type: saved.type, environment: saved.environment }
  });

  return saved;
}

async function updateSystem(req, id, payload) {
  const actor = getActorFromReq(req);

  const updated = await System.findByIdAndUpdate(
    id,
    {
      name: payload.name,
      type: payload.type,
      environment: payload.environment
    },
    { new: true }
  );

  if (updated) {
    await auditService.logAction({
      ...actor,
      action: "SYSTEM_UPDATE",
      entityType: "System",
      entityId: updated._id.toString(),
      details: { name: updated.name, type: updated.type, environment: updated.environment }
    });
  }

  return updated;
}

async function deleteSystem(req, id) {
  const actor = getActorFromReq(req);

  const existing = await System.findById(id);
  if (!existing) return;

  await System.findByIdAndDelete(id);

  await auditService.logAction({
    ...actor,
    action: "SYSTEM_DELETE",
    entityType: "System",
    entityId: id,
    details: { name: existing.name, type: existing.type }
  });
}

// ---------- APPLICATIONS ----------

async function listApplications() {
  return Application.find({}).sort({ name: 1 });
}

async function createApplication(req, payload) {
  const actor = getActorFromReq(req);

  const app = new Application({
    name: payload.name,
    owner: payload.owner,
    domain: payload.domain
  });

  const saved = await app.save();

  await auditService.logAction({
    ...actor,
    action: "APPLICATION_CREATE",
    entityType: "Application",
    entityId: saved._id.toString(),
    details: { name: saved.name, owner: saved.owner, domain: saved.domain }
  });

  return saved;
}

async function updateApplication(req, id, payload) {
  const actor = getActorFromReq(req);

  const updated = await Application.findByIdAndUpdate(
    id,
    {
      name: payload.name,
      owner: payload.owner,
      domain: payload.domain
    },
    { new: true }
  );

  if (updated) {
    await auditService.logAction({
      ...actor,
      action: "APPLICATION_UPDATE",
      entityType: "Application",
      entityId: updated._id.toString(),
      details: { name: updated.name, owner: updated.owner, domain: updated.domain }
    });
  }

  return updated;
}

async function deleteApplication(req, id) {
  const actor = getActorFromReq(req);

  const existing = await Application.findById(id);
  if (!existing) return;

  await Application.findByIdAndDelete(id);

  await auditService.logAction({
    ...actor,
    action: "APPLICATION_DELETE",
    entityType: "Application",
    entityId: id,
    details: { name: existing.name, owner: existing.owner }
  });
}

module.exports = {
  // users
  listUsers,
  createUser,
  updateUser,
  deleteUser,
  // roles
  listRoles,
  // systems
  listSystems,
  createSystem,
  updateSystem,
  deleteSystem,
  // applications
  listApplications,
  createApplication,
  updateApplication,
  deleteApplication
};
