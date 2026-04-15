const {
  archiveBoard,
  createBoard,
  deleteBoard,
  duplicateBoard,
  restoreBoard,
  toggleBoardStar,
  updateBoard
} = require("../modules/board/boardService");
const { recordBoardActivity } = require("../modules/activity/activityService");
const { getWorkspaceOverview } = require("../modules/workspace/workspaceService");
const { validateUpdateBoardPayload } = require("../validators/boardDetailsValidator");

function getOverview(req, res) {
  const workspace = getWorkspaceOverview(req.user);

  return res.status(200).json({
    status: "success",
    message: "Workspace overview loaded successfully.",
    workspace
  });
}

function createWorkspaceBoard(req, res) {
  const validation = validateUpdateBoardPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const result = createBoard(validation.value, req.user);
  recordBoardActivity(result.board, "Created a new board from the workspace.");
  const workspace = getWorkspaceOverview(req.user);

  return res.status(201).json({
    status: "success",
    message: `Board created: ${result.board.name}.`,
    board: result.board,
    workspace
  });
}

function updateWorkspaceBoard(req, res) {
  const validation = validateUpdateBoardPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const result = updateBoard(req.params.boardId, validation.value);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  recordBoardActivity(result.board, "Updated board details from the workspace.");
  const workspace = getWorkspaceOverview(req.user);

  return res.status(200).json({
    status: "success",
    message: `Board updated from workspace: ${result.board.name}.`,
    board: result.board,
    workspace
  });
}

function toggleWorkspaceBoardStar(req, res) {
  const result = toggleBoardStar(req.params.boardId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  recordBoardActivity(
    result.board,
    result.board.isStarred ? "Starred this board from the workspace." : "Removed this board from starred."
  );
  const workspace = getWorkspaceOverview(req.user);

  return res.status(200).json({
    status: "success",
    message: `Board ${result.board.isStarred ? "starred" : "unstarred"}: ${result.board.name}.`,
    board: result.board,
    workspace
  });
}

function deleteWorkspaceBoard(req, res) {
  const result = deleteBoard(req.params.boardId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  recordBoardActivity(result.board, "Deleted this board from the workspace.");
  const workspace = getWorkspaceOverview(req.user);

  return res.status(200).json({
    status: "success",
    message: `Board deleted: ${result.board.name}.`,
    board: result.board,
    workspace
  });
}

function archiveWorkspaceBoard(req, res) {
  const result = archiveBoard(req.params.boardId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  recordBoardActivity(result.board, "Archived this board from the workspace.");
  const workspace = getWorkspaceOverview(req.user);

  return res.status(200).json({
    status: "success",
    message: `Board archived: ${result.board.name}.`,
    board: result.board,
    workspace
  });
}

function restoreWorkspaceBoard(req, res) {
  const result = restoreBoard(req.params.boardId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  recordBoardActivity(result.board, "Restored this board to the workspace.");
  const workspace = getWorkspaceOverview(req.user);

  return res.status(200).json({
    status: "success",
    message: `Board restored: ${result.board.name}.`,
    board: result.board,
    workspace
  });
}

function duplicateWorkspaceBoard(req, res) {
  const result = duplicateBoard(req.params.boardId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  recordBoardActivity(result.board, "Duplicated this board from the workspace.");
  const workspace = getWorkspaceOverview(req.user);

  return res.status(201).json({
    status: "success",
    message: `Board duplicated: ${result.board.name}.`,
    board: result.board,
    workspace
  });
}

module.exports = {
  getOverview,
  createWorkspaceBoard,
  updateWorkspaceBoard,
  toggleWorkspaceBoardStar,
  deleteWorkspaceBoard,
  archiveWorkspaceBoard,
  restoreWorkspaceBoard,
  duplicateWorkspaceBoard
};
