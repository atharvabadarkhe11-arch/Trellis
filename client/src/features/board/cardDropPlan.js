function findCardLocation(board, cardId) {
  if (!board) {
    return null;
  }

  for (const list of board.lists || []) {
    const cardIndex = list.cards.findIndex((card) => card.id === cardId);

    if (cardIndex !== -1) {
      return {
        list,
        cardIndex
      };
    }
  }

  return null;
}

export function getCardDropPlan(board, cardId, targetCardId, targetListId) {
  if (!board || !cardId || !targetCardId || cardId === targetCardId) {
    return null;
  }

  const source = findCardLocation(board, cardId);
  const target = findCardLocation(board, targetCardId);

  if (!source || !target || target.list.id !== targetListId) {
    return null;
  }

  if (source.list.id === targetListId) {
    if (source.cardIndex < target.cardIndex) {
      const reorderSteps = target.cardIndex - source.cardIndex - 1;

      return {
        targetListId,
        requiresListMove: false,
        reorderDirection: reorderSteps > 0 ? "down" : null,
        reorderSteps
      };
    }

    const reorderSteps = source.cardIndex - target.cardIndex;

    return {
      targetListId,
      requiresListMove: false,
      reorderDirection: reorderSteps > 0 ? "up" : null,
      reorderSteps
    };
  }

  return {
    targetListId,
    requiresListMove: true,
    reorderDirection: target.cardIndex > 0 ? "down" : null,
    reorderSteps: target.cardIndex
  };
}
