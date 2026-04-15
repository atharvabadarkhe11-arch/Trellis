const express = require("express");
const {
  createBoardMember,
  createBoardCard,
  createBoardComment,
  createBoardChecklistItem,
  createBoardList,
  deleteBoardComment,
  deleteBoardMember,
  deleteBoardChecklistItem,
  deleteBoardCard,
  deleteBoardList,
  duplicateBoardList,
  duplicateBoardCard,
  archiveBoardCard,
  deleteArchivedBoardCard,
  archiveBoardList,
  deleteArchivedBoardList,
  getBoard,
  moveBoardCard,
  reorderBoardCard,
  reorderBoardList,
  restoreBoardCard,
  restoreBoardList,
  toggleBoardChecklistItem,
  updateBoardComment,
  updateBoardDetails,
  updateBoardChecklistItem,
  updateBoardList,
  updateBoardCard
} = require("../controllers/boardController");
const { requireDemoAuth } = require("../middlewares/requireDemoAuth");

const router = express.Router();

router.get("/:boardId", requireDemoAuth, getBoard);
router.patch("/:boardId", requireDemoAuth, updateBoardDetails);
router.post("/:boardId/members", requireDemoAuth, createBoardMember);
router.delete("/:boardId/members/:memberId", requireDemoAuth, deleteBoardMember);
router.post("/:boardId/lists", requireDemoAuth, createBoardList);
router.patch("/:boardId/lists/:listId", requireDemoAuth, updateBoardList);
router.post("/:boardId/lists/:listId/duplicate", requireDemoAuth, duplicateBoardList);
router.post("/:boardId/lists/:listId/archive", requireDemoAuth, archiveBoardList);
router.delete("/:boardId/lists/:listId/archive", requireDemoAuth, deleteArchivedBoardList);
router.post("/:boardId/lists/:listId/restore", requireDemoAuth, restoreBoardList);
router.patch("/:boardId/lists/:listId/reorder", requireDemoAuth, reorderBoardList);
router.delete("/:boardId/lists/:listId", requireDemoAuth, deleteBoardList);
router.post("/:boardId/lists/:listId/cards", requireDemoAuth, createBoardCard);
router.post("/:boardId/cards/:cardId/comments", requireDemoAuth, createBoardComment);
router.patch("/:boardId/cards/:cardId/comments/:commentId", requireDemoAuth, updateBoardComment);
router.delete("/:boardId/cards/:cardId/comments/:commentId", requireDemoAuth, deleteBoardComment);
router.post("/:boardId/cards/:cardId/checklist", requireDemoAuth, createBoardChecklistItem);
router.patch("/:boardId/cards/:cardId/checklist/:itemId", requireDemoAuth, toggleBoardChecklistItem);
router.patch("/:boardId/cards/:cardId/checklist/:itemId/text", requireDemoAuth, updateBoardChecklistItem);
router.delete("/:boardId/cards/:cardId/checklist/:itemId", requireDemoAuth, deleteBoardChecklistItem);
router.post("/:boardId/cards/:cardId/archive", requireDemoAuth, archiveBoardCard);
router.delete("/:boardId/cards/:cardId/archive", requireDemoAuth, deleteArchivedBoardCard);
router.post("/:boardId/cards/:cardId/restore", requireDemoAuth, restoreBoardCard);
router.delete("/:boardId/cards/:cardId", requireDemoAuth, deleteBoardCard);
router.post("/:boardId/cards/:cardId/duplicate", requireDemoAuth, duplicateBoardCard);
router.patch("/:boardId/cards/:cardId", requireDemoAuth, updateBoardCard);
router.patch("/:boardId/cards/:cardId/move", requireDemoAuth, moveBoardCard);
router.patch("/:boardId/cards/:cardId/reorder", requireDemoAuth, reorderBoardCard);

module.exports = router;
