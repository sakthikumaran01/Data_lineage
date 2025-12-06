const express = require("express");
const controller = require("./metadata.controller");

const router = express.Router();

// SYSTEMS
router.get("/systems", controller.listSystems);
router.post("/systems", controller.createSystem);
router.put("/systems/:id", controller.updateSystem);
router.delete("/systems/:id", controller.deleteSystem);

// APPLICATIONS
router.get("/applications", controller.listApplications);
router.post("/applications", controller.createApplication);
router.put("/applications/:id", controller.updateApplication);
router.delete("/applications/:id", controller.deleteApplication);

// DATASETS
router.get("/datasets", controller.listDatasets);
router.post("/datasets", controller.createDataset);
router.put("/datasets/:id", controller.updateDataset);
router.delete("/datasets/:id", controller.deleteDataset);

// JOBS
router.get("/jobs", controller.listJobs);
router.post("/jobs", controller.createJob);
router.put("/jobs/:id", controller.updateJob);
router.delete("/jobs/:id", controller.deleteJob);

module.exports = router;
