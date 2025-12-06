const service = require("./search.service");

// GET /api/search
async function globalSearch(req, res, next) {
  try {
    const {
      query,
      type,
      tech,
      technology,
      env,
      environment,
      domain,
    } = req.query;

    // Normalize types
    const types = type
      ? String(type)
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean)
      : [];

    // 🔧 Normalize technology: accept both ?tech= and ?technology=
    const techRaw = technology || tech || "";
    const techList = techRaw
      ? String(techRaw)
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    // 🔧 Normalize environment: accept ?env= or ?environment=
    const envRaw = environment || env || "";
    const envList = envRaw
      ? String(envRaw)
          .split(",")
          .map((e) => e.trim())
          .filter(Boolean)
      : [];

    const filters = {
      query: query || "",
      types,
      technologies: techList,      // <-- plural now
      environments: envList,       // <-- plural now
      domain: domain || undefined,
    };

    const results = await service.globalSearch(filters);

    res.json({
      query: filters.query,
      filters,
      results,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  globalSearch,
};
