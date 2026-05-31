const express = require("express");
const workspaceController = require("../controllers/workspace.controller");

const router = express.Router();

router.get("/comments", workspaceController.getComments);
router.post("/comments", workspaceController.addComment);

router.get("/activities", workspaceController.getActivities);
router.post("/activities", workspaceController.addActivity);

router.get("/notifications", workspaceController.getNotifications);
router.put("/notifications/read-all", workspaceController.markAllRead);
router.put("/notifications/:id/read", workspaceController.markRead);

module.exports = router;
