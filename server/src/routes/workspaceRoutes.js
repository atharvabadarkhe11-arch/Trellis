const express = require("express");
const {
  archiveWorkspaceBoard,
  createWorkspaceBoard,
  deleteWorkspaceBoard,
  duplicateWorkspaceBoard,
  getOverview,
  restoreWorkspaceBoard,
  toggleWorkspaceBoardStar,
  updateWorkspaceBoard
} = require("../controllers/workspaceController");
const { requireDemoAuth } = require("../middlewares/requireDemoAuth");

const router = express.Router();

router.get("/overview", requireDemoAuth, getOverview);
router.post("/boards", requireDemoAuth, createWorkspaceBoard);
router.patch("/boards/:boardId", requireDemoAuth, updateWorkspaceBoard);
router.patch("/boards/:boardId/star", requireDemoAuth, toggleWorkspaceBoardStar);
router.post("/boards/:boardId/archive", requireDemoAuth, archiveWorkspaceBoard);
router.post("/boards/:boardId/restore", requireDemoAuth, restoreWorkspaceBoard);
router.post("/boards/:boardId/duplicate", requireDemoAuth, duplicateWorkspaceBoard);
router.delete("/boards/:boardId", requireDemoAuth, deleteWorkspaceBoard);

module.exports = router;
