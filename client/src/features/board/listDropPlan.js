function findListIndex(board, listId) {
  return board?.lists?.findIndex((list) => list.id === listId) ?? -1;
}

export function getListDropPlan(board, listId, targetListId) {
  if (!board || !listId || !targetListId || listId === targetListId) {
    return null;
  }

  const sourceIndex = findListIndex(board, listId);
  const targetIndex = findListIndex(board, targetListId);

  if (sourceIndex === -1 || targetIndex === -1) {
    return null;
  }

  if (sourceIndex < targetIndex) {
    const reorderSteps = targetIndex - sourceIndex - 1;

    return {
      targetListId,
      reorderDirection: reorderSteps > 0 ? "right" : null,
      reorderSteps
    };
  }

  const reorderSteps = sourceIndex - targetIndex;

  return {
    targetListId,
    reorderDirection: reorderSteps > 0 ? "left" : null,
    reorderSteps
  };
}
