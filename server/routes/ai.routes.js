const express = require("express");
const aiController = require("../controllers/ai.controller");

const router = express.Router();

// Route: POST /api/ai/chat
router.post("/chat", aiController.chat);

module.exports = router;
