const express = require("express");
const authRoutes = require("./authRoutes");
const boardRoutes = require("./boardRoutes");
const healthRoutes = require("./healthRoutes");
const workspaceRoutes = require("./workspaceRoutes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/boards", boardRoutes);
router.use("/workspace", workspaceRoutes);
router.use("/", healthRoutes);

module.exports = router;
