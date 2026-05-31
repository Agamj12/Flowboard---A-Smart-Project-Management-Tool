const express = require("express");
const projectController = require("../controllers/project.controller");

const router = express.Router();

router.get("/", projectController.getProjects);
router.post("/", projectController.createProject);
router.put("/:id", projectController.updateProject);
router.delete("/:id", projectController.deleteProject);
router.post("/:id/members", projectController.addMember);
router.get("/:id/members", projectController.getMembers);

module.exports = router;
