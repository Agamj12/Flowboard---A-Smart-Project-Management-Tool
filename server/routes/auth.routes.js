const express = require("express");
const authController = require("../controllers/auth.controller");

const router = express.Router();

router.post("/register", authController.register);
router.post("/login", authController.login);
router.put("/update", authController.update);
router.post("/update", authController.update); // Support frontend fallback POST requests
router.post("/change-password", authController.changePassword);

module.exports = router;

