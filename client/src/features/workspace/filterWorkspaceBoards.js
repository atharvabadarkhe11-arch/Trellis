import { themeOptions } from "../board/boardFormOptions";

export const defaultWorkspaceFilters = {
  query: "",
  visibility: "",
  starStatus: ""
};

function getWorkspaceBoardThemeLabel(theme) {
  const normalizedTheme = String(theme || "").trim();

  if (!normalizedTheme) {
    return "";
  }

  return themeOptions.find((option) => option.value === normalizedTheme)?.label || "";
}

export function normalizeWorkspaceFilters(filters) {
  const normalizedStarStatus = String(filters?.starStatus || "").trim().toLowerCase();

  return {
    query: String(filters?.query || ""),
    visibility: String(filters?.visibility || ""),
    starStatus:
      normalizedStarStatus === "starred" || normalizedStarStatus === "unstarred"
        ? normalizedStarStatus
        : ""
  };
}

export function filterWorkspaceBoards(boards, filters) {
  const normalizedQuery = filters.query.trim().toLowerCase();

  return boards.filter((board) => {
    const matchesQuery =
      !normalizedQuery ||
      [board.name, board.description].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(normalizedQuery)
      );
    const matchesVisibility = !filters.visibility || board.visibility === filters.visibility;
    const matchesStarStatus =
      !filters.starStatus ||
      (filters.starStatus === "starred" ? Boolean(board.isStarred) : !board.isStarred);

    return matchesQuery && matchesVisibility && matchesStarStatus;
  });
}

export function hasActiveWorkspaceFilters(filters) {
  return Boolean(filters.query.trim() || filters.visibility || filters.starStatus);
}

export function getWorkspaceFilterOptions(boards) {
  return {
    visibilities: Array.from(
      new Set((boards || []).map((board) => board.visibility).filter(Boolean))
    ),
    starStates: ["starred", "unstarred"]
  };
}

export function getWorkspaceSearchSuggestions(boards) {
  return Array.from(
    new Set(
      (boards || [])
        .map((board) => String(board?.name || "").trim())
        .filter((value) => value.length >= 2)
    )
  ).slice(0, 12);
}

export function getWorkspaceRecentSearchPreviewStats(boards, recentSearches, filters) {
  return (recentSearches || []).reduce((stats, search) => {
    const normalizedSearch = String(search || "").trim().toLowerCase();

    if (!normalizedSearch) {
      return stats;
    }

    const visibleBoards = filterWorkspaceBoards(boards, {
      ...filters,
      query: search
    });

    stats[normalizedSearch] = {
      visibleBoardCount: visibleBoards.length,
      onlyBoardId:
        visibleBoards.length === 1 ? String(visibleBoards[0]?.id || "").trim() : "",
      onlyBoardCardCount:
        visibleBoards.length === 1 && Number.isFinite(visibleBoards[0]?.cardCount)
          ? visibleBoards[0].cardCount
          : null,
      onlyBoardCompletionPercent:
        visibleBoards.length === 1 && Number.isFinite(visibleBoards[0]?.progress?.completedCards)
          ? visibleBoards[0].progress.completedCards
          : null,
      onlyBoardDoneCount:
        visibleBoards.length === 1 && Number.isFinite(visibleBoards[0]?.progress?.doneCount)
          ? visibleBoards[0].progress.doneCount
          : null,
      onlyBoardDueSoonCount:
        visibleBoards.length === 1 && Number.isFinite(visibleBoards[0]?.progress?.dueSoonCount)
          ? visibleBoards[0].progress.dueSoonCount
          : null,
      onlyBoardIsStarred:
        visibleBoards.length === 1 ? Boolean(visibleBoards[0]?.isStarred) : false,
      onlyBoardListCount:
        visibleBoards.length === 1 && Number.isFinite(visibleBoards[0]?.listCount)
          ? visibleBoards[0].listCount
          : null,
      onlyBoardMemberCount:
        visibleBoards.length === 1 && Array.isArray(visibleBoards[0]?.members)
          ? visibleBoards[0].members.length
          : null,
      onlyBoardMemberNames:
        visibleBoards.length === 1 && Array.isArray(visibleBoards[0]?.members)
          ? visibleBoards[0].members
              .map((member) => String(member?.name || "").trim())
              .filter(Boolean)
          : [],
      onlyBoardDescription:
        visibleBoards.length === 1 ? String(visibleBoards[0]?.description || "").trim() : "",
      onlyBoardThemeLabel:
        visibleBoards.length === 1 ? getWorkspaceBoardThemeLabel(visibleBoards[0]?.theme) : "",
      onlyBoardVisibility:
        visibleBoards.length === 1 ? String(visibleBoards[0]?.visibility || "").trim() : "",
      onlyBoardName:
        visibleBoards.length === 1 ? String(visibleBoards[0]?.name || "").trim() : ""
    };

    return stats;
  }, {});
}
