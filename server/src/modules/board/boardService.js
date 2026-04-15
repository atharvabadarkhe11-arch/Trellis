const { getBoardActivity } = require("../activity/activityService");

const boardCatalog = {
  board_001: {
    id: "board_001",
    name: "Product Sprint",
    description: "Plan, refine, and track the next sprint deliverables.",
    visibility: "Private",
    isStarred: true,
    theme: "linear-gradient(135deg, #f7b267 0%, #f4845f 100%)",
    members: [
      { id: "member_001", name: "Demo User" },
      { id: "member_002", name: "Anaya" },
      { id: "member_003", name: "Rohan" }
    ],
    progress: {
      completedCards: 44,
      doneCount: 4,
      dueSoonCount: 2
    },
    lists: [
      {
        id: "list_001",
        name: "Ideas",
        accent: "#f7b267",
        cards: [
          {
            id: "card_001",
            title: "Capture feedback from last sprint retro",
            description: "Gather recurring pain points and convert them into actionable work.",
            assignee: "Demo User",
            dueLabel: "Due tomorrow",
            label: "Discovery",
            priority: "medium",
            checklist: [
              {
                id: "check_001",
                text: "Collect the top three blockers from the retro",
                completed: true
              },
              {
                id: "check_002",
                text: "Turn blockers into sprint-ready tasks",
                completed: false
              }
            ],
            comments: [
              {
                id: "comment_001",
                author: "Demo User",
                text: "Let's turn the repeated blockers into three concrete action items before planning.",
                createdAtLabel: "Today"
              }
            ]
          },
          {
            id: "card_002",
            title: "Outline metrics for board analytics",
            description: "Define the first dashboard counters we want visible in the app.",
            assignee: "Anaya",
            dueLabel: "Due Friday",
            label: "Planning",
            priority: "low"
          }
        ]
      },
      {
        id: "list_002",
        name: "In Progress",
        accent: "#f4845f",
        cards: [
          {
            id: "card_003",
            title: "Design board details page layout",
            description: "Create the board shell and responsive list columns for the app.",
            assignee: "Rohan",
            dueLabel: "Due today",
            label: "Design",
            priority: "high",
            checklist: [
              {
                id: "check_003",
                text: "Finalize the board hero spacing",
                completed: true
              },
              {
                id: "check_004",
                text: "Polish the card summary badges",
                completed: false
              },
              {
                id: "check_005",
                text: "Review the mobile stacking behavior",
                completed: false
              }
            ],
            comments: [
              {
                id: "comment_002",
                author: "Rohan",
                text: "The header needs a stronger CTA so board settings stay easy to reach.",
                createdAtLabel: "Yesterday"
              },
              {
                id: "comment_003",
                author: "Demo User",
                text: "Let's keep the edit action in the hero instead of hiding it in a menu.",
                createdAtLabel: "Yesterday"
              }
            ]
          },
          {
            id: "card_004",
            title: "Set up protected board API route",
            description: "Return one demo board with lists and cards using the session token.",
            assignee: "Demo User",
            dueLabel: "Due today",
            label: "Backend",
            priority: "high"
          }
        ]
      },
      {
        id: "list_003",
        name: "Done",
        accent: "#84dcc6",
        cards: [
          {
            id: "card_005",
            title: "Approve sprint goal wording",
            description: "The product goal statement is finalized and ready for kickoff.",
            assignee: "Anaya",
            dueLabel: "Completed",
            label: "Review",
            priority: "low"
          }
        ]
      }
    ]
  },
  board_002: {
    id: "board_002",
    name: "Marketing Launch",
    description: "Coordinate content, approvals, and campaign timing.",
    visibility: "Private",
    isStarred: false,
    theme: "linear-gradient(135deg, #84dcc6 0%, #4f9d9d 100%)",
    members: [
      { id: "member_001", name: "Demo User" },
      { id: "member_004", name: "Siya" },
      { id: "member_005", name: "Kabir" }
    ],
    progress: {
      completedCards: 58,
      doneCount: 7,
      dueSoonCount: 1
    },
    lists: [
      {
        id: "list_004",
        name: "Backlog",
        accent: "#84dcc6",
        cards: [
          {
            id: "card_006",
            title: "Draft social launch sequence",
            description: "Prepare the first three posts and approval notes.",
            assignee: "Siya",
            dueLabel: "Due Thursday",
            label: "Content",
            priority: "medium"
          }
        ]
      },
      {
        id: "list_005",
        name: "Review",
        accent: "#4f9d9d",
        cards: [
          {
            id: "card_007",
            title: "Approve landing page headline",
            description: "Finalize the launch headline before publishing assets.",
            assignee: "Kabir",
            dueLabel: "Due tomorrow",
            label: "Copy",
            priority: "high",
            checklist: [
              {
                id: "check_006",
                text: "Align the headline with product positioning",
                completed: true
              },
              {
                id: "check_007",
                text: "Get final approval from marketing",
                completed: false
              }
            ],
            comments: [
              {
                id: "comment_004",
                author: "Kabir",
                text: "Waiting on the final positioning line before I lock the headline.",
                createdAtLabel: "This week"
              }
            ]
          }
        ]
      },
      {
        id: "list_006",
        name: "Published",
        accent: "#c9f2e6",
        cards: [
          {
            id: "card_008",
            title: "Email teaser sent",
            description: "The teaser campaign went out to the launch audience.",
            assignee: "Demo User",
            dueLabel: "Completed",
            label: "Campaign",
            priority: "low"
          }
        ]
      }
    ]
  },
  board_003: {
    id: "board_003",
    name: "Design Requests",
    description: "Collect design tasks and move them through review.",
    visibility: "Private",
    isStarred: false,
    theme: "linear-gradient(135deg, #a3bffa 0%, #6b7fd7 100%)",
    members: [
      { id: "member_001", name: "Demo User" },
      { id: "member_006", name: "Ira" }
    ],
    progress: {
      completedCards: 33,
      doneCount: 2,
      dueSoonCount: 1
    },
    lists: [
      {
        id: "list_007",
        name: "Requested",
        accent: "#a3bffa",
        cards: [
          {
            id: "card_009",
            title: "New dashboard empty state illustration",
            description: "Explore concepts for the first empty workspace experience.",
            assignee: "Ira",
            dueLabel: "Due Monday",
            label: "Illustration",
            priority: "medium"
          }
        ]
      },
      {
        id: "list_008",
        name: "Doing",
        accent: "#6b7fd7",
        cards: [
          {
            id: "card_010",
            title: "Refine board header spacing",
            description: "Polish the visual hierarchy of the board hero area.",
            assignee: "Demo User",
            dueLabel: "Due today",
            label: "UI",
            priority: "high"
          }
        ]
      },
      {
        id: "list_009",
        name: "Approved",
        accent: "#d6ddff",
        cards: [
          {
            id: "card_011",
            title: "Workspace card hover interaction",
            description: "The hover state direction is approved for implementation.",
            assignee: "Ira",
            dueLabel: "Completed",
            label: "Interaction",
            priority: "low"
          }
        ]
      }
    ]
  }
};

let nextCardSequence = 100;
let nextListSequence = 100;
let nextMemberSequence = 100;
let nextCommentSequence = 100;
let nextChecklistSequence = 100;
let nextBoardSequence = 100;

function getDoneListNames() {
  return new Set(["done", "published", "approved"]);
}

function isDueSoonCard(card) {
  return ["Due today", "Due tomorrow"].includes(card.dueLabel);
}

function buildBoardProgress(board) {
  const doneListNames = getDoneListNames();
  const totalCards = board.lists.reduce((total, list) => total + list.cards.length, 0);
  const doneCount = board.lists.reduce((total, list) => {
    return doneListNames.has(list.name.toLowerCase())
      ? total + list.cards.length
      : total;
  }, 0);
  const dueSoonCount = board.lists.reduce((total, list) => {
    return (
      total +
      list.cards.filter((card) => !doneListNames.has(list.name.toLowerCase()) && isDueSoonCard(card))
        .length
    );
  }, 0);

  return {
    completedCards: totalCards === 0 ? 0 : Math.round((doneCount / totalCards) * 100),
    doneCount,
    dueSoonCount
  };
}

function buildBoardSnapshot(board) {
  const snapshot = structuredClone(board);
  snapshot.isArchived = Boolean(snapshot.isArchived);
  snapshot.archivedCards = Array.isArray(snapshot.archivedCards) ? snapshot.archivedCards : [];
  snapshot.archivedLists = Array.isArray(snapshot.archivedLists) ? snapshot.archivedLists : [];
  snapshot.progress = buildBoardProgress(snapshot);
  snapshot.recentActivity = getBoardActivity(snapshot.id);

  return snapshot;
}

function getBoardDetails(boardId) {
  const board = boardCatalog[boardId];

  return board && !board.isArchived ? buildBoardSnapshot(board) : null;
}

function findCardLocation(board, cardId) {
  for (const list of board.lists) {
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

function buildBoardSummary(board) {
  return {
    id: board.id,
    name: board.name,
    description: board.description,
    visibility: board.visibility,
    isStarred: Boolean(board.isStarred),
    isArchived: Boolean(board.isArchived),
    archivedAt: board.archivedAt || "",
    archivedAtLabel: board.archivedAtLabel || "",
    listCount: board.lists.length,
    cardCount: board.lists.reduce((total, list) => total + list.cards.length, 0),
    progress: buildBoardProgress(board),
    theme: board.theme,
    members: structuredClone(board.members)
  };
}

function getBoardSummaries() {
  return Object.values(boardCatalog)
    .filter((board) => !board.isArchived)
    .map(buildBoardSummary);
}

function getArchivedBoardSummaries() {
  return Object.values(boardCatalog)
    .filter((board) => board.isArchived)
    .map(buildBoardSummary);
}

function createBoard(payload, user) {
  const boardId = `board_${String(nextBoardSequence).padStart(3, "0")}`;
  const board = {
    id: boardId,
    name: payload.name,
    description: payload.description,
    visibility: payload.visibility,
    isArchived: false,
    isStarred: false,
    theme: payload.theme,
    members: [
      {
        id: "member_001",
        name: user?.name || "Demo User"
      }
    ],
    progress: {
      completedCards: 0,
      doneCount: 0,
      dueSoonCount: 0
    },
    archivedCards: [],
    archivedLists: [],
    lists: []
  };

  nextBoardSequence += 1;
  boardCatalog[boardId] = board;

  return {
    board: buildBoardSnapshot(board)
  };
}

function duplicateBoard(boardId) {
  const sourceBoard = boardCatalog[boardId];

  if (!sourceBoard) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const duplicatedBoardId = `board_${String(nextBoardSequence).padStart(3, "0")}`;
  const board = structuredClone(sourceBoard);

  board.id = duplicatedBoardId;
  board.name = `${sourceBoard.name} (Copy)`;
  board.isArchived = false;
  board.isStarred = false;
  delete board.archivedAt;
  delete board.archivedAtLabel;

  nextBoardSequence += 1;
  boardCatalog[duplicatedBoardId] = board;

  return {
    board: buildBoardSnapshot(board)
  };
}

function deleteBoard(boardId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  delete boardCatalog[boardId];

  return {
    board: buildBoardSnapshot(board)
  };
}

function archiveBoard(boardId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  board.isArchived = true;
  board.archivedAt = new Date().toISOString();
  board.archivedAtLabel = "Just now";

  return {
    board: buildBoardSnapshot(board)
  };
}

function restoreBoard(boardId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  board.isArchived = false;
  delete board.archivedAt;
  delete board.archivedAtLabel;

  return {
    board: buildBoardSnapshot(board)
  };
}

function updateBoard(boardId, payload) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  board.name = payload.name;
  board.description = payload.description;
  board.visibility = payload.visibility;
  board.theme = payload.theme;

  return {
    board: buildBoardSnapshot(board)
  };
}

function toggleBoardStar(boardId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  board.isStarred = !board.isStarred;

  return {
    board: buildBoardSnapshot(board)
  };
}

function addComment(boardId, cardId, payload, user) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const sourceList = board.lists.find((list) => list.cards.some((card) => card.id === cardId));

  if (!sourceList) {
    return {
      errorCode: "CARD_NOT_FOUND"
    };
  }

  const card = sourceList.cards.find((item) => item.id === cardId);
  card.comments = Array.isArray(card.comments) ? card.comments : [];

  const comment = {
    id: `comment_${String(nextCommentSequence).padStart(3, "0")}`,
    author: user?.name || "Demo User",
    text: payload.text,
    createdAtLabel: "Just now"
  };

  nextCommentSequence += 1;
  card.comments.push(comment);

  return {
    card: structuredClone(card),
    comment: structuredClone(comment),
    listName: sourceList.name,
    board: buildBoardSnapshot(board)
  };
}

function updateComment(boardId, cardId, commentId, payload) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const sourceList = board.lists.find((list) => list.cards.some((card) => card.id === cardId));

  if (!sourceList) {
    return {
      errorCode: "CARD_NOT_FOUND"
    };
  }

  const card = sourceList.cards.find((item) => item.id === cardId);
  card.comments = Array.isArray(card.comments) ? card.comments : [];

  const comment = card.comments.find((item) => item.id === commentId);

  if (!comment) {
    return {
      errorCode: "COMMENT_NOT_FOUND"
    };
  }

  comment.text = payload.text;
  comment.createdAtLabel = "Edited just now";

  return {
    card: structuredClone(card),
    comment: structuredClone(comment),
    listName: sourceList.name,
    board: buildBoardSnapshot(board)
  };
}

function deleteComment(boardId, cardId, commentId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const sourceList = board.lists.find((list) => list.cards.some((card) => card.id === cardId));

  if (!sourceList) {
    return {
      errorCode: "CARD_NOT_FOUND"
    };
  }

  const card = sourceList.cards.find((item) => item.id === cardId);
  card.comments = Array.isArray(card.comments) ? card.comments : [];

  const commentIndex = card.comments.findIndex((item) => item.id === commentId);

  if (commentIndex === -1) {
    return {
      errorCode: "COMMENT_NOT_FOUND"
    };
  }

  const [comment] = card.comments.splice(commentIndex, 1);

  return {
    card: structuredClone(card),
    comment: structuredClone(comment),
    listName: sourceList.name,
    board: buildBoardSnapshot(board)
  };
}

function addChecklistItem(boardId, cardId, payload) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const sourceList = board.lists.find((list) => list.cards.some((card) => card.id === cardId));

  if (!sourceList) {
    return {
      errorCode: "CARD_NOT_FOUND"
    };
  }

  const card = sourceList.cards.find((item) => item.id === cardId);
  card.checklist = Array.isArray(card.checklist) ? card.checklist : [];

  const checklistItem = {
    id: `check_${String(nextChecklistSequence).padStart(3, "0")}`,
    text: payload.text,
    completed: false
  };

  nextChecklistSequence += 1;
  card.checklist.push(checklistItem);

  return {
    card: structuredClone(card),
    checklistItem: structuredClone(checklistItem),
    listName: sourceList.name,
    board: buildBoardSnapshot(board)
  };
}

function toggleChecklistItem(boardId, cardId, itemId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const sourceList = board.lists.find((list) => list.cards.some((card) => card.id === cardId));

  if (!sourceList) {
    return {
      errorCode: "CARD_NOT_FOUND"
    };
  }

  const card = sourceList.cards.find((item) => item.id === cardId);
  card.checklist = Array.isArray(card.checklist) ? card.checklist : [];

  const checklistItem = card.checklist.find((item) => item.id === itemId);

  if (!checklistItem) {
    return {
      errorCode: "CHECKLIST_ITEM_NOT_FOUND"
    };
  }

  checklistItem.completed = !checklistItem.completed;

  return {
    card: structuredClone(card),
    checklistItem: structuredClone(checklistItem),
    listName: sourceList.name,
    board: buildBoardSnapshot(board)
  };
}

function updateChecklistItem(boardId, cardId, itemId, payload) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const sourceList = board.lists.find((list) => list.cards.some((card) => card.id === cardId));

  if (!sourceList) {
    return {
      errorCode: "CARD_NOT_FOUND"
    };
  }

  const card = sourceList.cards.find((item) => item.id === cardId);
  card.checklist = Array.isArray(card.checklist) ? card.checklist : [];

  const checklistItem = card.checklist.find((item) => item.id === itemId);

  if (!checklistItem) {
    return {
      errorCode: "CHECKLIST_ITEM_NOT_FOUND"
    };
  }

  checklistItem.text = payload.text;

  return {
    card: structuredClone(card),
    checklistItem: structuredClone(checklistItem),
    listName: sourceList.name,
    board: buildBoardSnapshot(board)
  };
}

function deleteChecklistItem(boardId, cardId, itemId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const sourceList = board.lists.find((list) => list.cards.some((card) => card.id === cardId));

  if (!sourceList) {
    return {
      errorCode: "CARD_NOT_FOUND"
    };
  }

  const card = sourceList.cards.find((item) => item.id === cardId);
  card.checklist = Array.isArray(card.checklist) ? card.checklist : [];

  const checklistItemIndex = card.checklist.findIndex((item) => item.id === itemId);

  if (checklistItemIndex === -1) {
    return {
      errorCode: "CHECKLIST_ITEM_NOT_FOUND"
    };
  }

  const [checklistItem] = card.checklist.splice(checklistItemIndex, 1);

  return {
    card: structuredClone(card),
    checklistItem: structuredClone(checklistItem),
    listName: sourceList.name,
    board: buildBoardSnapshot(board)
  };
}

function createCard(boardId, listId, payload, user) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const list = board.lists.find((item) => item.id === listId);

  if (!list) {
    return {
      errorCode: "LIST_NOT_FOUND"
    };
  }

  const card = {
    id: `card_${String(nextCardSequence).padStart(3, "0")}`,
    title: payload.title,
    description: payload.description,
    assignee: payload.assignee || user.name || "Unassigned",
    dueLabel: payload.dueLabel,
    label: payload.label,
    priority: payload.priority,
    checklist: [],
    comments: []
  };

  nextCardSequence += 1;
  list.cards.unshift(card);

  return {
    listName: list.name,
    card: structuredClone(card),
    board: buildBoardSnapshot(board)
  };
}

function createList(boardId, payload) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const list = {
    id: `list_${String(nextListSequence).padStart(3, "0")}`,
    name: payload.name,
    accent: payload.accent,
    cards: []
  };

  nextListSequence += 1;
  board.lists.push(list);

  return {
    list: structuredClone(list),
    board: buildBoardSnapshot(board)
  };
}

function addMember(boardId, payload) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const hasDuplicate = board.members.some(
    (member) => member.name.toLowerCase() === payload.name.toLowerCase()
  );

  if (hasDuplicate) {
    return {
      errorCode: "DUPLICATE_MEMBER"
    };
  }

  const member = {
    id: `member_${String(nextMemberSequence).padStart(3, "0")}`,
    name: payload.name
  };

  nextMemberSequence += 1;
  board.members.push(member);

  return {
    member: structuredClone(member),
    board: buildBoardSnapshot(board)
  };
}

function deleteMember(boardId, memberId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const memberIndex = board.members.findIndex((member) => member.id === memberId);

  if (memberIndex === -1) {
    return {
      errorCode: "MEMBER_NOT_FOUND"
    };
  }

  if (board.members.length === 1) {
    return {
      errorCode: "LAST_MEMBER"
    };
  }

  const [member] = board.members.splice(memberIndex, 1);

  return {
    member: structuredClone(member),
    board: buildBoardSnapshot(board)
  };
}

function updateList(boardId, listId, payload) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const list = board.lists.find((item) => item.id === listId);

  if (!list) {
    return {
      errorCode: "LIST_NOT_FOUND"
    };
  }

  list.name = payload.name;
  list.accent = payload.accent;

  return {
    list: structuredClone(list),
    board: buildBoardSnapshot(board)
  };
}

function deleteList(boardId, listId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const listIndex = board.lists.findIndex((item) => item.id === listId);

  if (listIndex === -1) {
    return {
      errorCode: "LIST_NOT_FOUND"
    };
  }

  const [list] = board.lists.splice(listIndex, 1);

  return {
    list: structuredClone(list),
    board: buildBoardSnapshot(board)
  };
}

function archiveList(boardId, listId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  board.archivedLists = Array.isArray(board.archivedLists) ? board.archivedLists : [];

  const listIndex = board.lists.findIndex((item) => item.id === listId);

  if (listIndex === -1) {
    return {
      errorCode: "LIST_NOT_FOUND"
    };
  }

  const [list] = board.lists.splice(listIndex, 1);
  const archivedList = {
    ...structuredClone(list),
    archivedAtLabel: "Just now",
    archivedFromIndex: listIndex
  };

  board.archivedLists.unshift(archivedList);

  return {
    list: structuredClone(archivedList),
    board: buildBoardSnapshot(board)
  };
}

function restoreList(boardId, listId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  board.archivedLists = Array.isArray(board.archivedLists) ? board.archivedLists : [];

  const archivedListIndex = board.archivedLists.findIndex((item) => item.id === listId);

  if (archivedListIndex === -1) {
    return {
      errorCode: "LIST_NOT_FOUND"
    };
  }

  const [archivedList] = board.archivedLists.splice(archivedListIndex, 1);
  const targetIndex = Math.min(archivedList.archivedFromIndex ?? board.lists.length, board.lists.length);
  const restoredList = structuredClone(archivedList);
  delete restoredList.archivedAtLabel;
  delete restoredList.archivedFromIndex;
  board.lists.splice(targetIndex, 0, restoredList);

  return {
    list: structuredClone(restoredList),
    restoredIndex: targetIndex,
    board: buildBoardSnapshot(board)
  };
}

function deleteArchivedList(boardId, listId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  board.archivedLists = Array.isArray(board.archivedLists) ? board.archivedLists : [];

  const archivedListIndex = board.archivedLists.findIndex((item) => item.id === listId);

  if (archivedListIndex === -1) {
    return {
      errorCode: "LIST_NOT_FOUND"
    };
  }

  const [list] = board.archivedLists.splice(archivedListIndex, 1);

  return {
    list: structuredClone(list),
    board: buildBoardSnapshot(board)
  };
}

function duplicateList(boardId, listId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const listIndex = board.lists.findIndex((item) => item.id === listId);

  if (listIndex === -1) {
    return {
      errorCode: "LIST_NOT_FOUND"
    };
  }

  const sourceList = board.lists[listIndex];
  const list = {
    id: `list_${String(nextListSequence).padStart(3, "0")}`,
    name: `${sourceList.name} (Copy)`,
    accent: sourceList.accent,
    cards: sourceList.cards.map((card) => ({
      ...structuredClone(card),
      id: `card_${String(nextCardSequence++).padStart(3, "0")}`
    }))
  };

  nextListSequence += 1;
  board.lists.splice(listIndex + 1, 0, list);

  return {
    list: structuredClone(list),
    board: buildBoardSnapshot(board)
  };
}

function reorderList(boardId, listId, direction) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const listIndex = board.lists.findIndex((item) => item.id === listId);

  if (listIndex === -1) {
    return {
      errorCode: "LIST_NOT_FOUND"
    };
  }

  const targetIndex = direction === "left" ? listIndex - 1 : listIndex + 1;

  if (targetIndex < 0 || targetIndex >= board.lists.length) {
    return {
      errorCode: "EDGE_REACHED",
      edge: direction === "left" ? "left edge" : "right edge"
    };
  }

  const [list] = board.lists.splice(listIndex, 1);
  board.lists.splice(targetIndex, 0, list);

  return {
    direction,
    list: structuredClone(list),
    board: buildBoardSnapshot(board)
  };
}

function moveCard(boardId, cardId, targetListId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const sourceLocation = findCardLocation(board, cardId);
  const targetList = board.lists.find((list) => list.id === targetListId);

  if (!sourceLocation) {
    return {
      errorCode: "CARD_NOT_FOUND"
    };
  }

  if (!targetList) {
    return {
      errorCode: "LIST_NOT_FOUND"
    };
  }

  if (sourceLocation.list.id === targetList.id) {
    return {
      errorCode: "SAME_LIST"
    };
  }

  const [card] = sourceLocation.list.cards.splice(sourceLocation.cardIndex, 1);
  targetList.cards.unshift(card);

  return {
    card: structuredClone(card),
    fromListName: sourceLocation.list.name,
    toListName: targetList.name,
    board: buildBoardSnapshot(board)
  };
}

function reorderCard(boardId, cardId, direction) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const sourceLocation = findCardLocation(board, cardId);

  if (!sourceLocation) {
    return {
      errorCode: "CARD_NOT_FOUND"
    };
  }

  const targetIndex = direction === "up" ? sourceLocation.cardIndex - 1 : sourceLocation.cardIndex + 1;

  if (targetIndex < 0 || targetIndex >= sourceLocation.list.cards.length) {
    return {
      errorCode: "EDGE_REACHED",
      edge: direction === "up" ? "top" : "bottom"
    };
  }

  const [card] = sourceLocation.list.cards.splice(sourceLocation.cardIndex, 1);
  sourceLocation.list.cards.splice(targetIndex, 0, card);

  return {
    card: structuredClone(card),
    direction,
    listName: sourceLocation.list.name,
    board: buildBoardSnapshot(board)
  };
}

function updateCard(boardId, cardId, payload) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const sourceLocation = findCardLocation(board, cardId);

  if (!sourceLocation) {
    return {
      errorCode: "CARD_NOT_FOUND"
    };
  }

  const card = sourceLocation.list.cards[sourceLocation.cardIndex];
  card.title = payload.title;
  card.description = payload.description;
  card.assignee = payload.assignee || "Unassigned";
  card.label = payload.label;
  card.priority = payload.priority;
  card.dueLabel = payload.dueLabel;

  return {
    card: structuredClone(card),
    listName: sourceLocation.list.name,
    board: buildBoardSnapshot(board)
  };
}

function duplicateCard(boardId, cardId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const sourceLocation = findCardLocation(board, cardId);

  if (!sourceLocation) {
    return {
      errorCode: "CARD_NOT_FOUND"
    };
  }

  const sourceCard = sourceLocation.list.cards[sourceLocation.cardIndex];
  const card = {
    ...structuredClone(sourceCard),
    id: `card_${String(nextCardSequence).padStart(3, "0")}`,
    title: `${sourceCard.title} (Copy)`
  };

  nextCardSequence += 1;
  sourceLocation.list.cards.splice(sourceLocation.cardIndex + 1, 0, card);

  return {
    card: structuredClone(card),
    listName: sourceLocation.list.name,
    board: buildBoardSnapshot(board)
  };
}

function deleteCard(boardId, cardId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  const sourceLocation = findCardLocation(board, cardId);

  if (!sourceLocation) {
    return {
      errorCode: "CARD_NOT_FOUND"
    };
  }

  const [card] = sourceLocation.list.cards.splice(sourceLocation.cardIndex, 1);

  return {
    card: structuredClone(card),
    listName: sourceLocation.list.name,
    board: buildBoardSnapshot(board)
  };
}

function archiveCard(boardId, cardId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  board.archivedCards = Array.isArray(board.archivedCards) ? board.archivedCards : [];

  const sourceLocation = findCardLocation(board, cardId);

  if (!sourceLocation) {
    return {
      errorCode: "CARD_NOT_FOUND"
    };
  }

  const [card] = sourceLocation.list.cards.splice(sourceLocation.cardIndex, 1);
  const archivedCard = {
    ...structuredClone(card),
    archivedFromListId: sourceLocation.list.id,
    archivedFromListName: sourceLocation.list.name,
    archivedAtLabel: "Just now"
  };

  board.archivedCards.unshift(archivedCard);

  return {
    card: structuredClone(archivedCard),
    listName: sourceLocation.list.name,
    board: buildBoardSnapshot(board)
  };
}

function restoreCard(boardId, cardId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  board.archivedCards = Array.isArray(board.archivedCards) ? board.archivedCards : [];

  const archivedCardIndex = board.archivedCards.findIndex((card) => card.id === cardId);

  if (archivedCardIndex === -1) {
    return {
      errorCode: "CARD_NOT_FOUND"
    };
  }

  const [archivedCard] = board.archivedCards.splice(archivedCardIndex, 1);
  const targetList =
    board.lists.find((list) => list.id === archivedCard.archivedFromListId) || board.lists[0];

  if (!targetList) {
    board.archivedCards.unshift(archivedCard);

    return {
      errorCode: "LIST_NOT_FOUND"
    };
  }

  const restoredCard = structuredClone(archivedCard);
  delete restoredCard.archivedFromListId;
  delete restoredCard.archivedFromListName;
  delete restoredCard.archivedAtLabel;
  targetList.cards.unshift(restoredCard);

  return {
    card: structuredClone(restoredCard),
    archivedFromListName: archivedCard.archivedFromListName,
    restoredToListName: targetList.name,
    board: buildBoardSnapshot(board)
  };
}

function deleteArchivedCard(boardId, cardId) {
  const board = boardCatalog[boardId];

  if (!board) {
    return {
      errorCode: "BOARD_NOT_FOUND"
    };
  }

  board.archivedCards = Array.isArray(board.archivedCards) ? board.archivedCards : [];

  const archivedCardIndex = board.archivedCards.findIndex((card) => card.id === cardId);

  if (archivedCardIndex === -1) {
    return {
      errorCode: "CARD_NOT_FOUND"
    };
  }

  const [card] = board.archivedCards.splice(archivedCardIndex, 1);

  return {
    card: structuredClone(card),
    board: buildBoardSnapshot(board)
  };
}

module.exports = {
  getBoardDetails,
  getBoardSummaries,
  getArchivedBoardSummaries,
  createBoard,
  duplicateBoard,
  deleteBoard,
  archiveBoard,
  restoreBoard,
  updateBoard,
  toggleBoardStar,
  addComment,
  updateComment,
  deleteComment,
  addChecklistItem,
  toggleChecklistItem,
  updateChecklistItem,
  deleteChecklistItem,
  createCard,
  createList,
  addMember,
  deleteMember,
  updateList,
  archiveList,
  restoreList,
  deleteArchivedList,
  deleteList,
  duplicateList,
  reorderList,
  moveCard,
  reorderCard,
  updateCard,
  duplicateCard,
  deleteCard,
  archiveCard,
  restoreCard,
  deleteArchivedCard
};
