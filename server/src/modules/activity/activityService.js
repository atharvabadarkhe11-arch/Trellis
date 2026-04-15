let nextActivitySequence = 100;

function createSeedActivity(boardId, boardName, title, ageInMinutes) {
  return {
    id: `activity_${String(nextActivitySequence++).padStart(3, "0")}`,
    boardId,
    boardName,
    title,
    createdAt: new Date(Date.now() - ageInMinutes * 60 * 1000).toISOString()
  };
}

const activityFeed = [
  createSeedActivity("board_001", "Product Sprint", "Sprint scope was refreshed for this week's priorities.", 10),
  createSeedActivity("board_003", "Design Requests", "A new UI polish request moved into active work.", 42),
  createSeedActivity("board_002", "Marketing Launch", "Launch review items were tightened before approval.", 130)
];

function formatTimeLabel(createdAt) {
  const elapsedMs = Date.now() - new Date(createdAt).getTime();
  const elapsedMinutes = Math.max(0, Math.floor(elapsedMs / 60000));

  if (elapsedMinutes <= 0) {
    return "Just now";
  }

  if (elapsedMinutes === 1) {
    return "1 minute ago";
  }

  if (elapsedMinutes < 60) {
    return `${elapsedMinutes} minutes ago`;
  }

  const elapsedHours = Math.floor(elapsedMinutes / 60);

  if (elapsedHours === 1) {
    return "1 hour ago";
  }

  if (elapsedHours < 24) {
    return `${elapsedHours} hours ago`;
  }

  const elapsedDays = Math.floor(elapsedHours / 24);

  if (elapsedDays === 1) {
    return "Yesterday";
  }

  return `${elapsedDays} days ago`;
}

function getRecentActivity(limit = 6) {
  return activityFeed.slice(0, limit).map((entry) => ({
    ...structuredClone(entry),
    timeLabel: formatTimeLabel(entry.createdAt)
  }));
}

function getBoardActivity(boardId, limit = 5) {
  return activityFeed
    .filter((entry) => entry.boardId === boardId)
    .slice(0, limit)
    .map((entry) => ({
      ...structuredClone(entry),
      timeLabel: formatTimeLabel(entry.createdAt)
    }));
}

function recordBoardActivity(board, title) {
  if (!board?.id || !board?.name || !title) {
    return null;
  }

  const entry = {
    id: `activity_${String(nextActivitySequence++).padStart(3, "0")}`,
    boardId: board.id,
    boardName: board.name,
    title,
    createdAt: new Date().toISOString()
  };

  activityFeed.unshift(entry);

  if (activityFeed.length > 60) {
    activityFeed.length = 60;
  }

  if (Array.isArray(board.recentActivity)) {
    board.recentActivity.unshift({
      ...structuredClone(entry),
      timeLabel: "Just now"
    });
    board.recentActivity = board.recentActivity.slice(0, 5);
  }

  return {
    ...structuredClone(entry),
    timeLabel: "Just now"
  };
}

module.exports = {
  getBoardActivity,
  getRecentActivity,
  recordBoardActivity
};
