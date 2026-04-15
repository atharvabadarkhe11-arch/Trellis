export const defaultBoardFilters = {
  query: "",
  listId: "",
  assignee: "",
  label: "",
  priority: "",
  dueLabel: "",
  sortBy: "",
  showEmptyLists: ""
};

function normalizeText(value) {
  return String(value || "").trim().toLowerCase();
}

function hasCardFiltering(filters) {
  return Boolean(
    normalizeText(filters?.query) ||
      normalizeText(filters?.listId) ||
      normalizeText(filters?.assignee) ||
      normalizeText(filters?.label) ||
      normalizeText(filters?.priority) ||
      normalizeText(filters?.dueLabel)
  );
}

export function hasBoardCardFilters(filters) {
  return hasCardFiltering(filters);
}

export function hasActiveBoardFilters(filters) {
  return Boolean(
    hasCardFiltering(filters) ||
      normalizeText(filters?.sortBy) ||
      filters?.showEmptyLists === "true"
  );
}

const priorityRank = {
  high: 0,
  medium: 1,
  low: 2
};

const dueRank = {
  "Due today": 0,
  "Due tomorrow": 1,
  "Due Friday": 2,
  "Next week": 3,
  Completed: 4,
  "No due date": 5
};

function compareText(left, right) {
  return String(left || "").localeCompare(String(right || ""), undefined, {
    sensitivity: "base"
  });
}

function sortCards(cards, sortBy) {
  if (!sortBy) {
    return cards;
  }

  const sortedCards = [...cards];

  sortedCards.sort((left, right) => {
    if (sortBy === "title-asc") {
      return compareText(left.title, right.title);
    }

    if (sortBy === "title-desc") {
      return compareText(right.title, left.title);
    }

    if (sortBy === "priority-desc") {
      const priorityDifference =
        (priorityRank[left.priority] ?? Number.MAX_SAFE_INTEGER) -
        (priorityRank[right.priority] ?? Number.MAX_SAFE_INTEGER);

      if (priorityDifference !== 0) {
        return priorityDifference;
      }

      return compareText(left.title, right.title);
    }

    if (sortBy === "due-soon") {
      const dueDifference =
        (dueRank[left.dueLabel] ?? Number.MAX_SAFE_INTEGER) -
        (dueRank[right.dueLabel] ?? Number.MAX_SAFE_INTEGER);

      if (dueDifference !== 0) {
        return dueDifference;
      }

      return compareText(left.title, right.title);
    }

    return 0;
  });

  return sortedCards;
}

function sortListsForView(lists, filters) {
  if (
    filters?.showEmptyLists !== "true" ||
    !normalizeText(filters?.sortBy) ||
    !hasCardFiltering(filters)
  ) {
    return lists;
  }

  return lists
    .map((list, index) => ({
      list,
      index
    }))
    .sort((left, right) => {
      const leftHasCards = left.list.cards.length > 0;
      const rightHasCards = right.list.cards.length > 0;

      if (leftHasCards === rightHasCards) {
        return left.index - right.index;
      }

      return leftHasCards ? -1 : 1;
    })
    .map((entry) => entry.list);
}

export function getBoardFilterOptions(board) {
  if (!board) {
    return {
      lists: [],
      assignees: [],
      labels: [],
      dueLabels: []
    };
  }

  const lists = board.lists.map((list) => ({
    id: list.id,
    name: list.name,
    accent: list.accent
  }));
  const assignees = new Set();
  const labels = new Set();
  const dueLabels = new Set();

  board.members.forEach((member) => {
    if (member?.name) {
      assignees.add(member.name);
    }
  });

  board.lists.forEach((list) => {
    list.cards.forEach((card) => {
      if (card.assignee) {
        assignees.add(card.assignee);
      }

      if (card.label) {
        labels.add(card.label);
      }

      if (card.dueLabel) {
        dueLabels.add(card.dueLabel);
      }
    });
  });

  return {
    lists,
    assignees: Array.from(assignees).sort((left, right) => left.localeCompare(right)),
    labels: Array.from(labels).sort((left, right) => left.localeCompare(right)),
    dueLabels: Array.from(dueLabels).sort((left, right) => left.localeCompare(right))
  };
}

export function getBoardSearchSuggestions(board) {
  if (!board) {
    return [];
  }

  const suggestions = new Set();

  board.lists.forEach((list) => {
    if (list.name) {
      suggestions.add(list.name);
    }

    list.cards.forEach((card) => {
      if (card.title) {
        suggestions.add(card.title);
      }

      if (card.label) {
        suggestions.add(card.label);
      }

      if (card.assignee) {
        suggestions.add(card.assignee);
      }
    });
  });

  board.members.forEach((member) => {
    if (member?.name) {
      suggestions.add(member.name);
    }
  });

  return Array.from(suggestions).slice(0, 24);
}

export function countVisibleCards(board) {
  if (!board) {
    return 0;
  }

  return board.lists.reduce((total, list) => total + list.cards.length, 0);
}

export function filterBoardData(board, filters) {
  if (!board) {
    return null;
  }

  if (!hasActiveBoardFilters(filters)) {
    return board;
  }

  const normalizedQuery = normalizeText(filters.query);

  const shouldHideEmptyLists =
    hasCardFiltering(filters) && filters.showEmptyLists !== "true";

  const lists = board.lists
    .map((list) => {
      const totalCardCount = list.cards.length;

      if (filters.listId && list.id !== filters.listId) {
        return {
          ...list,
          totalCardCount,
          cards: []
        };
      }

      const cards = list.cards.filter((card) => {
        if (normalizedQuery) {
          const haystack = [
            list.name,
            card.title,
            card.description,
            card.label,
            card.assignee
          ]
            .join(" ")
            .toLowerCase();

          if (!haystack.includes(normalizedQuery)) {
            return false;
          }
        }

        if (filters.assignee && card.assignee !== filters.assignee) {
          return false;
        }

        if (filters.label && card.label !== filters.label) {
          return false;
        }

        if (filters.priority && card.priority !== filters.priority) {
          return false;
        }

        if (filters.dueLabel && card.dueLabel !== filters.dueLabel) {
          return false;
        }

        return true;
      });

      return {
        ...list,
        totalCardCount,
        cards: sortCards(cards, filters.sortBy)
      };
    });

  return {
    ...board,
    lists: shouldHideEmptyLists
      ? lists.filter((list) => list.cards.length > 0)
      : sortListsForView(lists, filters)
  };
}
