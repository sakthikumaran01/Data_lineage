const express = require("express");
const controller = require("./admin.controller");

const router = express.Router();

// USERS
router.get("/users", controller.getUsers);
router.post("/users", controller.addUser);
router.put("/users/:id", controller.updateUser);
router.delete("/users/:id", controller.removeUser);

// ROLES
router.get("/roles", controller.getRoles);

// SYSTEMS
router.get("/systems", controller.getSystems);
router.post("/systems", controller.addSystem);
router.put("/systems/:id", controller.updateSystem);
router.delete("/systems/:id", controller.removeSystem);

// APPLICATIONS
router.get("/applications", controller.getApplications);
router.post("/applications", controller.addApplication);
router.put("/applications/:id", controller.updateApplication);
router.delete("/applications/:id", controller.removeApplication);

module.exports = router;
