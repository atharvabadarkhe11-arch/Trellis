const {
  addMember,
  addComment,
  addChecklistItem,
  createCard,
  createList,
  deleteComment,
  deleteMember,
  deleteChecklistItem,
  deleteCard,
  deleteList,
  duplicateList,
  duplicateCard,
  archiveCard,
  deleteArchivedCard,
  archiveList,
  deleteArchivedList,
  getBoardDetails,
  moveCard,
  reorderCard,
  reorderList,
  restoreCard,
  restoreList,
  toggleChecklistItem,
  updateBoard,
  updateComment,
  updateChecklistItem,
  updateList,
  updateCard
} = require("../modules/board/boardService");
const { recordBoardActivity } = require("../modules/activity/activityService");
const { validateUpdateBoardPayload } = require("../validators/boardDetailsValidator");
const { validateCreateCardPayload } = require("../validators/boardValidator");
const { validateCreateChecklistItemPayload } = require("../validators/checklistValidator");
const { validateCreateCommentPayload } = require("../validators/commentValidator");
const { validateCreateMemberPayload } = require("../validators/memberValidator");
const { validateUpdateCardPayload } = require("../validators/cardUpdateValidator");
const { validateCreateListPayload } = require("../validators/listValidator");
const { validateMoveCardPayload } = require("../validators/moveValidator");
const {
  validateReorderCardPayload,
  validateReorderListPayload
} = require("../validators/reorderValidator");

function getBoard(req, res) {
  const board = getBoardDetails(req.params.boardId);

  if (!board) {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  return res.status(200).json({
    status: "success",
    message: "Board details loaded successfully.",
    board
  });
}

function updateBoardDetails(req, res) {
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

  recordBoardActivity(result.board, "Updated board details.");
  return res.status(200).json({
    status: "success",
    message: `Board updated: ${result.board.name}.`,
    board: result.board
  });
}

function createBoardCard(req, res) {
  const validation = validateCreateCardPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const result = createCard(req.params.boardId, req.params.listId, validation.value, req.user);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "LIST_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "List not found on this board."
    });
  }

  recordBoardActivity(result.board, `Created card "${result.card.title}" in ${result.listName}.`);
  return res.status(201).json({
    status: "success",
    message: `Card created in ${result.listName}.`,
    card: result.card,
    board: result.board
  });
}

function createBoardComment(req, res) {
  const validation = validateCreateCommentPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const result = addComment(req.params.boardId, req.params.cardId, validation.value, req.user);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "CARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Card not found on this board."
    });
  }

  recordBoardActivity(result.board, `Added a comment to "${result.card.title}".`);
  return res.status(201).json({
    status: "success",
    message: `Comment added in ${result.listName}.`,
    comment: result.comment,
    card: result.card,
    board: result.board
  });
}

function updateBoardComment(req, res) {
  const validation = validateCreateCommentPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const result = updateComment(req.params.boardId, req.params.cardId, req.params.commentId, validation.value);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "CARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Card not found on this board."
    });
  }

  if (result.errorCode === "COMMENT_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Comment not found on this card."
    });
  }

  recordBoardActivity(result.board, `Edited a comment on "${result.card.title}".`);
  return res.status(200).json({
    status: "success",
    message: `Comment updated in ${result.listName}.`,
    comment: result.comment,
    card: result.card,
    board: result.board
  });
}

function deleteBoardComment(req, res) {
  const result = deleteComment(req.params.boardId, req.params.cardId, req.params.commentId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "CARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Card not found on this board."
    });
  }

  if (result.errorCode === "COMMENT_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Comment not found on this card."
    });
  }

  recordBoardActivity(result.board, `Removed a comment from "${result.card.title}".`);
  return res.status(200).json({
    status: "success",
    message: `Comment removed from ${result.listName}.`,
    comment: result.comment,
    card: result.card,
    board: result.board
  });
}

function createBoardChecklistItem(req, res) {
  const validation = validateCreateChecklistItemPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const result = addChecklistItem(req.params.boardId, req.params.cardId, validation.value);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "CARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Card not found on this board."
    });
  }

  recordBoardActivity(result.board, `Added a checklist item to "${result.card.title}".`);
  return res.status(201).json({
    status: "success",
    message: `Checklist item added in ${result.listName}.`,
    checklistItem: result.checklistItem,
    card: result.card,
    board: result.board
  });
}

function toggleBoardChecklistItem(req, res) {
  const result = toggleChecklistItem(req.params.boardId, req.params.cardId, req.params.itemId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "CARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Card not found on this board."
    });
  }

  if (result.errorCode === "CHECKLIST_ITEM_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Checklist item not found on this card."
    });
  }

  recordBoardActivity(
    result.board,
    `${result.checklistItem.completed ? "Completed" : "Reopened"} a checklist item on "${result.card.title}".`
  );
  return res.status(200).json({
    status: "success",
    message: `Checklist item ${result.checklistItem.completed ? "completed" : "reopened"} in ${result.listName}.`,
    checklistItem: result.checklistItem,
    card: result.card,
    board: result.board
  });
}

function updateBoardChecklistItem(req, res) {
  const validation = validateCreateChecklistItemPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const result = updateChecklistItem(
    req.params.boardId,
    req.params.cardId,
    req.params.itemId,
    validation.value
  );

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "CARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Card not found on this board."
    });
  }

  if (result.errorCode === "CHECKLIST_ITEM_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Checklist item not found on this card."
    });
  }

  recordBoardActivity(result.board, `Edited a checklist item on "${result.card.title}".`);
  return res.status(200).json({
    status: "success",
    message: `Checklist item updated in ${result.listName}.`,
    checklistItem: result.checklistItem,
    card: result.card,
    board: result.board
  });
}

function deleteBoardChecklistItem(req, res) {
  const result = deleteChecklistItem(req.params.boardId, req.params.cardId, req.params.itemId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "CARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Card not found on this board."
    });
  }

  if (result.errorCode === "CHECKLIST_ITEM_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Checklist item not found on this card."
    });
  }

  recordBoardActivity(result.board, `Removed a checklist item from "${result.card.title}".`);
  return res.status(200).json({
    status: "success",
    message: `Checklist item removed from ${result.listName}.`,
    checklistItem: result.checklistItem,
    card: result.card,
    board: result.board
  });
}

function createBoardMember(req, res) {
  const validation = validateCreateMemberPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const result = addMember(req.params.boardId, validation.value);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "DUPLICATE_MEMBER") {
    return res.status(409).json({
      status: "error",
      message: "That member already exists on this board."
    });
  }

  recordBoardActivity(result.board, `Added member ${result.member.name}.`);
  return res.status(201).json({
    status: "success",
    message: `Member added: ${result.member.name}.`,
    member: result.member,
    board: result.board
  });
}

function createBoardList(req, res) {
  const validation = validateCreateListPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const result = createList(req.params.boardId, validation.value);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  recordBoardActivity(result.board, `Created list "${result.list.name}".`);
  return res.status(201).json({
    status: "success",
    message: `List created: ${result.list.name}.`,
    list: result.list,
    board: result.board
  });
}

function updateBoardList(req, res) {
  const validation = validateCreateListPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const result = updateList(req.params.boardId, req.params.listId, validation.value);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "LIST_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "List not found on this board."
    });
  }

  recordBoardActivity(result.board, `Updated list "${result.list.name}".`);
  return res.status(200).json({
    status: "success",
    message: `List updated: ${result.list.name}.`,
    list: result.list,
    board: result.board
  });
}

function duplicateBoardList(req, res) {
  const result = duplicateList(req.params.boardId, req.params.listId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "LIST_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "List not found on this board."
    });
  }

  recordBoardActivity(result.board, `Duplicated list "${result.list.name}".`);
  return res.status(201).json({
    status: "success",
    message: `List duplicated: ${result.list.name}.`,
    list: result.list,
    board: result.board
  });
}

function archiveBoardList(req, res) {
  const result = archiveList(req.params.boardId, req.params.listId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "LIST_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "List not found on this board."
    });
  }

  recordBoardActivity(result.board, `Archived list "${result.list.name}".`);
  return res.status(200).json({
    status: "success",
    message: `List archived: ${result.list.name}.`,
    list: result.list,
    board: result.board
  });
}

function restoreBoardList(req, res) {
  const result = restoreList(req.params.boardId, req.params.listId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "LIST_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Archived list not found on this board."
    });
  }

  recordBoardActivity(result.board, `Restored list "${result.list.name}" to the board.`);
  return res.status(200).json({
    status: "success",
    message: `List restored: ${result.list.name}.`,
    list: result.list,
    board: result.board
  });
}

function deleteArchivedBoardList(req, res) {
  const result = deleteArchivedList(req.params.boardId, req.params.listId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "LIST_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Archived list not found on this board."
    });
  }

  recordBoardActivity(result.board, `Deleted archived list "${result.list.name}".`);
  return res.status(200).json({
    status: "success",
    message: `Archived list deleted: ${result.list.name}.`,
    list: result.list,
    board: result.board
  });
}

function deleteBoardMember(req, res) {
  const result = deleteMember(req.params.boardId, req.params.memberId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "MEMBER_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Member not found on this board."
    });
  }

  if (result.errorCode === "LAST_MEMBER") {
    return res.status(400).json({
      status: "error",
      message: "At least one member must stay on the board."
    });
  }

  recordBoardActivity(result.board, `Removed member ${result.member.name}.`);
  return res.status(200).json({
    status: "success",
    message: `Member removed: ${result.member.name}.`,
    member: result.member,
    board: result.board
  });
}

function moveBoardCard(req, res) {
  const validation = validateMoveCardPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const result = moveCard(req.params.boardId, req.params.cardId, validation.value.targetListId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "CARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Card not found on this board."
    });
  }

  if (result.errorCode === "LIST_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Target list not found on this board."
    });
  }

  if (result.errorCode === "SAME_LIST") {
    return res.status(400).json({
      status: "error",
      message: "Card is already in that list."
    });
  }

  recordBoardActivity(result.board, `Moved "${result.card.title}" from ${result.fromListName} to ${result.toListName}.`);
  return res.status(200).json({
    status: "success",
    message: `Card moved from ${result.fromListName} to ${result.toListName}.`,
    card: result.card,
    board: result.board
  });
}

function reorderBoardCard(req, res) {
  const validation = validateReorderCardPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const result = reorderCard(req.params.boardId, req.params.cardId, validation.value.direction);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "CARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Card not found on this board."
    });
  }

  if (result.errorCode === "EDGE_REACHED") {
    return res.status(400).json({
      status: "error",
      message: `Card is already at the ${result.edge}.`
    });
  }

  recordBoardActivity(result.board, `Reordered "${result.card.title}" ${result.direction} in ${result.listName}.`);
  return res.status(200).json({
    status: "success",
    message: `Card moved ${result.direction} in ${result.listName}.`,
    card: result.card,
    board: result.board
  });
}

function reorderBoardList(req, res) {
  const validation = validateReorderListPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const result = reorderList(req.params.boardId, req.params.listId, validation.value.direction);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "LIST_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "List not found on this board."
    });
  }

  if (result.errorCode === "EDGE_REACHED") {
    return res.status(400).json({
      status: "error",
      message: `List is already at the ${result.edge}.`
    });
  }

  recordBoardActivity(result.board, `Moved list "${result.list.name}" ${result.direction}.`);
  return res.status(200).json({
    status: "success",
    message: `List moved ${result.direction}: ${result.list.name}.`,
    list: result.list,
    board: result.board
  });
}

function updateBoardCard(req, res) {
  const validation = validateUpdateCardPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const result = updateCard(req.params.boardId, req.params.cardId, validation.value);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "CARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Card not found on this board."
    });
  }

  recordBoardActivity(result.board, `Updated card "${result.card.title}".`);
  return res.status(200).json({
    status: "success",
    message: `Card updated in ${result.listName}.`,
    card: result.card,
    board: result.board
  });
}

function duplicateBoardCard(req, res) {
  const result = duplicateCard(req.params.boardId, req.params.cardId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "CARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Card not found on this board."
    });
  }

  recordBoardActivity(result.board, `Duplicated card "${result.card.title}".`);
  return res.status(201).json({
    status: "success",
    message: `Card duplicated in ${result.listName}.`,
    card: result.card,
    board: result.board
  });
}

function archiveBoardCard(req, res) {
  const result = archiveCard(req.params.boardId, req.params.cardId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "CARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Card not found on this board."
    });
  }

  recordBoardActivity(result.board, `Archived card "${result.card.title}" from ${result.listName}.`);
  return res.status(200).json({
    status: "success",
    message: `Card archived from ${result.listName}.`,
    card: result.card,
    board: result.board
  });
}

function restoreBoardCard(req, res) {
  const result = restoreCard(req.params.boardId, req.params.cardId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "CARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Archived card not found on this board."
    });
  }

  if (result.errorCode === "LIST_NOT_FOUND") {
    return res.status(400).json({
      status: "error",
      message: "Create at least one list before restoring an archived card."
    });
  }

  recordBoardActivity(result.board, `Restored card "${result.card.title}" to ${result.restoredToListName}.`);
  return res.status(200).json({
    status: "success",
    message: `Card restored to ${result.restoredToListName}.`,
    card: result.card,
    board: result.board
  });
}

function deleteArchivedBoardCard(req, res) {
  const result = deleteArchivedCard(req.params.boardId, req.params.cardId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "CARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Archived card not found on this board."
    });
  }

  recordBoardActivity(result.board, `Deleted archived card "${result.card.title}".`);
  return res.status(200).json({
    status: "success",
    message: `Archived card deleted: ${result.card.title}.`,
    card: result.card,
    board: result.board
  });
}

function deleteBoardCard(req, res) {
  const result = deleteCard(req.params.boardId, req.params.cardId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "CARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Card not found on this board."
    });
  }

  recordBoardActivity(result.board, `Deleted card "${result.card.title}" from ${result.listName}.`);
  return res.status(200).json({
    status: "success",
    message: `Card deleted from ${result.listName}.`,
    card: result.card,
    board: result.board
  });
}

function deleteBoardList(req, res) {
  const result = deleteList(req.params.boardId, req.params.listId);

  if (result.errorCode === "BOARD_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "Board not found for this demo step."
    });
  }

  if (result.errorCode === "LIST_NOT_FOUND") {
    return res.status(404).json({
      status: "error",
      message: "List not found on this board."
    });
  }

  recordBoardActivity(result.board, `Deleted list "${result.list.name}".`);
  return res.status(200).json({
    status: "success",
    message: `List deleted: ${result.list.name}.`,
    list: result.list,
    board: result.board
  });
}

module.exports = {
  getBoard,
  updateBoardDetails,
  createBoardMember,
  createBoardCard,
  createBoardComment,
  createBoardChecklistItem,
  createBoardList,
  updateBoardComment,
  deleteBoardComment,
  deleteBoardMember,
  deleteBoardChecklistItem,
  toggleBoardChecklistItem,
  updateBoardChecklistItem,
  updateBoardList,
  duplicateBoardList,
  archiveBoardList,
  restoreBoardList,
  deleteArchivedBoardList,
  moveBoardCard,
  reorderBoardCard,
  reorderBoardList,
  updateBoardCard,
  duplicateBoardCard,
  archiveBoardCard,
  restoreBoardCard,
  deleteArchivedBoardCard,
  deleteBoardCard,
  deleteBoardList
};
