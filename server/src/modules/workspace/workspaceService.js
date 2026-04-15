const { getArchivedBoardSummaries, getBoardSummaries } = require("../board/boardService");
const { getRecentActivity } = require("../activity/activityService");

function getWorkspaceOverview(user) {
  const boards = getBoardSummaries().sort((left, right) => {
    if (left.isStarred !== right.isStarred) {
      return Number(right.isStarred) - Number(left.isStarred);
    }

    return left.name.localeCompare(right.name);
  });
  const archivedBoards = getArchivedBoardSummaries().sort((left, right) => {
    return new Date(right.archivedAt || 0).getTime() - new Date(left.archivedAt || 0).getTime();
  });
  const memberNames = new Set(["Demo User"]);

  boards.forEach((board) => {
    if (board.members) {
      board.members.forEach((member) => memberNames.add(member.name));
    }
  });

  return {
    id: "workspace_demo_001",
    name: `${user.name}'s Trellis Workspace`,
    visibility: "Private",
    description:
      "This demo workspace is the bridge between authentication and the board system we will build next.",
    stats: {
      boards: boards.length,
      members: memberNames.size,
      openCards: boards.reduce((total, board) => total + board.cardCount, 0)
    },
    recentActivity: getRecentActivity(),
    boards,
    archivedBoards
  };
}

module.exports = {
  getWorkspaceOverview
};
