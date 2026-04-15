import { useDeferredValue, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  archiveBoardCard,
  archiveBoardList,
  createBoardMember,
  createBoardCard,
  createBoardChecklistItem,
  createBoardComment,
  createBoardList,
  deleteArchivedBoardCard,
  deleteArchivedBoardList,
  deleteBoardComment,
  deleteBoardMember,
  deleteBoardChecklistItem,
  deleteBoardCard,
  deleteBoardList,
  duplicateBoardList,
  duplicateBoardCard,
  getBoardDetails,
  moveBoardCard,
  reorderBoardCard,
  reorderBoardList,
  restoreBoardCard,
  restoreBoardList,
  toggleBoardChecklistItem,
  updateBoardDetails,
  updateBoardComment,
  updateBoardChecklistItem,
  updateBoardCard,
  updateBoardList
} from "../api/board";
import {
  archiveWorkspaceBoard,
  deleteWorkspaceBoard,
  duplicateWorkspaceBoard,
  toggleWorkspaceBoardStar
} from "../api/workspace";
import AppShell from "../components/layout/AppShell";
import { clearAuthSession, getAuthSession } from "../features/auth/authSession";
import BoardCanvas from "../features/board/BoardCanvas";
import BoardFilters from "../features/board/BoardFilters";
import { getCardDropPlan } from "../features/board/cardDropPlan";
import { getListDropPlan } from "../features/board/listDropPlan";
import EditBoardModal from "../features/board/EditBoardModal";
import EditCardModal from "../features/board/EditCardModal";
import EditListModal from "../features/board/EditListModal";
import {
  countVisibleCards,
  defaultBoardFilters,
  filterBoardData,
  getBoardFilterOptions,
  getBoardSearchSuggestions,
  hasBoardCardFilters,
  hasActiveBoardFilters
} from "../features/board/filterBoardData";

async function copyTextToClipboard(text) {
  if (window.navigator.clipboard?.writeText) {
    await window.navigator.clipboard.writeText(text);
    return;
  }

  const helperTextArea = document.createElement("textarea");
  helperTextArea.value = text;
  helperTextArea.setAttribute("readonly", "");
  helperTextArea.style.position = "absolute";
  helperTextArea.style.left = "-9999px";
  document.body.appendChild(helperTextArea);
  helperTextArea.select();

  const wasCopied = document.execCommand("copy");
  document.body.removeChild(helperTextArea);

  if (!wasCopied) {
    throw new Error("Clipboard copy is not available in this browser.");
  }
}

function downloadTextFile(filename, text, mimeType = "application/json") {
  const blob = new Blob([text], { type: mimeType });
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(objectUrl);
}

function getStoredCollapsedLists(storageKey) {
  try {
    const parsedValue = JSON.parse(window.sessionStorage.getItem(storageKey) || "[]");

    return Array.isArray(parsedValue)
      ? parsedValue.filter((value) => typeof value === "string" && value.trim())
      : [];
  } catch {
    return [];
  }
}

function getStoredBoardFilters(storageKey) {
  try {
    const parsedFilters = JSON.parse(window.sessionStorage.getItem(storageKey) || "{}");

    return normalizeBoardFilters(parsedFilters);
  } catch {
    return defaultBoardFilters;
  }
}

function getStoredRecentBoardSearches(storageKey) {
  try {
    const parsedValue = JSON.parse(window.sessionStorage.getItem(storageKey) || "[]");

    return Array.isArray(parsedValue)
      ? parsedValue
          .filter((value) => typeof value === "string" && value.trim().length >= 2)
          .slice(0, 6)
      : [];
  } catch {
    return [];
  }
}

function getStoredSavedViewsQuery(storageKey) {
  const storedValue = window.sessionStorage.getItem(storageKey);

  return typeof storedValue === "string" ? storedValue : "";
}

function getStoredSessionToggle(storageKey, defaultValue = true) {
  const storedValue = window.sessionStorage.getItem(storageKey);

  if (storedValue === "true") {
    return true;
  }

  if (storedValue === "false") {
    return false;
  }

  return defaultValue;
}

const boardFilterKeys = Object.keys(defaultBoardFilters);
const collapsedListSearchParamKey = "collapsed";

function normalizeBoardFilters(candidate) {
  return boardFilterKeys.reduce((nextFilters, key) => {
    nextFilters[key] =
      candidate && typeof candidate[key] === "string"
        ? candidate[key]
        : defaultBoardFilters[key];
    return nextFilters;
  }, {});
}

function getCurrentSavedViewTimestamp() {
  return new Date().toISOString();
}

function getUniqueSavedViewName(name, savedViews, excludeId = "") {
  const trimmedName = String(name || "").trim() || "Saved View";
  const reservedNames = new Set(
    savedViews
      .filter((savedView) => savedView.id !== excludeId)
      .map((savedView) => savedView.name.trim().toLowerCase())
  );

  if (!reservedNames.has(trimmedName.toLowerCase())) {
    return trimmedName;
  }

  let suffix = 2;
  let nextName = `${trimmedName} (${suffix})`;

  while (reservedNames.has(nextName.toLowerCase())) {
    suffix += 1;
    nextName = `${trimmedName} (${suffix})`;
  }

  return nextName;
}

function ensureUniqueSavedViewNames(savedViews) {
  return savedViews.reduce((nextSavedViews, savedView) => {
    const uniqueName = getUniqueSavedViewName(savedView.name, nextSavedViews);

    nextSavedViews.push({
      ...savedView,
      name: uniqueName
    });

    return nextSavedViews;
  }, []);
}

function normalizeSavedViewRecords(items) {
  let hasDefaultSavedView = false;

  const normalizedSavedViews = Array.isArray(items)
    ? items
        .map((item, index) => {
          const name = typeof item?.name === "string" ? item.name.trim() : "";
          const id =
            typeof item?.id === "string" && item.id.trim()
              ? item.id
              : `saved_view_${index + 1}`;
          const collapsedListIds = Array.isArray(item?.collapsedListIds)
            ? item.collapsedListIds.filter(
                (value) => typeof value === "string" && value.trim().length > 0
              )
            : [];

          if (!name) {
            return null;
          }

          return {
            id,
            name,
            filters: normalizeBoardFilters(item?.filters),
            collapsedListIds,
            updatedAt:
              typeof item?.updatedAt === "string" && item.updatedAt.trim() ? item.updatedAt : "",
            isDefault:
              Boolean(item?.isDefault) && !hasDefaultSavedView
                ? ((hasDefaultSavedView = true), true)
                : false
          };
        })
        .filter(Boolean)
        .slice(0, 6)
    : [];

  return ensureUniqueSavedViewNames(normalizedSavedViews);
}

function getStoredBoardSavedViews(storageKey) {
  try {
    const parsedValue = JSON.parse(window.sessionStorage.getItem(storageKey) || "[]");
    return normalizeSavedViewRecords(parsedValue);
  } catch {
    return [];
  }
}

function getStoredSavedViewId(storageKey) {
  const savedViewId = window.sessionStorage.getItem(storageKey) || "";
  return typeof savedViewId === "string" ? savedViewId.trim() : "";
}

function getFiltersFromSearchParams(searchParams) {
  return boardFilterKeys.reduce((nextFilters, key) => {
    nextFilters[key] = searchParams.get(key) || defaultBoardFilters[key];
    return nextFilters;
  }, {});
}

function hasBoardFilterSearchParams(searchParams) {
  return boardFilterKeys.some((key) => searchParams.has(key));
}

function getCollapsedListsFromSearchParams(searchParams) {
  return Array.from(
    new Set(
      String(searchParams.get(collapsedListSearchParamKey) || "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean)
    )
  );
}

function hasCollapsedListSearchParam(searchParams) {
  return searchParams.has(collapsedListSearchParamKey);
}

function buildBoardViewSearchParams(filters, collapsedListIds) {
  const searchParams = new URLSearchParams();

  boardFilterKeys.forEach((key) => {
    const value = filters?.[key] || "";

    if (value) {
      searchParams.set(key, value);
    }
  });

  const collapsedValue = Array.isArray(collapsedListIds) ? collapsedListIds.join(",") : "";

  if (collapsedValue) {
    searchParams.set(collapsedListSearchParamKey, collapsedValue);
  }

  return searchParams;
}

function buildBoardViewUrl(boardId, filters, collapsedListIds) {
  const baseUrl = `${window.location.origin}/boards/${boardId}`;
  const searchParams = buildBoardViewSearchParams(filters, collapsedListIds);
  const searchString = searchParams.toString();

  return searchString ? `${baseUrl}?${searchString}` : baseUrl;
}

function getPreferredBoardFilters(storageKey, searchParams) {
  if (hasBoardFilterSearchParams(searchParams)) {
    return getFiltersFromSearchParams(searchParams);
  }

  return getStoredBoardFilters(storageKey);
}

function getPreferredCollapsedLists(storageKey, searchParams) {
  if (hasCollapsedListSearchParam(searchParams)) {
    return getCollapsedListsFromSearchParams(searchParams);
  }

  return getStoredCollapsedLists(storageKey);
}

function areBoardFiltersEqual(left, right) {
  return boardFilterKeys.every((key) => (left?.[key] || "") === (right?.[key] || ""));
}

function areStringListsEqual(left, right) {
  if (left.length !== right.length) {
    return false;
  }

  return left.every((value, index) => value === right[index]);
}

function getSavedViewSortLabel(sortBy) {
  const labels = {
    "priority-desc": "Priority: High to low",
    "due-soon": "Due: Soonest first",
    "title-asc": "Title: A to Z",
    "title-desc": "Title: Z to A"
  };

  return labels[sortBy] || "Default order";
}

function getModifiedSavedViewChanges(savedView, currentFilters, collapsedListIds, options) {
  if (!savedView) {
    return [];
  }

  const savedFilters = savedView.filters || defaultBoardFilters;
  const changes = [];
  const getListName = (listId) =>
    options?.lists?.find((list) => list.id === listId)?.name || "All lists";

  if ((savedFilters.query || "") !== (currentFilters.query || "")) {
    changes.push({
      key: "query",
      resetLabel: "search",
      label: currentFilters.query ? `Search: ${currentFilters.query}` : "Search cleared"
    });
  }

  if ((savedFilters.listId || "") !== (currentFilters.listId || "")) {
    changes.push({
      key: "listId",
      resetLabel: "list filter",
      label: currentFilters.listId ? `List: ${getListName(currentFilters.listId)}` : "List reset"
    });
  }

  if ((savedFilters.assignee || "") !== (currentFilters.assignee || "")) {
    changes.push({
      key: "assignee",
      resetLabel: "assignee filter",
      label: currentFilters.assignee ? `Assignee: ${currentFilters.assignee}` : "Assignee reset"
    });
  }

  if ((savedFilters.label || "") !== (currentFilters.label || "")) {
    changes.push({
      key: "label",
      resetLabel: "label filter",
      label: currentFilters.label ? `Label: ${currentFilters.label}` : "Label reset"
    });
  }

  if ((savedFilters.priority || "") !== (currentFilters.priority || "")) {
    changes.push({
      key: "priority",
      resetLabel: "priority filter",
      label: currentFilters.priority ? `Priority: ${currentFilters.priority}` : "Priority reset"
    });
  }

  if ((savedFilters.dueLabel || "") !== (currentFilters.dueLabel || "")) {
    changes.push({
      key: "dueLabel",
      resetLabel: "due filter",
      label: currentFilters.dueLabel ? `Due: ${currentFilters.dueLabel}` : "Due reset"
    });
  }

  if ((savedFilters.sortBy || "") !== (currentFilters.sortBy || "")) {
    changes.push({
      key: "sortBy",
      resetLabel: "sort order",
      label: currentFilters.sortBy
        ? `Sort: ${getSavedViewSortLabel(currentFilters.sortBy)}`
        : "Sort reset"
    });
  }

  if ((savedFilters.showEmptyLists || "") !== (currentFilters.showEmptyLists || "")) {
    changes.push({
      key: "showEmptyLists",
      resetLabel: "empty-list visibility",
      label: `Show empty lists: ${currentFilters.showEmptyLists === "true" ? "On" : "Off"}`
    });
  }

  if (!areStringListsEqual(savedView.collapsedListIds || [], collapsedListIds)) {
    changes.push({
      key: "collapsedListIds",
      resetLabel: "collapsed lists",
      label: collapsedListIds.length
        ? `Collapsed lists: ${collapsedListIds.length}`
        : "Collapsed lists reset"
    });
  }

  return changes;
}

function isEditableShortcutTarget(target) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName.toLowerCase();

  return (
    target.isContentEditable ||
    tagName === "input" ||
    tagName === "textarea" ||
    tagName === "select" ||
    Boolean(target.closest("[contenteditable='true']"))
  );
}

function getQuickViewFilters(preset, currentUserName, currentFilters) {
  const baseFilters = {
    ...defaultBoardFilters,
    showEmptyLists: currentFilters?.showEmptyLists || ""
  };

  if (preset === "mine") {
    return {
      ...baseFilters,
      assignee: currentUserName || ""
    };
  }

  if (preset === "high-priority") {
    return {
      ...baseFilters,
      priority: "high"
    };
  }

  if (preset === "due-today") {
    return {
      ...baseFilters,
      dueLabel: "Due today"
    };
  }

  return baseFilters;
}

function getNextRecentBoardSearches(currentSearches, query) {
  const trimmedQuery = String(query || "").trim();

  if (trimmedQuery.length < 2) {
    return currentSearches;
  }

  return [
    trimmedQuery,
    ...currentSearches.filter((item) => item.toLowerCase() !== trimmedQuery.toLowerCase())
  ].slice(0, 6);
}

function BoardPage() {
  const { boardId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const collapsedListsStorageKey = `boardCollapsedLists:${boardId}`;
  const boardFiltersStorageKey = `boardFilters:${boardId}`;
  const savedViewsStorageKey = `boardSavedViews:${boardId}`;
  const savedViewsQueryStorageKey = `boardSavedViewsQuery:${boardId}`;
  const savedViewRecentSearchesStorageKey = `boardSavedViewRecentSearches:${boardId}`;
  const showStaleRecentSavedViewSearchesStorageKey = `boardShowStaleRecentSavedViewSearches:${boardId}`;
  const clearedSavedViewsStorageKey = `boardClearedSavedViews:${boardId}`;
  const lastAppliedSavedViewStorageKey = `boardLastAppliedSavedView:${boardId}`;
  const recentSearchesStorageKey = `boardRecentSearches:${boardId}`;
  const showEmptyRecentSearchesStorageKey = `boardShowEmptyRecentSearches:${boardId}`;
  const [session, setSession] = useState(null);
  const [boardState, setBoardState] = useState({
    status: "loading",
    message: "Checking your session before opening the board...",
    board: null
  });
  const [addingMember, setAddingMember] = useState(false);
  const [editingBoard, setEditingBoard] = useState(null);
  const [archivingCardId, setArchivingCardId] = useState("");
  const [archivingListId, setArchivingListId] = useState("");
  const [removingMemberId, setRemovingMemberId] = useState("");
  const [restoringCardId, setRestoringCardId] = useState("");
  const [restoringListId, setRestoringListId] = useState("");
  const [movingCardId, setMovingCardId] = useState("");
  const [movingListId, setMovingListId] = useState("");
  const [archivingBoard, setArchivingBoard] = useState(false);
  const [deletingBoard, setDeletingBoard] = useState(false);
  const [duplicatingBoard, setDuplicatingBoard] = useState(false);
  const [starringBoard, setStarringBoard] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [editingList, setEditingList] = useState(null);
  const [addingChecklistCardId, setAddingChecklistCardId] = useState("");
  const [commentingCardId, setCommentingCardId] = useState("");
  const [deletingCommentId, setDeletingCommentId] = useState("");
  const [deletingChecklistItemId, setDeletingChecklistItemId] = useState("");
  const [deletingCardId, setDeletingCardId] = useState("");
  const [deletingListId, setDeletingListId] = useState("");
  const [duplicatingCardId, setDuplicatingCardId] = useState("");
  const [duplicatingListId, setDuplicatingListId] = useState("");
  const [collapsedListIds, setCollapsedListIds] = useState(() =>
    getPreferredCollapsedLists(collapsedListsStorageKey, searchParams)
  );
  const [filters, setFilters] = useState(() =>
    getPreferredBoardFilters(boardFiltersStorageKey, searchParams)
  );
  const [savedViews, setSavedViews] = useState(() => getStoredBoardSavedViews(savedViewsStorageKey));
  const [savedViewsQuery, setSavedViewsQuery] = useState(() =>
    getStoredSavedViewsQuery(savedViewsQueryStorageKey)
  );
  const [recentSavedViewSearches, setRecentSavedViewSearches] = useState(() =>
    getStoredRecentBoardSearches(savedViewRecentSearchesStorageKey)
  );
  const [showStaleRecentSavedViewSearches, setShowStaleRecentSavedViewSearches] = useState(() =>
    getStoredSessionToggle(showStaleRecentSavedViewSearchesStorageKey, true)
  );
  const [recentlyClearedSavedViews, setRecentlyClearedSavedViews] = useState(() =>
    getStoredBoardSavedViews(clearedSavedViewsStorageKey)
  );
  const [lastAppliedSavedViewId, setLastAppliedSavedViewId] = useState(() =>
    getStoredSavedViewId(lastAppliedSavedViewStorageKey)
  );
  const [recentSearches, setRecentSearches] = useState(() =>
    getStoredRecentBoardSearches(recentSearchesStorageKey)
  );
  const [showEmptyRecentSearches, setShowEmptyRecentSearches] = useState(() =>
    getStoredSessionToggle(showEmptyRecentSearchesStorageKey, true)
  );
  const searchInputRef = useRef(null);
  const shouldHydrateDefaultSavedViewRef = useRef(true);
  const [copiedSavedViewId, setCopiedSavedViewId] = useState("");
  const [importSavedViewsState, setImportSavedViewsState] = useState("idle");
  const [exportSavedViewsState, setExportSavedViewsState] = useState("idle");
  const [copyViewLinkState, setCopyViewLinkState] = useState("idle");
  const [savingCardId, setSavingCardId] = useState("");
  const [savingBoard, setSavingBoard] = useState(false);
  const [savingCommentId, setSavingCommentId] = useState("");
  const [savingChecklistItemId, setSavingChecklistItemId] = useState("");
  const [savingListId, setSavingListId] = useState("");
  const [togglingChecklistItemId, setTogglingChecklistItemId] = useState("");
  const deferredQuery = useDeferredValue(filters.query);
  const activeFilters = {
    ...filters,
    query: deferredQuery
  };
  const filterOptions = getBoardFilterOptions(boardState.board);
  const searchSuggestions = getBoardSearchSuggestions(boardState.board);
  const filteredBoard = filterBoardData(boardState.board, activeFilters);
  const hasCardFilters = hasBoardCardFilters(filters);
  const hasActiveFilters = hasActiveBoardFilters(filters);
  const visibleCardCount = countVisibleCards(filteredBoard);
  const visibleListIds = filteredBoard?.lists.map((list) => list.id) || [];
  const defaultSavedView = savedViews.find((savedView) => savedView.isDefault) || null;
  const savedViewPreviewStats = boardState.board
    ? savedViews.reduce((nextStats, savedView) => {
        const previewBoard = filterBoardData(boardState.board, savedView.filters);

        nextStats[savedView.id] = {
          visibleCardCount: countVisibleCards(previewBoard),
          visibleListCount: previewBoard?.lists.length || 0
        };

        return nextStats;
      }, {})
    : {};
  const recentSearchPreviewStats = boardState.board
    ? recentSearches.reduce((nextStats, search) => {
        const previewBoard = filterBoardData(boardState.board, {
          ...filters,
          query: search
        });
        const visibleCards = previewBoard?.lists.flatMap((list) => list.cards) || [];
        const matchingLists = previewBoard?.lists.filter((list) => list.cards.length > 0) || [];
        const matchingListNames = matchingLists
          .map((list) => list.name)
          .filter((name) => typeof name === "string" && name.trim().length > 0);

        nextStats[search.toLowerCase()] = {
          visibleCardCount: countVisibleCards(previewBoard),
          visibleListCount: matchingLists.length,
          topCardId: visibleCards[0]?.id || "",
          firstMatchingListName: matchingListNames[0] || "",
          matchingListNames,
          singleListName: matchingLists.length === 1 ? matchingLists[0]?.name || "" : "",
          topCardTitle: visibleCards[0]?.title || "",
          topCardAssignee: visibleCards[0]?.assignee || "",
          topCardLabel: visibleCards[0]?.label || "",
          topCardPriority: visibleCards[0]?.priority || "",
          topCardDueLabel: visibleCards[0]?.dueLabel || "",
          topCardChecklistCompletedCount: Array.isArray(visibleCards[0]?.checklist)
            ? visibleCards[0].checklist.filter((item) => item.completed).length
            : 0,
          topCardChecklistTotalCount: Array.isArray(visibleCards[0]?.checklist)
            ? visibleCards[0].checklist.length
            : 0,
          topCardCommentCount: Array.isArray(visibleCards[0]?.comments)
            ? visibleCards[0].comments.length
            : 0
        };

        return nextStats;
      }, {})
    : {};
  const collapsedVisibleListCount = visibleListIds.filter((listId) =>
    collapsedListIds.includes(listId)
  ).length;
  const canCollapseVisibleLists = visibleListIds.some((listId) => !collapsedListIds.includes(listId));
  const canExpandVisibleLists = visibleListIds.some((listId) => collapsedListIds.includes(listId));
  const canToggleShowEmptyLists = Boolean(boardState.board);
  const canSaveCurrentView = Boolean(boardState.board);
  const canRestoreClearedSavedViews = !savedViews.length && recentlyClearedSavedViews.length > 0;
  const canResetBoardView = hasActiveFilters || collapsedListIds.length > 0;
  const isFiltering = filters.query !== deferredQuery;
  const defaultSavedViewId = defaultSavedView?.id || "";
  const activeSavedViewId =
    savedViews.find(
      (savedView) =>
        areBoardFiltersEqual(savedView.filters, filters) &&
        areStringListsEqual(savedView.collapsedListIds, collapsedListIds)
    )?.id || "";
  const lastAppliedSavedView =
    savedViews.find((savedView) => savedView.id === lastAppliedSavedViewId) || null;
  const hasModifiedSavedView =
    Boolean(lastAppliedSavedView) && !activeSavedViewId;
  const modifiedSavedViewStats = lastAppliedSavedView
    ? {
        savedVisibleCardCount: savedViewPreviewStats[lastAppliedSavedView.id]?.visibleCardCount ?? 0,
        savedVisibleListCount: savedViewPreviewStats[lastAppliedSavedView.id]?.visibleListCount ?? 0,
        currentVisibleCardCount: visibleCardCount,
        currentVisibleListCount: visibleListIds.length,
        cardDifference:
          visibleCardCount -
          (savedViewPreviewStats[lastAppliedSavedView.id]?.visibleCardCount ?? 0),
        listDifference:
          visibleListIds.length -
          (savedViewPreviewStats[lastAppliedSavedView.id]?.visibleListCount ?? 0)
      }
    : null;
  const modifiedSavedViewChanges = getModifiedSavedViewChanges(
    lastAppliedSavedView,
    filters,
    collapsedListIds,
    filterOptions
  );
  const activeSavedViewIndex = savedViews.findIndex((savedView) => savedView.id === activeSavedViewId);
  const canCycleSavedViews = savedViews.length > 1;
  const assigneeSuggestions = boardState.board
    ? Array.from(
        new Set(
          [
            session?.user?.name,
            ...boardState.board.members.map((member) => member.name),
            ...boardState.board.lists.flatMap((list) => list.cards.map((card) => card.assignee))
          ].filter(Boolean)
        )
      )
    : [];

  useEffect(() => {
    const existingSession = getAuthSession();
    setSession(existingSession);

    if (!existingSession?.token) {
      setBoardState({
        status: "unauthorized",
        message: "You need to sign in or register before opening a board.",
        board: null
      });
      return;
    }

    async function loadBoard() {
      const flashMessage = window.sessionStorage.getItem("boardFlashMessage");

      if (flashMessage) {
        window.sessionStorage.removeItem("boardFlashMessage");
      }

      setBoardState({
        status: "loading",
        message: "Loading board details from the backend...",
        board: null
      });

      try {
        const data = await getBoardDetails(boardId, existingSession.token);

        setBoardState({
          status: "success",
          message: flashMessage || data.message,
          board: data.board
        });
      } catch (error) {
        setBoardState({
          status: "error",
          message: error instanceof Error ? error.message : "The board could not be loaded.",
          board: null
        });
      }
    }

    loadBoard();
  }, [boardId, boardFiltersStorageKey, collapsedListsStorageKey]);

  useEffect(() => {
    shouldHydrateDefaultSavedViewRef.current = true;
  }, [boardId]);

  useEffect(() => {
    const nextFilters = getPreferredBoardFilters(boardFiltersStorageKey, searchParams);

    setFilters((current) => (areBoardFiltersEqual(current, nextFilters) ? current : nextFilters));
  }, [boardFiltersStorageKey, searchParams]);

  useEffect(() => {
    setSavedViews(getStoredBoardSavedViews(savedViewsStorageKey));
  }, [savedViewsStorageKey]);

  useEffect(() => {
    setSavedViewsQuery(getStoredSavedViewsQuery(savedViewsQueryStorageKey));
  }, [savedViewsQueryStorageKey]);

  useEffect(() => {
    setRecentSavedViewSearches(getStoredRecentBoardSearches(savedViewRecentSearchesStorageKey));
  }, [savedViewRecentSearchesStorageKey]);

  useEffect(() => {
    setShowStaleRecentSavedViewSearches(
      getStoredSessionToggle(showStaleRecentSavedViewSearchesStorageKey, true)
    );
  }, [showStaleRecentSavedViewSearchesStorageKey]);

  useEffect(() => {
    setRecentlyClearedSavedViews(getStoredBoardSavedViews(clearedSavedViewsStorageKey));
  }, [clearedSavedViewsStorageKey]);

  useEffect(() => {
    setLastAppliedSavedViewId(getStoredSavedViewId(lastAppliedSavedViewStorageKey));
  }, [lastAppliedSavedViewStorageKey]);

  useEffect(() => {
    setRecentSearches(getStoredRecentBoardSearches(recentSearchesStorageKey));
  }, [recentSearchesStorageKey]);

  useEffect(() => {
    setShowEmptyRecentSearches(getStoredSessionToggle(showEmptyRecentSearchesStorageKey, true));
  }, [showEmptyRecentSearchesStorageKey]);

  useEffect(() => {
    const nextCollapsedListIds = getPreferredCollapsedLists(collapsedListsStorageKey, searchParams);

    setCollapsedListIds((current) =>
      areStringListsEqual(current, nextCollapsedListIds) ? current : nextCollapsedListIds
    );
  }, [collapsedListsStorageKey, searchParams]);

  useEffect(() => {
    if (!hasActiveBoardFilters(filters)) {
      window.sessionStorage.removeItem(boardFiltersStorageKey);
      return;
    }

    window.sessionStorage.setItem(boardFiltersStorageKey, JSON.stringify(filters));
  }, [filters, boardFiltersStorageKey]);

  useEffect(() => {
    if (!collapsedListIds.length) {
      window.sessionStorage.removeItem(collapsedListsStorageKey);
      return;
    }

    window.sessionStorage.setItem(collapsedListsStorageKey, JSON.stringify(collapsedListIds));
  }, [collapsedListIds, collapsedListsStorageKey]);

  useEffect(() => {
    if (!savedViews.length) {
      window.sessionStorage.removeItem(savedViewsStorageKey);
      return;
    }

    window.sessionStorage.setItem(savedViewsStorageKey, JSON.stringify(savedViews));
  }, [savedViews, savedViewsStorageKey]);

  useEffect(() => {
    const trimmedQuery = savedViewsQuery.trim();

    if (!trimmedQuery) {
      window.sessionStorage.removeItem(savedViewsQueryStorageKey);
      return;
    }

    window.sessionStorage.setItem(savedViewsQueryStorageKey, trimmedQuery);
  }, [savedViewsQuery, savedViewsQueryStorageKey]);

  useEffect(() => {
    const trimmedQuery = savedViewsQuery.trim();

    if (trimmedQuery.length < 2) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setRecentSavedViewSearches((current) => {
        const next = getNextRecentBoardSearches(current, trimmedQuery);

        if (next.length) {
          window.sessionStorage.setItem(
            savedViewRecentSearchesStorageKey,
            JSON.stringify(next)
          );
        }

        return next;
      });
    }, 420);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [savedViewsQuery, savedViewRecentSearchesStorageKey]);

  useEffect(() => {
    if (showEmptyRecentSearches) {
      window.sessionStorage.removeItem(showEmptyRecentSearchesStorageKey);
      return;
    }

    window.sessionStorage.setItem(showEmptyRecentSearchesStorageKey, "false");
  }, [showEmptyRecentSearches, showEmptyRecentSearchesStorageKey]);

  useEffect(() => {
    if (showStaleRecentSavedViewSearches) {
      window.sessionStorage.removeItem(showStaleRecentSavedViewSearchesStorageKey);
      return;
    }

    window.sessionStorage.setItem(showStaleRecentSavedViewSearchesStorageKey, "false");
  }, [showStaleRecentSavedViewSearches, showStaleRecentSavedViewSearchesStorageKey]);

  useEffect(() => {
    if (!lastAppliedSavedViewId) {
      window.sessionStorage.removeItem(lastAppliedSavedViewStorageKey);
      return;
    }

    window.sessionStorage.setItem(lastAppliedSavedViewStorageKey, lastAppliedSavedViewId);
  }, [lastAppliedSavedViewId, lastAppliedSavedViewStorageKey]);

  useEffect(() => {
    if (!recentlyClearedSavedViews.length) {
      window.sessionStorage.removeItem(clearedSavedViewsStorageKey);
      return;
    }

    window.sessionStorage.setItem(
      clearedSavedViewsStorageKey,
      JSON.stringify(recentlyClearedSavedViews)
    );
  }, [recentlyClearedSavedViews, clearedSavedViewsStorageKey]);

  useEffect(() => {
    const nextSearchParams = new URLSearchParams(searchParams);
    let hasChanges = false;

    boardFilterKeys.forEach((key) => {
      const value = filters[key];

      if (value) {
        if (nextSearchParams.get(key) !== value) {
          nextSearchParams.set(key, value);
          hasChanges = true;
        }

        return;
      }

      if (nextSearchParams.has(key)) {
        nextSearchParams.delete(key);
        hasChanges = true;
      }
    });

    const collapsedValue = collapsedListIds.join(",");

    if (collapsedValue) {
      if (nextSearchParams.get(collapsedListSearchParamKey) !== collapsedValue) {
        nextSearchParams.set(collapsedListSearchParamKey, collapsedValue);
        hasChanges = true;
      }
    } else if (nextSearchParams.has(collapsedListSearchParamKey)) {
      nextSearchParams.delete(collapsedListSearchParamKey);
      hasChanges = true;
    }

    if (hasChanges) {
      setSearchParams(nextSearchParams, { replace: true });
    }
  }, [collapsedListIds, filters, searchParams, setSearchParams]);

  useEffect(() => {
    if (!boardState.board) {
      return;
    }

    const activeListIds = new Set(boardState.board.lists.map((list) => list.id));

    setCollapsedListIds((current) => {
      const next = current.filter((listId) => activeListIds.has(listId));

      if (next.length !== current.length) {
        window.sessionStorage.setItem(collapsedListsStorageKey, JSON.stringify(next));
      }

      return next;
    });
  }, [boardState.board, collapsedListsStorageKey]);

  useEffect(() => {
    if (!boardState.board || !shouldHydrateDefaultSavedViewRef.current) {
      return;
    }

    if (hasBoardFilterSearchParams(searchParams) || hasCollapsedListSearchParam(searchParams)) {
      shouldHydrateDefaultSavedViewRef.current = false;
      return;
    }

    const hasSessionBoardViewState =
      !areBoardFiltersEqual(filters, defaultBoardFilters) || collapsedListIds.length > 0;

    if (hasSessionBoardViewState) {
      shouldHydrateDefaultSavedViewRef.current = false;
      return;
    }

    if (!defaultSavedView) {
      shouldHydrateDefaultSavedViewRef.current = false;
      return;
    }

    shouldHydrateDefaultSavedViewRef.current = false;
    setFilters(defaultSavedView.filters);
    setCollapsedListIds(defaultSavedView.collapsedListIds);
    setLastAppliedSavedViewId(defaultSavedView.id);
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: `Opened default saved board view: ${defaultSavedView.name}.`
    }));
  }, [boardState.board, collapsedListIds.length, defaultSavedView, filters, searchParams]);

  useEffect(() => {
    if (!lastAppliedSavedViewId) {
      return;
    }

    if (!savedViews.some((savedView) => savedView.id === lastAppliedSavedViewId)) {
      setLastAppliedSavedViewId("");
    }
  }, [savedViews, lastAppliedSavedViewId]);

  useEffect(() => {
    if (copyViewLinkState === "idle") {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setCopyViewLinkState("idle");
    }, 2200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [copyViewLinkState]);

  useEffect(() => {
    if (exportSavedViewsState === "idle") {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setExportSavedViewsState("idle");
    }, 2200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [exportSavedViewsState]);

  useEffect(() => {
    if (importSavedViewsState === "idle") {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setImportSavedViewsState("idle");
    }, 2200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [importSavedViewsState]);

  useEffect(() => {
    if (!copiedSavedViewId) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setCopiedSavedViewId("");
    }, 2200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [copiedSavedViewId]);

  useEffect(() => {
    const trimmedQuery = deferredQuery.trim();

    if (trimmedQuery.length < 2) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setRecentSearches((current) => {
        const next = getNextRecentBoardSearches(current, trimmedQuery);

        if (next.length) {
          window.sessionStorage.setItem(recentSearchesStorageKey, JSON.stringify(next));
        }

        return next;
      });
    }, 420);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [deferredQuery, recentSearchesStorageKey]);

  useEffect(() => {
    function handleSearchShortcut(event) {
      if (!boardState.board) {
        return;
      }

      const key = String(event.key || "");
      const isSearchFocused = document.activeElement === searchInputRef.current;
      const isEscapeShortcut = key === "Escape" && isSearchFocused;

      if (isEscapeShortcut) {
        event.preventDefault();

        if (filters.query.trim()) {
          handleClearSearch();
        } else {
          searchInputRef.current?.blur();
        }

        return;
      }

      if (isEditableShortcutTarget(event.target)) {
        return;
      }

      const isSlashShortcut =
        key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;
      const isSearchFocusShortcut =
        key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey) && !event.altKey;

      if (!isSlashShortcut && !isSearchFocusShortcut) {
        return;
      }

      event.preventDefault();
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    }

    window.addEventListener("keydown", handleSearchShortcut);

    return () => {
      window.removeEventListener("keydown", handleSearchShortcut);
    };
  }, [boardState.board, filters.query]);

  useEffect(() => {
    function handleSavedViewShortcut(event) {
      if (!boardState.board || isEditableShortcutTarget(event.target)) {
        return;
      }

      if (!event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }

      const key = String(event.key || "");

      if (key === "ArrowLeft" || key === "ArrowRight") {
        if (savedViews.length < 2) {
          return;
        }

        event.preventDefault();
        handleCycleSavedView(key === "ArrowLeft" ? "previous" : "next");
        return;
      }

      const shortcutIndex = Number.parseInt(key, 10) - 1;

      if (
        Number.isNaN(shortcutIndex) ||
        shortcutIndex < 0 ||
        shortcutIndex >= savedViews.length ||
        shortcutIndex >= 6
      ) {
        return;
      }

      event.preventDefault();
      handleApplySavedView(savedViews[shortcutIndex].id);
    }

    window.addEventListener("keydown", handleSavedViewShortcut);

    return () => {
      window.removeEventListener("keydown", handleSavedViewShortcut);
    };
  }, [boardState.board, savedViews, activeSavedViewIndex]);

  function handleFilterChange(name, value) {
    if (name === "showEmptyLists") {
      const nextValue = value === "true" ? "true" : "";

      setFilters((current) => {
        if (current.showEmptyLists === nextValue) {
          return current;
        }

        return {
          ...current,
          showEmptyLists: nextValue
        };
      });

      if (nextValue === "true") {
        setCollapsedListIds([]);
        setBoardState((current) => ({
          ...current,
          status: "success",
          message:
            "Show empty lists is on. Lists without matching cards will stay visible while you filter."
        }));
      } else {
        setBoardState((current) => ({
          ...current,
          status: "success",
          message: "Show empty lists is off. Empty filtered lists will hide again."
        }));
      }

      return;
    }

    setFilters((current) => ({
      ...current,
      [name]: value
    }));
  }

  function handleResetFilters() {
    setFilters(defaultBoardFilters);
  }

  function handleClearSearch() {
    setFilters((current) => ({
      ...current,
      query: ""
    }));

    setBoardState((current) => ({
      ...current,
      status: "success",
      message: "Cleared the current board search."
    }));

    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 0);
  }

  function handleFocusSearchInput() {
    const activeQuery = filters.query.trim();

    window.setTimeout(() => {
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    }, 0);

    setBoardState((current) => ({
      ...current,
      status: "success",
      message: activeQuery
        ? `Focused the main board search for: ${activeQuery}.`
        : "Focused the main board search."
    }));
  }

  function handleApplyRecentSearch(query) {
    const isAlreadyActive = filters.query.trim().toLowerCase() === query.trim().toLowerCase();

    if (isAlreadyActive) {
      setFilters((current) => ({
        ...current,
        query: ""
      }));

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: `Cleared active recent search: ${query}.`
      }));

      window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 0);

      return;
    }

    setFilters((current) => ({
      ...current,
      query
    }));

    setBoardState((current) => ({
      ...current,
      status: "success",
      message: `Reapplied recent search: ${query}.`
    }));

    window.setTimeout(() => {
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    }, 0);
  }

  function handleClearRecentSearches() {
    setRecentSearches([]);
    window.sessionStorage.removeItem(recentSearchesStorageKey);
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: "Cleared recent board searches."
    }));
  }

  function handleClearEmptyRecentSearches(queries) {
    const removableQueries = Array.isArray(queries)
      ? Array.from(
          new Set(
            queries
              .map((query) => String(query || "").trim().toLowerCase())
              .filter(Boolean)
          )
        )
      : [];

    if (!removableQueries.length) {
      return;
    }

    setRecentSearches((current) => {
      const removableQuerySet = new Set(removableQueries);
      const next = current.filter((item) => !removableQuerySet.has(item.toLowerCase()));

      if (next.length) {
        window.sessionStorage.setItem(recentSearchesStorageKey, JSON.stringify(next));
      } else {
        window.sessionStorage.removeItem(recentSearchesStorageKey);
      }

      return next;
    });

    setBoardState((current) => ({
      ...current,
      status: "success",
      message: `Removed ${removableQueries.length} empty recent board search${
        removableQueries.length === 1 ? "" : "es"
      }.`
    }));
  }

  function handleToggleShowEmptyRecentSearches() {
    const nextValue = !showEmptyRecentSearches;
    setShowEmptyRecentSearches(nextValue);
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: nextValue
        ? "Showing empty recent board searches again."
        : "Hid empty recent board searches for this board."
    }));
  }

  function handleRemoveRecentSearch(query) {
    const isActiveRecentSearch = filters.query.trim().toLowerCase() === query.trim().toLowerCase();

    setRecentSearches((current) => {
      const next = current.filter((item) => item.toLowerCase() !== query.toLowerCase());

      if (next.length) {
        window.sessionStorage.setItem(recentSearchesStorageKey, JSON.stringify(next));
      } else {
        window.sessionStorage.removeItem(recentSearchesStorageKey);
      }

      return next;
    });

    if (isActiveRecentSearch) {
      setFilters((current) => ({
        ...current,
        query: ""
      }));

      window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 0);
    }

    setBoardState((current) => ({
      ...current,
      status: "success",
      message: isActiveRecentSearch
        ? `Removed active recent search: ${query}. Cleared the current board search too.`
        : `Removed recent search: ${query}.`
    }));
  }

  function handleApplyQuickView(preset) {
    const currentUserName = session?.user?.name || "";

    if (preset === "mine" && !currentUserName) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: "Sign in before using the My Cards quick view."
      }));
      return;
    }

    setFilters((current) => getQuickViewFilters(preset, currentUserName, current));
    setCollapsedListIds([]);

    setBoardState((current) => ({
      ...current,
      status: "success",
      message:
        preset === "mine"
          ? `Showing cards assigned to ${currentUserName} and expanding the board view.`
          : preset === "high-priority"
            ? "Showing high-priority cards and expanding the board view."
            : "Showing cards due today and expanding the board view."
    }));
  }

  function handleResetBoardView() {
    setFilters(defaultBoardFilters);
    setCollapsedListIds([]);
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: "Reset the board view back to its default state."
    }));
  }

  function handleSaveCurrentView() {
    if (!boardState.board) {
      return;
    }

    const existingSavedView = savedViews.find((savedView) => savedView.id === activeSavedViewId);
    const suggestedName =
      existingSavedView?.name ||
      (lastAppliedSavedView ? `${lastAppliedSavedView.name} Copy` : `Saved View ${savedViews.length + 1}`);
    const providedName = window.prompt("Name this board view:", suggestedName);

    if (providedName === null) {
      return;
    }

    const trimmedName = providedName.trim();

    if (!trimmedName) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: "Enter a name before saving this board view."
      }));
      return;
    }

    const uniqueName = getUniqueSavedViewName(trimmedName, savedViews, existingSavedView?.id || "");

    const nextSavedView = {
      id: existingSavedView?.id || `saved_view_${Date.now()}`,
      name: uniqueName,
      filters: { ...filters },
      collapsedListIds: [...collapsedListIds],
      updatedAt: getCurrentSavedViewTimestamp(),
      isDefault: existingSavedView?.isDefault || false
    };

    setRecentlyClearedSavedViews([]);
    setLastAppliedSavedViewId(nextSavedView.id);
    setSavedViews((current) =>
      [nextSavedView, ...current.filter((savedView) => savedView.id !== nextSavedView.id)].slice(
        0,
        6
      )
    );

    setBoardState((current) => ({
      ...current,
      status: "success",
      message: existingSavedView
        ? uniqueName === trimmedName
          ? `Updated saved board view: ${uniqueName}.`
          : `Updated saved board view as ${uniqueName} to avoid a duplicate name.`
        : uniqueName === trimmedName
          ? `Saved board view: ${uniqueName}.`
          : `Saved board view as ${uniqueName} to avoid a duplicate name.`
    }));
  }

  function handleApplySavedView(savedViewId) {
    const savedView = savedViews.find((item) => item.id === savedViewId);

    if (!savedView) {
      return;
    }

    setLastAppliedSavedViewId(savedView.id);
    setFilters(savedView.filters);
    setCollapsedListIds(savedView.collapsedListIds);
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: `Applied saved board view: ${savedView.name}.`
    }));
  }

  function handleCycleSavedView(direction) {
    if (savedViews.length < 2) {
      return;
    }

    const nextIndex =
      activeSavedViewIndex === -1
        ? direction === "previous"
          ? savedViews.length - 1
          : 0
        : direction === "previous"
          ? (activeSavedViewIndex - 1 + savedViews.length) % savedViews.length
          : (activeSavedViewIndex + 1) % savedViews.length;

    handleApplySavedView(savedViews[nextIndex].id);
  }

  function handleUpdateLastAppliedSavedView() {
    if (!lastAppliedSavedView) {
      return;
    }

    const nextUpdatedAt = getCurrentSavedViewTimestamp();

    setRecentlyClearedSavedViews([]);
    setSavedViews((current) =>
      current.map((savedView) =>
        savedView.id === lastAppliedSavedView.id
          ? {
              ...savedView,
              filters: { ...filters },
              collapsedListIds: [...collapsedListIds],
              updatedAt: nextUpdatedAt
            }
          : savedView
      )
    );
    setLastAppliedSavedViewId(lastAppliedSavedView.id);
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: `Updated saved board view: ${lastAppliedSavedView.name}.`
    }));
  }

  function handleRevertModifiedSavedViewChange(changeKey) {
    if (!lastAppliedSavedView) {
      return;
    }

    if (changeKey === "collapsedListIds") {
      setCollapsedListIds([...lastAppliedSavedView.collapsedListIds]);
      setBoardState((current) => ({
        ...current,
        status: "success",
        message: "Reset collapsed lists to the saved view value."
      }));
      return;
    }

    if (!Object.prototype.hasOwnProperty.call(defaultBoardFilters, changeKey)) {
      return;
    }

    const savedFilters = lastAppliedSavedView.filters || defaultBoardFilters;
    const fieldLabels = {
      query: "search",
      listId: "list filter",
      assignee: "assignee filter",
      label: "label filter",
      priority: "priority filter",
      dueLabel: "due filter",
      sortBy: "sort order",
      showEmptyLists: "empty-list visibility"
    };

    setFilters((current) => ({
      ...current,
      [changeKey]: savedFilters[changeKey] || defaultBoardFilters[changeKey]
    }));
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: `Reset ${fieldLabels[changeKey] || "saved-view change"} to the saved view value.`
    }));
  }

  async function handleCopySavedViewLink(savedViewId) {
    const savedView = savedViews.find((item) => item.id === savedViewId);

    if (!savedView) {
      return;
    }

    try {
      await copyTextToClipboard(
        buildBoardViewUrl(boardId, savedView.filters, savedView.collapsedListIds)
      );
      setCopiedSavedViewId(savedView.id);
      setBoardState((current) => ({
        ...current,
        status: "success",
        message: `Copied saved board view link: ${savedView.name}.`
      }));
    } catch (error) {
      setCopiedSavedViewId("");
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Saved board view link copy failed."
      }));
    }
  }

  function handleExportSavedViews() {
    if (!savedViews.length) {
      return;
    }

    try {
      const payload = {
        boardId,
        boardName: boardState.board?.name || boardId,
        exportedAt: new Date().toISOString(),
        savedViews: savedViews.map((savedView) => ({
          id: savedView.id,
          name: savedView.name,
          filters: savedView.filters,
          collapsedListIds: savedView.collapsedListIds,
          updatedAt: savedView.updatedAt,
          isDefault: Boolean(savedView.isDefault)
        }))
      };
      const safeBoardName = String(boardState.board?.name || boardId)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || boardId;

      downloadTextFile(
        `${safeBoardName}-saved-views.json`,
        JSON.stringify(payload, null, 2)
      );
      setExportSavedViewsState("success");
      setBoardState((current) => ({
        ...current,
        status: "success",
        message: `Exported saved board views for ${boardState.board?.name || boardId}.`
      }));
    } catch (error) {
      setExportSavedViewsState("error");
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Saved board views export failed."
      }));
    }
  }

  async function handleImportSavedViews(file) {
    if (!file) {
      return;
    }

    try {
      const fileContents = await file.text();
      const parsedPayload = JSON.parse(fileContents);

      if (parsedPayload?.boardId && parsedPayload.boardId !== boardId) {
        throw new Error("This saved-view backup belongs to a different board.");
      }

      const importedSavedViews = normalizeSavedViewRecords(parsedPayload?.savedViews);

      if (!importedSavedViews.length) {
        throw new Error("The selected file does not contain any saved board views.");
      }

      const originalImportedNames = Array.isArray(parsedPayload?.savedViews)
        ? parsedPayload.savedViews.map((savedView) => String(savedView?.name || "").trim())
        : [];

      if (savedViews.length) {
        const shouldReplace = window.confirm(
          "Replace the current saved board views with the imported backup?"
        );

        if (!shouldReplace) {
          return;
        }
      }

      setCopiedSavedViewId("");
      setRecentlyClearedSavedViews([]);
      setSavedViews(importedSavedViews);
      setImportSavedViewsState("success");
      setBoardState((current) => ({
        ...current,
        status: "success",
        message: importedSavedViews.some(
          (savedView, index) => originalImportedNames[index] && originalImportedNames[index] !== savedView.name
        )
          ? `Imported ${importedSavedViews.length} saved board view${
              importedSavedViews.length === 1 ? "" : "s"
            } from backup and adjusted duplicate names.`
          : `Imported ${importedSavedViews.length} saved board view${
              importedSavedViews.length === 1 ? "" : "s"
            } from backup.`
      }));
    } catch (error) {
      setImportSavedViewsState("error");
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Saved board views import failed."
      }));
    }
  }

  function handleDeleteSavedView(savedViewId) {
    const savedView = savedViews.find((item) => item.id === savedViewId);

    if (!savedView) {
      return;
    }

    setRecentlyClearedSavedViews([]);
    if (lastAppliedSavedViewId === savedViewId) {
      setLastAppliedSavedViewId("");
    }
    setSavedViews((current) => current.filter((item) => item.id !== savedViewId));
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: `Removed saved board view: ${savedView.name}.`
    }));
  }

  function handleRenameSavedView(savedViewId) {
    const savedView = savedViews.find((item) => item.id === savedViewId);

    if (!savedView) {
      return;
    }

    const providedName = window.prompt("Rename this saved board view:", savedView.name);

    if (providedName === null) {
      return;
    }

    const trimmedName = providedName.trim();

    if (!trimmedName) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: "Enter a name before renaming this board view."
      }));
      return;
    }

    const uniqueName = getUniqueSavedViewName(trimmedName, savedViews, savedViewId);

    setRecentlyClearedSavedViews([]);
    setSavedViews((current) =>
      current.map((item) =>
        item.id === savedViewId
          ? {
              ...item,
              name: uniqueName,
              updatedAt: getCurrentSavedViewTimestamp()
            }
          : item
      )
    );

    setBoardState((current) => ({
      ...current,
      status: "success",
      message:
        uniqueName === trimmedName
          ? `Renamed saved board view to ${uniqueName}.`
          : `Renamed saved board view to ${uniqueName} to avoid a duplicate name.`
    }));
  }

  function handleDuplicateSavedView(savedViewId) {
    const savedView = savedViews.find((item) => item.id === savedViewId);

    if (!savedView) {
      return;
    }

    const nextSavedView = {
      id: `saved_view_${Date.now()}`,
      name: getUniqueSavedViewName(`${savedView.name} Copy`, savedViews),
      filters: { ...savedView.filters },
      collapsedListIds: [...savedView.collapsedListIds],
      updatedAt: getCurrentSavedViewTimestamp(),
      isDefault: false
    };

    setRecentlyClearedSavedViews([]);
    setSavedViews((current) => [nextSavedView, ...current].slice(0, 6));
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: `Duplicated saved board view: ${savedView.name}.`
    }));
  }

  function handleMoveSavedView(savedViewId, direction) {
    setRecentlyClearedSavedViews([]);
    setSavedViews((current) => {
      const currentIndex = current.findIndex((item) => item.id === savedViewId);

      if (currentIndex === -1) {
        return current;
      }

      const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

      if (targetIndex < 0 || targetIndex >= current.length) {
        return current;
      }

      const next = [...current];
      const [savedView] = next.splice(currentIndex, 1);
      next.splice(targetIndex, 0, savedView);
      return next;
    });

    const savedView = savedViews.find((item) => item.id === savedViewId);

    if (!savedView) {
      return;
    }

    setBoardState((current) => ({
      ...current,
      status: "success",
      message: `Moved saved board view ${direction}: ${savedView.name}.`
    }));
  }

  function handleSetDefaultSavedView(savedViewId) {
    const savedView = savedViews.find((item) => item.id === savedViewId);

    if (!savedView) {
      return;
    }

    const nextIsDefault = !savedView.isDefault;
    const nextUpdatedAt = getCurrentSavedViewTimestamp();

    setRecentlyClearedSavedViews([]);
    setSavedViews((current) =>
      current.map((item) => {
        const willBeDefault = item.id === savedViewId ? nextIsDefault : false;

        return item.isDefault === willBeDefault
          ? item
          : {
              ...item,
              isDefault: willBeDefault,
              updatedAt: nextUpdatedAt
            };
      })
    );
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: nextIsDefault
        ? `Set default saved board view: ${savedView.name}.`
        : `Cleared the default saved board view: ${savedView.name}.`
    }));
  }

  function handleClearSavedViews() {
    if (!savedViews.length) {
      return;
    }

    const isConfirmed = window.confirm(
      "Remove all saved board views for this board from the current browser session?"
    );

    if (!isConfirmed) {
      return;
    }

    setRecentlyClearedSavedViews(savedViews);
    setLastAppliedSavedViewId("");
    setSavedViews([]);
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: "Cleared all saved board views for this board."
    }));
  }

  function handleRestoreClearedSavedViews() {
    if (!recentlyClearedSavedViews.length || savedViews.length) {
      return;
    }

    setSavedViews(recentlyClearedSavedViews);
    setRecentlyClearedSavedViews([]);
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: "Restored the last cleared saved board views."
    }));
  }

  function handleSavedViewsQueryChange(nextQuery) {
    setSavedViewsQuery(nextQuery);
  }

  function handleClearSavedViewsQuery() {
    setSavedViewsQuery("");
  }

  function handleApplyRecentSavedViewSearch(query) {
    setSavedViewsQuery(query);
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: `Reapplied recent saved-view search: ${query}.`
    }));
  }

  function handleClearRecentSavedViewSearches() {
    setRecentSavedViewSearches([]);
    window.sessionStorage.removeItem(savedViewRecentSearchesStorageKey);
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: "Cleared recent saved-view searches."
    }));
  }

  function handleClearEmptyRecentSavedViewSearches(queries) {
    const removableQueries = Array.isArray(queries)
      ? Array.from(
          new Set(
            queries
              .map((query) => String(query || "").trim().toLowerCase())
              .filter(Boolean)
          )
        )
      : [];

    if (!removableQueries.length) {
      return;
    }

    setRecentSavedViewSearches((current) => {
      const removableQuerySet = new Set(removableQueries);
      const next = current.filter((item) => !removableQuerySet.has(item.toLowerCase()));

      if (next.length) {
        window.sessionStorage.setItem(savedViewRecentSearchesStorageKey, JSON.stringify(next));
      } else {
        window.sessionStorage.removeItem(savedViewRecentSearchesStorageKey);
      }

      return next;
    });

    setBoardState((current) => ({
      ...current,
      status: "success",
      message: `Removed ${removableQueries.length} stale recent saved-view search${
        removableQueries.length === 1 ? "" : "es"
      }.`
    }));
  }

  function handleRemoveRecentSavedViewSearch(query) {
    setRecentSavedViewSearches((current) => {
      const next = current.filter((item) => item.toLowerCase() !== query.toLowerCase());

      if (next.length) {
        window.sessionStorage.setItem(savedViewRecentSearchesStorageKey, JSON.stringify(next));
      } else {
        window.sessionStorage.removeItem(savedViewRecentSearchesStorageKey);
      }

      return next;
    });

    setBoardState((current) => ({
      ...current,
      status: "success",
      message: `Removed recent saved-view search: ${query}.`
    }));
  }

  function handleToggleShowStaleRecentSavedViewSearches() {
    const nextValue = !showStaleRecentSavedViewSearches;
    setShowStaleRecentSavedViewSearches(nextValue);
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: nextValue
        ? "Showing stale recent saved-view searches again."
        : "Hid stale recent saved-view searches for this board."
    }));
  }

  function handleToggleListCollapse(listId) {
    setCollapsedListIds((current) => {
      const next = current.includes(listId)
        ? current.filter((id) => id !== listId)
        : [...current, listId];

      window.sessionStorage.setItem(collapsedListsStorageKey, JSON.stringify(next));
      return next;
    });
  }

  function handleCollapseVisibleLists() {
    if (!visibleListIds.length) {
      return;
    }

    setCollapsedListIds((current) => {
      const next = Array.from(new Set([...current, ...visibleListIds]));
      window.sessionStorage.setItem(collapsedListsStorageKey, JSON.stringify(next));
      return next;
    });

    setBoardState((current) => ({
      ...current,
      status: "success",
      message: `Collapsed ${visibleListIds.length} visible list${visibleListIds.length === 1 ? "" : "s"}.`
    }));
  }

  function handleExpandVisibleLists() {
    if (!visibleListIds.length) {
      return;
    }

    setCollapsedListIds((current) => {
      const visibleListIdSet = new Set(visibleListIds);
      const next = current.filter((listId) => !visibleListIdSet.has(listId));
      window.sessionStorage.setItem(collapsedListsStorageKey, JSON.stringify(next));
      return next;
    });

    setBoardState((current) => ({
      ...current,
      status: "success",
      message: `Expanded ${visibleListIds.length} visible list${visibleListIds.length === 1 ? "" : "s"}.`
    }));
  }

  async function handleCopyViewLink() {
    try {
      await copyTextToClipboard(window.location.href);
      setCopyViewLinkState("success");
      setBoardState((current) => ({
        ...current,
        status: "success",
        message: "Copied the current board view link."
      }));
    } catch (error) {
      setCopyViewLinkState("error");
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Board view link copy failed."
      }));
    }
  }

  function handleClearSession() {
    clearAuthSession();
    setSession(null);
    setDeletingBoard(false);
    setBoardState({
      status: "unauthorized",
      message: "Session cleared. Sign in again to open this board.",
      board: null
    });
  }

  function handleStartEditBoard() {
    setEditingBoard(boardState.board);
  }

  function handleCloseEditBoard() {
    setEditingBoard(null);
    setSavingBoard(false);
  }

  async function handleCreateCard(listId, payload) {
    if (!session?.token) {
      throw new Error("You need to sign in before creating a card.");
    }

    try {
      const data = await createBoardCard(boardId, listId, payload, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));

      return data.card;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Card creation failed."
      }));

      throw error;
    }
  }

  async function handleCreateList(payload) {
    if (!session?.token) {
      throw new Error("You need to sign in before creating a list.");
    }

    try {
      const data = await createBoardList(boardId, payload, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));

      return data.list;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "List creation failed."
      }));

      throw error;
    }
  }

  async function handleAddMember(payload) {
    if (!session?.token) {
      throw new Error("You need to sign in before adding a member.");
    }

    setAddingMember(true);

    try {
      const data = await createBoardMember(boardId, payload, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));

      return data.member;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Member add failed."
      }));

      throw error;
    } finally {
      setAddingMember(false);
    }
  }

  async function handleRemoveMember(member) {
    if (!session?.token) {
      throw new Error("You need to sign in before removing a member.");
    }

    const isConfirmed = window.confirm(`Remove ${member.name} from this board?`);

    if (!isConfirmed) {
      return null;
    }

    setRemovingMemberId(member.id);

    try {
      const data = await deleteBoardMember(boardId, member.id, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));

      return data.member;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Member remove failed."
      }));
      return null;
    } finally {
      setRemovingMemberId("");
    }
  }

  async function handleMoveCard(cardId, targetListId) {
    if (!session?.token) {
      throw new Error("You need to sign in before moving a card.");
    }

    setMovingCardId(cardId);

    try {
      const data = await moveBoardCard(boardId, cardId, { targetListId }, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Card move failed."
      }));
    } finally {
      setMovingCardId("");
    }
  }

  async function handleDropCard(cardId, targetCardId, targetListId) {
    if (!session?.token) {
      throw new Error("You need to sign in before moving a card.");
    }

    const dropPlan = getCardDropPlan(boardState.board, cardId, targetCardId, targetListId);

    if (!dropPlan) {
      return;
    }

    setMovingCardId(cardId);

    try {
      let latestBoard = boardState.board;

      if (dropPlan.requiresListMove) {
        const movedCard = await moveBoardCard(boardId, cardId, { targetListId }, session.token);

        latestBoard = movedCard.board;
        setBoardState((current) => ({
          ...current,
          status: "success",
          message: movedCard.message,
          board: movedCard.board
        }));
      }

      if (dropPlan.reorderDirection) {
        for (let step = 0; step < dropPlan.reorderSteps; step += 1) {
          const reorderedCard = await reorderBoardCard(
            boardId,
            cardId,
            { direction: dropPlan.reorderDirection },
            session.token
          );

          latestBoard = reorderedCard.board;
          setBoardState((current) => ({
            ...current,
            status: "success",
            message: reorderedCard.message,
            board: reorderedCard.board
          }));
        }
      }

      if (!dropPlan.requiresListMove && !dropPlan.reorderDirection) {
        setBoardState((current) => ({
          ...current,
          status: "success",
          message: "Card is already in that position.",
          board: latestBoard
        }));
      }
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Card drag failed."
      }));
    } finally {
      setMovingCardId("");
    }
  }

  async function handleReorderCard(cardId, direction) {
    if (!session?.token) {
      throw new Error("You need to sign in before reordering a card.");
    }

    setMovingCardId(cardId);

    try {
      const data = await reorderBoardCard(boardId, cardId, { direction }, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Card reorder failed."
      }));
    } finally {
      setMovingCardId("");
    }
  }

  async function handleReorderList(listId, direction) {
    if (!session?.token) {
      throw new Error("You need to sign in before reordering a list.");
    }

    setMovingListId(listId);

    try {
      const data = await reorderBoardList(boardId, listId, { direction }, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "List reorder failed."
      }));
    } finally {
      setMovingListId("");
    }
  }

  async function handleDropList(listId, targetListId) {
    if (!session?.token) {
      throw new Error("You need to sign in before moving a list.");
    }

    const dropPlan = getListDropPlan(boardState.board, listId, targetListId);

    if (!dropPlan) {
      return;
    }

    setMovingListId(listId);

    try {
      let latestBoard = boardState.board;

      if (dropPlan.reorderDirection) {
        for (let step = 0; step < dropPlan.reorderSteps; step += 1) {
          const reorderedList = await reorderBoardList(
            boardId,
            listId,
            { direction: dropPlan.reorderDirection },
            session.token
          );

          latestBoard = reorderedList.board;
          setBoardState((current) => ({
            ...current,
            status: "success",
            message: reorderedList.message,
            board: reorderedList.board
          }));
        }
      }

      if (!dropPlan.reorderDirection) {
        setBoardState((current) => ({
          ...current,
          status: "success",
          message: "List is already in that position.",
          board: latestBoard
        }));
      }
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "List drag failed."
      }));
    } finally {
      setMovingListId("");
    }
  }

  async function handleSaveBoard(payload) {
    if (!session?.token) {
      throw new Error("You need to sign in before editing the board.");
    }

    setSavingBoard(true);

    try {
      const data = await updateBoardDetails(boardId, payload, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingBoard(null);
      return data.board;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Board update failed."
      }));

      throw error;
    } finally {
      setSavingBoard(false);
    }
  }

  async function handleArchiveBoard() {
    if (!session?.token || !boardState.board) {
      throw new Error("You need to sign in before archiving this board.");
    }

    const isConfirmed = window.confirm(
      `Archive "${boardState.board.name}" and move it out of the active workspace? You can restore it later.`
    );

    if (!isConfirmed) {
      return null;
    }

    setArchivingBoard(true);

    try {
      const data = await archiveWorkspaceBoard(boardId, session.token);

      window.sessionStorage.setItem("workspaceFlashMessage", data.message);
      navigate("/workspace", { replace: true });
      return data.board;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Board archive failed."
      }));

      throw error;
    } finally {
      setArchivingBoard(false);
    }
  }

  async function handleDeleteBoard() {
    if (!session?.token || !boardState.board) {
      throw new Error("You need to sign in before deleting this board.");
    }

    const isConfirmed = window.confirm(
      `Delete "${boardState.board.name}" permanently from the workspace? This cannot be undone.`
    );

    if (!isConfirmed) {
      return null;
    }

    setDeletingBoard(true);

    try {
      const data = await deleteWorkspaceBoard(boardId, session.token);

      window.sessionStorage.setItem("workspaceFlashMessage", data.message);
      navigate("/workspace", { replace: true });
      return data.board;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Board delete failed."
      }));

      throw error;
    } finally {
      setDeletingBoard(false);
    }
  }

  async function handleDuplicateBoard() {
    if (!session?.token || !boardState.board) {
      throw new Error("You need to sign in before duplicating this board.");
    }

    setDuplicatingBoard(true);

    try {
      const data = await duplicateWorkspaceBoard(boardId, session.token);

      window.sessionStorage.setItem("boardFlashMessage", data.message);
      navigate(`/boards/${data.board.id}`, { replace: true });
      return data.board;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Board duplicate failed."
      }));

      throw error;
    } finally {
      setDuplicatingBoard(false);
    }
  }

  async function handleToggleBoardStar() {
    if (!session?.token) {
      throw new Error("You need to sign in before starring this board.");
    }

    setStarringBoard(true);

    try {
      const data = await toggleWorkspaceBoardStar(boardId, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      return data.board;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Board star update failed."
      }));

      throw error;
    } finally {
      setStarringBoard(false);
    }
  }

  function handleStartEditCard(card) {
    setEditingCard(card);
  }

  function handleOpenRecentSearchMatch(cardId) {
    const matchingCard = boardState.board?.lists
      ?.flatMap((list) => list.cards)
      ?.find((card) => card.id === cardId);

    if (!matchingCard) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: "The matching card could not be opened from the current board state."
      }));
      return;
    }

    setEditingCard(matchingCard);
    setBoardState((current) => ({
      ...current,
      status: "success",
      message: `Opened the only matching card: ${matchingCard.title}.`
    }));
  }

  function handleStartEditList(list) {
    setEditingList(list);
  }

  function handleCloseEditCard() {
    setEditingCard(null);
    setAddingChecklistCardId("");
    setArchivingCardId("");
    setCommentingCardId("");
    setDeletingCommentId("");
    setDeletingChecklistItemId("");
    setSavingCardId("");
    setSavingCommentId("");
    setSavingChecklistItemId("");
    setTogglingChecklistItemId("");
    setDuplicatingCardId("");
  }

  function handleCloseEditList() {
    setEditingList(null);
    setArchivingListId("");
    setSavingListId("");
    setDeletingListId("");
    setDuplicatingListId("");
  }

  async function handleSaveCard(cardId, payload) {
    if (!session?.token) {
      throw new Error("You need to sign in before editing a card.");
    }

    setSavingCardId(cardId);

    try {
      const data = await updateBoardCard(boardId, cardId, payload, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingCard(null);
      return data.card;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Card update failed."
      }));

      throw error;
    } finally {
      setSavingCardId("");
    }
  }

  async function handleAddComment(cardId, payload) {
    if (!session?.token) {
      throw new Error("You need to sign in before commenting on a card.");
    }

    setCommentingCardId(cardId);

    try {
      const data = await createBoardComment(boardId, cardId, payload, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingCard(data.card);
      return data.comment;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Comment add failed."
      }));

      throw error;
    } finally {
      setCommentingCardId("");
    }
  }

  async function handleDeleteComment(cardId, commentId) {
    if (!session?.token) {
      throw new Error("You need to sign in before removing a comment.");
    }

    setDeletingCommentId(commentId);

    try {
      const data = await deleteBoardComment(boardId, cardId, commentId, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingCard(data.card);
      return data.comment;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Comment remove failed."
      }));

      throw error;
    } finally {
      setDeletingCommentId("");
    }
  }

  async function handleUpdateComment(cardId, commentId, payload) {
    if (!session?.token) {
      throw new Error("You need to sign in before editing a comment.");
    }

    setSavingCommentId(commentId);

    try {
      const data = await updateBoardComment(boardId, cardId, commentId, payload, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingCard(data.card);
      return data.comment;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Comment update failed."
      }));

      throw error;
    } finally {
      setSavingCommentId("");
    }
  }

  async function handleAddChecklistItem(cardId, payload) {
    if (!session?.token) {
      throw new Error("You need to sign in before adding a checklist item.");
    }

    setAddingChecklistCardId(cardId);

    try {
      const data = await createBoardChecklistItem(boardId, cardId, payload, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingCard(data.card);
      return data.checklistItem;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Checklist item add failed."
      }));

      throw error;
    } finally {
      setAddingChecklistCardId("");
    }
  }

  async function handleToggleChecklistItem(cardId, itemId) {
    if (!session?.token) {
      throw new Error("You need to sign in before updating a checklist item.");
    }

    setTogglingChecklistItemId(itemId);

    try {
      const data = await toggleBoardChecklistItem(boardId, cardId, itemId, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingCard(data.card);
      return data.checklistItem;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Checklist item update failed."
      }));

      throw error;
    } finally {
      setTogglingChecklistItemId("");
    }
  }

  async function handleDeleteChecklistItem(cardId, itemId) {
    if (!session?.token) {
      throw new Error("You need to sign in before removing a checklist item.");
    }

    setDeletingChecklistItemId(itemId);

    try {
      const data = await deleteBoardChecklistItem(boardId, cardId, itemId, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingCard(data.card);
      return data.checklistItem;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Checklist item remove failed."
      }));

      throw error;
    } finally {
      setDeletingChecklistItemId("");
    }
  }

  async function handleUpdateChecklistItem(cardId, itemId, payload) {
    if (!session?.token) {
      throw new Error("You need to sign in before editing a checklist item.");
    }

    setSavingChecklistItemId(itemId);

    try {
      const data = await updateBoardChecklistItem(boardId, cardId, itemId, payload, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingCard(data.card);
      return data.checklistItem;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Checklist item update failed."
      }));

      throw error;
    } finally {
      setSavingChecklistItemId("");
    }
  }

  async function handleDeleteCard(cardId) {
    if (!session?.token) {
      throw new Error("You need to sign in before deleting a card.");
    }

    setDeletingCardId(cardId);

    try {
      const data = await deleteBoardCard(boardId, cardId, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingCard(null);
      return data.card;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Card delete failed."
      }));

      throw error;
    } finally {
      setDeletingCardId("");
    }
  }

  async function handleDeleteArchivedCard(card) {
    if (!session?.token) {
      throw new Error("You need to sign in before deleting an archived card.");
    }

    const isConfirmed = window.confirm(
      `Delete archived card "${card.title}" permanently? This cannot be undone.`
    );

    if (!isConfirmed) {
      return null;
    }

    setDeletingCardId(card.id);

    try {
      const data = await deleteArchivedBoardCard(boardId, card.id, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      return data.card;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Archived card delete failed."
      }));

      throw error;
    } finally {
      setDeletingCardId("");
    }
  }

  async function handleDuplicateCard(cardId) {
    if (!session?.token) {
      throw new Error("You need to sign in before duplicating a card.");
    }

    setDuplicatingCardId(cardId);

    try {
      const data = await duplicateBoardCard(boardId, cardId, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingCard(null);
      return data.card;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Card duplicate failed."
      }));

      throw error;
    } finally {
      setDuplicatingCardId("");
    }
  }

  async function handleArchiveCard(cardId) {
    if (!session?.token) {
      throw new Error("You need to sign in before archiving a card.");
    }

    setArchivingCardId(cardId);

    try {
      const data = await archiveBoardCard(boardId, cardId, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingCard(null);
      return data.card;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Card archive failed."
      }));

      throw error;
    } finally {
      setArchivingCardId("");
    }
  }

  async function handleRestoreCard(card) {
    if (!session?.token) {
      throw new Error("You need to sign in before restoring a card.");
    }

    setRestoringCardId(card.id);

    try {
      const data = await restoreBoardCard(boardId, card.id, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      return data.card;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Card restore failed."
      }));

      throw error;
    } finally {
      setRestoringCardId("");
    }
  }

  async function handleArchiveList(listId) {
    if (!session?.token) {
      throw new Error("You need to sign in before archiving a list.");
    }

    setArchivingListId(listId);

    try {
      const data = await archiveBoardList(boardId, listId, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingList(null);
      return data.list;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "List archive failed."
      }));

      throw error;
    } finally {
      setArchivingListId("");
    }
  }

  async function handleRestoreList(list) {
    if (!session?.token) {
      throw new Error("You need to sign in before restoring a list.");
    }

    setRestoringListId(list.id);

    try {
      const data = await restoreBoardList(boardId, list.id, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      return data.list;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "List restore failed."
      }));

      throw error;
    } finally {
      setRestoringListId("");
    }
  }

  async function handleDeleteArchivedList(list) {
    if (!session?.token) {
      throw new Error("You need to sign in before deleting an archived list.");
    }

    const isConfirmed = window.confirm(
      `Delete archived list "${list.name}" permanently? All cards inside it will be removed too.`
    );

    if (!isConfirmed) {
      return null;
    }

    setDeletingListId(list.id);

    try {
      const data = await deleteArchivedBoardList(boardId, list.id, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      return data.list;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Archived list delete failed."
      }));

      throw error;
    } finally {
      setDeletingListId("");
    }
  }

  async function handleSaveList(listId, payload) {
    if (!session?.token) {
      throw new Error("You need to sign in before editing a list.");
    }

    setSavingListId(listId);

    try {
      const data = await updateBoardList(boardId, listId, payload, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingList(null);
      return data.list;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "List update failed."
      }));

      throw error;
    } finally {
      setSavingListId("");
    }
  }

  async function handleDeleteList(listId) {
    if (!session?.token) {
      throw new Error("You need to sign in before deleting a list.");
    }

    setDeletingListId(listId);

    try {
      const data = await deleteBoardList(boardId, listId, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingList(null);
      return data.list;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "List delete failed."
      }));

      throw error;
    } finally {
      setDeletingListId("");
    }
  }

  async function handleDuplicateList(listId) {
    if (!session?.token) {
      throw new Error("You need to sign in before duplicating a list.");
    }

    setDuplicatingListId(listId);

    try {
      const data = await duplicateBoardList(boardId, listId, session.token);

      setBoardState((current) => ({
        ...current,
        status: "success",
        message: data.message,
        board: data.board
      }));
      setEditingList(null);
      return data.list;
    } catch (error) {
      setBoardState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "List duplicate failed."
      }));

      throw error;
    } finally {
      setDuplicatingListId("");
    }
  }

  return (
    <AppShell contentClassName="page-shell__content--fluid">
      <section className="hero-card">
        <p className="eyebrow">Board Page</p>
        <h1>The applied recent-search header can now open the only matching card directly.</h1>
        <p className="hero-card__text">
          This step makes the one-match recent-search header more useful, not just more descriptive.
          When the applied search narrows down to a single visible card, you can now open that card
          editor directly from the recent-search header.
        </p>
        <div className="hero-card__actions">
          <Link className="ghost-link" to="/workspace">
            Back to Workspace
          </Link>
          <Link className="primary-button primary-button--link" to="/login">
            Go to Login
          </Link>
        </div>
      </section>

      <section className="status-card">
        <div className="status-card__header">
          <div>
            <p className="eyebrow">Board State</p>
            <h2>Board request status</h2>
          </div>
          <span className={`status-badge status-badge--${boardState.status}`}>
            {boardState.status === "loading" && "Loading"}
            {boardState.status === "success" && "Ready"}
            {boardState.status === "error" && "Error"}
            {boardState.status === "unauthorized" && "Locked"}
          </span>
        </div>

        <p className="status-card__message">{boardState.message}</p>

        {session ? (
          <div className="session-actions">
            <p className="status-card__meta">Signed in as {session.user.email}</p>
            <button type="button" className="secondary-button" onClick={handleClearSession}>
              Clear Session
            </button>
          </div>
        ) : null}
      </section>

      {boardState.board ? (
        <BoardFilters
          activeSavedViewId={activeSavedViewId}
          canCollapseVisibleLists={canCollapseVisibleLists}
          canCycleSavedViews={canCycleSavedViews}
          canExpandVisibleLists={canExpandVisibleLists}
          canSaveCurrentView={canSaveCurrentView}
          canRestoreClearedSavedViews={canRestoreClearedSavedViews}
          canResetBoardView={canResetBoardView}
          canToggleShowEmptyLists={canToggleShowEmptyLists}
          collapsedVisibleListCount={collapsedVisibleListCount}
          copiedSavedViewId={copiedSavedViewId}
          copyViewLinkLabel={
            copyViewLinkState === "success"
              ? "View Link Copied"
              : copyViewLinkState === "error"
                ? "Copy Failed"
                : "Copy View Link"
          }
          importSavedViewsLabel={
            importSavedViewsState === "success"
              ? "Imported"
              : importSavedViewsState === "error"
                ? "Import Failed"
                : "Import Views"
          }
          exportSavedViewsLabel={
            exportSavedViewsState === "success"
              ? "Exported"
              : exportSavedViewsState === "error"
                ? "Export Failed"
                : "Export Views"
          }
          currentUserName={session?.user?.name || ""}
          defaultSavedViewId={defaultSavedViewId}
          filters={filters}
          hasModifiedSavedView={hasModifiedSavedView}
          hasActiveFilters={hasActiveFilters}
          isFiltering={isFiltering}
          modifiedSavedViewChanges={modifiedSavedViewChanges}
          modifiedSavedViewName={lastAppliedSavedView?.name || ""}
          modifiedSourceSavedViewId={hasModifiedSavedView ? lastAppliedSavedViewId : ""}
          modifiedSavedViewStats={modifiedSavedViewStats}
          onApplySavedView={handleApplySavedView}
          onCopySavedViewLink={handleCopySavedViewLink}
          onImportSavedViews={handleImportSavedViews}
          onExportSavedViews={handleExportSavedViews}
          onApplyQuickView={handleApplyQuickView}
          onApplyRecentSearch={handleApplyRecentSearch}
          onClearSearch={handleClearSearch}
          onFocusSearchInput={handleFocusSearchInput}
          onOpenRecentSearchMatch={handleOpenRecentSearchMatch}
          onClearEmptyRecentSearches={handleClearEmptyRecentSearches}
          onClearRecentSearches={handleClearRecentSearches}
          onRemoveRecentSearch={handleRemoveRecentSearch}
          onToggleShowEmptyRecentSearches={handleToggleShowEmptyRecentSearches}
          onApplyRecentSavedViewSearch={handleApplyRecentSavedViewSearch}
          onClearEmptyRecentSavedViewSearches={handleClearEmptyRecentSavedViewSearches}
          onClearRecentSavedViewSearches={handleClearRecentSavedViewSearches}
          onRemoveRecentSavedViewSearch={handleRemoveRecentSavedViewSearch}
          onToggleShowStaleRecentSavedViewSearches={handleToggleShowStaleRecentSavedViewSearches}
          onClearSavedViews={handleClearSavedViews}
          onChange={handleFilterChange}
          onMoveSavedView={handleMoveSavedView}
          onDuplicateSavedView={handleDuplicateSavedView}
          onRenameSavedView={handleRenameSavedView}
          onDeleteSavedView={handleDeleteSavedView}
          onCycleSavedView={handleCycleSavedView}
          onReapplyModifiedSavedView={() =>
            lastAppliedSavedView ? handleApplySavedView(lastAppliedSavedView.id) : undefined
          }
          onRevertModifiedSavedViewChange={handleRevertModifiedSavedViewChange}
          onUpdateModifiedSavedView={handleUpdateLastAppliedSavedView}
          onSaveModifiedAsNewView={handleSaveCurrentView}
          onRestoreClearedSavedViews={handleRestoreClearedSavedViews}
          onSetDefaultSavedView={handleSetDefaultSavedView}
          onCollapseVisibleLists={handleCollapseVisibleLists}
          onCopyViewLink={handleCopyViewLink}
          onExpandVisibleLists={handleExpandVisibleLists}
          onReset={handleResetFilters}
          onResetView={handleResetBoardView}
          onSaveCurrentView={handleSaveCurrentView}
          onSavedViewsQueryChange={handleSavedViewsQueryChange}
          onClearSavedViewsQuery={handleClearSavedViewsQuery}
          options={filterOptions}
          recentSearches={recentSearches}
          recentSearchPreviewStats={recentSearchPreviewStats}
          recentSavedViewSearches={recentSavedViewSearches}
          savedViews={savedViews}
          savedViewsQuery={savedViewsQuery}
          savedViewPreviewStats={savedViewPreviewStats}
          searchSuggestions={searchSuggestions}
          searchInputRef={searchInputRef}
          showEmptyRecentSearches={showEmptyRecentSearches}
          showStaleRecentSavedViewSearches={showStaleRecentSavedViewSearches}
          visibleCardCount={visibleCardCount}
          visibleListCount={visibleListIds.length}
        />
      ) : null}

      {filteredBoard ? (
        <BoardCanvas
          assigneeSuggestions={assigneeSuggestions}
          addingMember={addingMember}
          board={filteredBoard}
          deletingCardId={deletingCardId}
          deletingBoard={deletingBoard}
          deletingListId={deletingListId}
          defaultAssignee={session?.user?.name || ""}
          collapsedListIds={collapsedListIds}
          isArchivingBoard={archivingBoard}
          isDuplicatingBoard={duplicatingBoard}
          isStarringBoard={starringBoard}
          onAddMember={handleAddMember}
          onArchiveBoard={handleArchiveBoard}
          onDeleteBoard={handleDeleteBoard}
          onDuplicateBoard={handleDuplicateBoard}
          onDeleteArchivedCard={handleDeleteArchivedCard}
          onDeleteArchivedList={handleDeleteArchivedList}
          onRemoveMember={handleRemoveMember}
          onStartEditBoard={handleStartEditBoard}
          onToggleListCollapse={handleToggleListCollapse}
          onToggleBoardStar={handleToggleBoardStar}
          hasActiveFilters={hasActiveFilters}
          onCreateCard={handleCreateCard}
          onCreateList={handleCreateList}
          onDropCard={handleDropCard}
          onDropList={handleDropList}
          onRestoreCard={handleRestoreCard}
          onRestoreList={handleRestoreList}
          onMoveCard={handleMoveCard}
          onReorderCard={handleReorderCard}
          onReorderList={handleReorderList}
          onResetFilters={handleResetFilters}
          searchQuery={activeFilters.query}
          onStartEditCard={handleStartEditCard}
          onStartEditList={handleStartEditList}
          movingCardId={movingCardId}
          movingListId={movingListId}
          removingMemberId={removingMemberId}
          restoringCardId={restoringCardId}
          restoringListId={restoringListId}
        />
      ) : null}

      <EditBoardModal
        board={editingBoard}
        isSaving={savingBoard}
        onClose={handleCloseEditBoard}
        onSave={handleSaveBoard}
      />

      <EditCardModal
        assigneeSuggestions={assigneeSuggestions}
        card={editingCard}
        isAddingChecklist={addingChecklistCardId === editingCard?.id}
        isArchiving={archivingCardId === editingCard?.id}
        isCommenting={commentingCardId === editingCard?.id}
        deletingCommentId={deletingCommentId}
        deletingChecklistItemId={deletingChecklistItemId}
        isDeleting={deletingCardId === editingCard?.id}
        isDuplicating={duplicatingCardId === editingCard?.id}
        isSaving={savingCardId === editingCard?.id}
        savingCommentId={savingCommentId}
        savingChecklistItemId={savingChecklistItemId}
        togglingChecklistItemId={togglingChecklistItemId}
        onAddChecklistItem={handleAddChecklistItem}
        onAddComment={handleAddComment}
        onArchive={handleArchiveCard}
        onClose={handleCloseEditCard}
        onDeleteComment={handleDeleteComment}
        onDeleteChecklistItem={handleDeleteChecklistItem}
        onDelete={handleDeleteCard}
        onDuplicate={handleDuplicateCard}
        onSave={handleSaveCard}
        onUpdateComment={handleUpdateComment}
        onToggleChecklistItem={handleToggleChecklistItem}
        onUpdateChecklistItem={handleUpdateChecklistItem}
      />

      <EditListModal
        isArchiving={archivingListId === editingList?.id}
        isDeleting={deletingListId === editingList?.id}
        isDuplicating={duplicatingListId === editingList?.id}
        isSaving={savingListId === editingList?.id}
        list={editingList}
        onArchive={handleArchiveList}
        onClose={handleCloseEditList}
        onDelete={handleDeleteList}
        onDuplicate={handleDuplicateList}
        onSave={handleSaveList}
      />
    </AppShell>
  );
}

export default BoardPage;
