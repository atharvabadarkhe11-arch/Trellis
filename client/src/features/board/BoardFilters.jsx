import { Fragment, useEffect, useRef, useState } from "react";
import {
  getAssigneeOptionStyle,
  getAssigneeToneClassName,
  getDefaultOptionStyle,
  getDueOptionStyle,
  getDueToneClassName,
  getLabelOptionStyle,
  getLabelToneClassName,
  getPriorityOptionStyle,
  getPriorityToneClassName,
  getSortOptionStyle,
  getSortSelectStyle
} from "./dueAppearance";

function getListFilterSelectStyle(accent) {
  if (!accent) {
    return undefined;
  }

  return {
    borderColor: accent,
    color: accent,
    boxShadow: `inset 0 0 0 1px ${accent}`
  };
}

function getListOptionStyle(accent) {
  if (!accent) {
    return undefined;
  }

  return {
    backgroundColor: "#1b2b2e",
    color: accent
  };
}

function getListChipStyle(accent) {
  if (!accent) {
    return undefined;
  }

  return {
    color: accent,
    borderColor: accent,
    boxShadow: `inset 0 0 0 1px ${accent}`
  };
}

function getSortLabel(sortBy) {
  const labels = {
    "priority-desc": "Priority: High to low",
    "due-soon": "Due: Soonest first",
    "title-asc": "Title: A to Z",
    "title-desc": "Title: Z to A"
  };

  return labels[sortBy] || "Default order";
}

function getSavedViewSummary(savedView, options, previewStats) {
  const filters = savedView?.filters || {};
  const summaryParts = [];
  const listName = options.lists.find((list) => list.id === filters.listId)?.name;
  const visibleCardCount = previewStats?.visibleCardCount;
  const visibleListCount = previewStats?.visibleListCount;

  if (typeof visibleCardCount === "number" && typeof visibleListCount === "number") {
    summaryParts.push(
      `${visibleCardCount} card${visibleCardCount === 1 ? "" : "s"} in ${visibleListCount} list${
        visibleListCount === 1 ? "" : "s"
      }`
    );
  }

  if (filters.query) {
    summaryParts.push(`Search: ${filters.query}`);
  }

  if (listName) {
    summaryParts.push(`List: ${listName}`);
  }

  if (filters.assignee) {
    summaryParts.push(`Assignee: ${filters.assignee}`);
  }

  if (filters.label) {
    summaryParts.push(`Label: ${filters.label}`);
  }

  if (filters.priority) {
    summaryParts.push(`Priority: ${filters.priority}`);
  }

  if (filters.dueLabel) {
    summaryParts.push(`Due: ${filters.dueLabel}`);
  }

  if (filters.sortBy) {
    summaryParts.push(getSortLabel(filters.sortBy));
  }

  if (filters.showEmptyLists === "true") {
    summaryParts.push("Show empty lists");
  }

  if (savedView?.collapsedListIds?.length) {
    summaryParts.push(
      `${savedView.collapsedListIds.length} collapsed list${
        savedView.collapsedListIds.length === 1 ? "" : "s"
      }`
    );
  }

  return summaryParts.length ? summaryParts.join(" | ") : "Default board view";
}

function getSavedViewTimestampLabel(updatedAt) {
  if (!updatedAt) {
    return "Updated in this browser session";
  }

  const timestamp = new Date(updatedAt).getTime();

  if (Number.isNaN(timestamp)) {
    return "Updated in this browser session";
  }

  const elapsedMs = Math.max(0, Date.now() - timestamp);
  const minuteMs = 60 * 1000;
  const hourMs = 60 * minuteMs;
  const dayMs = 24 * hourMs;

  if (elapsedMs < minuteMs) {
    return "Updated just now";
  }

  if (elapsedMs < hourMs) {
    const minutes = Math.max(1, Math.floor(elapsedMs / minuteMs));
    return `Updated ${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  if (elapsedMs < dayMs) {
    const hours = Math.max(1, Math.floor(elapsedMs / hourMs));
    return `Updated ${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  if (elapsedMs < 7 * dayMs) {
    const days = Math.max(1, Math.floor(elapsedMs / dayMs));
    return `Updated ${days} day${days === 1 ? "" : "s"} ago`;
  }

  return `Updated ${new Date(timestamp).toLocaleDateString()}`;
}

function getModifiedSavedViewDeltaLabel(stats) {
  if (!stats) {
    return "";
  }

  const cardDifference = Number(stats.cardDifference || 0);
  const listDifference = Number(stats.listDifference || 0);

  if (cardDifference === 0 && listDifference === 0) {
    return "Current view is showing the same number of cards and lists as the saved view.";
  }

  const summaryParts = [];

  if (cardDifference !== 0) {
    summaryParts.push(
      `${Math.abs(cardDifference)} ${cardDifference > 0 ? "more" : "fewer"} card${
        Math.abs(cardDifference) === 1 ? "" : "s"
      }`
    );
  }

  if (listDifference !== 0) {
    summaryParts.push(
      `${Math.abs(listDifference)} ${listDifference > 0 ? "more" : "fewer"} list${
        Math.abs(listDifference) === 1 ? "" : "s"
      }`
    );
  }

  return `Current view is showing ${summaryParts.join(" and ")} than the saved view.`;
}

function getSavedViewStateLabel(savedView, activeSavedViewId, defaultSavedViewId, modifiedSourceSavedViewId) {
  const isActive = savedView.id === activeSavedViewId;
  const isDefault = savedView.id === defaultSavedViewId;
  const isSource = savedView.id === modifiedSourceSavedViewId;

  if (isActive && isDefault) {
    return "Active Default";
  }

  if (isActive) {
    return "Active";
  }

  if (isSource && isDefault) {
    return "Source Default";
  }

  if (isSource) {
    return "Source";
  }

  if (isDefault) {
    return "Default";
  }

  return "Apply";
}

function renderSavedViewMatch(text, query) {
  const content = String(text || "");
  const tokens = String(query || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!content || !tokens.length) {
    return content;
  }

  const escapedTokens = tokens.map((token) => token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const highlightPattern = new RegExp(`(${escapedTokens.join("|")})`, "ig");

  return content.split(highlightPattern).map((part, index) => {
    const isMatch = tokens.some((token) => part.toLowerCase() === token.toLowerCase());

    if (!isMatch) {
      return <Fragment key={`${content}-${index}`}>{part}</Fragment>;
    }

    return (
      <mark key={`${content}-${index}`} className="board-text-highlight">
        {part}
      </mark>
    );
  });
}

function getSavedViewSearchRank(
  savedViewName,
  savedViewSummary,
  savedViewStateLabel,
  savedViewShortcutLabel,
  savedViewTimestampLabel,
  query
) {
  const normalizedQuery = String(query || "").trim().toLowerCase();

  if (!normalizedQuery) {
    return 0;
  }

  const normalizedName = String(savedViewName || "").toLowerCase();
  const normalizedSummary = String(savedViewSummary || "").toLowerCase();
  const normalizedStateLabel = String(savedViewStateLabel || "").toLowerCase();
  const normalizedShortcutLabel = String(savedViewShortcutLabel || "").toLowerCase();
  const normalizedTimestampLabel = String(savedViewTimestampLabel || "").toLowerCase();

  if (normalizedName === normalizedQuery) {
    return 0;
  }

  if (normalizedName.startsWith(normalizedQuery)) {
    return 1;
  }

  if (normalizedName.includes(normalizedQuery)) {
    return 2;
  }

  if (normalizedShortcutLabel.includes(normalizedQuery)) {
    return 3;
  }

  if (normalizedSummary.includes(normalizedQuery)) {
    return 4;
  }

  if (normalizedStateLabel.includes(normalizedQuery)) {
    return 5;
  }

  if (normalizedTimestampLabel.includes(normalizedQuery)) {
    return 6;
  }

  return Number.MAX_SAFE_INTEGER;
}

function getSavedViewSearchMatchLabel(
  savedViewName,
  savedViewSummary,
  savedViewStateLabel,
  savedViewShortcutLabel,
  savedViewTimestampLabel,
  query
) {
  const normalizedQuery = String(query || "").trim().toLowerCase();

  if (!normalizedQuery) {
    return "";
  }

  const normalizedName = String(savedViewName || "").toLowerCase();
  const normalizedSummary = String(savedViewSummary || "").toLowerCase();
  const normalizedStateLabel = String(savedViewStateLabel || "").toLowerCase();
  const normalizedShortcutLabel = String(savedViewShortcutLabel || "").toLowerCase();
  const normalizedTimestampLabel = String(savedViewTimestampLabel || "").toLowerCase();

  if (normalizedName === normalizedQuery) {
    return "Exact name match";
  }

  if (normalizedName.startsWith(normalizedQuery)) {
    return "Name starts with search";
  }

  if (normalizedName.includes(normalizedQuery)) {
    return "Name match";
  }

  if (normalizedShortcutLabel.includes(normalizedQuery)) {
    return "Shortcut match";
  }

  if (normalizedSummary.includes(normalizedQuery)) {
    return "Summary match";
  }

  if (normalizedStateLabel.includes(normalizedQuery)) {
    return "State match";
  }

  if (normalizedTimestampLabel.includes(normalizedQuery)) {
    return "Time match";
  }

  return "";
}

function getSavedViewSearchResults(
  savedViews,
  query,
  options,
  savedViewPreviewStats,
  activeSavedViewId,
  defaultSavedViewId,
  modifiedSourceSavedViewId
) {
  const normalizedSavedViewsQuery = String(query || "").trim().toLowerCase();

  return savedViews
    .map((savedView, index) => {
      const summary = getSavedViewSummary(savedView, options, savedViewPreviewStats[savedView.id]);
      const shortcutLabel = `Alt+${index + 1}`;
      const timestampLabel = getSavedViewTimestampLabel(savedView.updatedAt);
      const stateLabel = getSavedViewStateLabel(
        savedView,
        activeSavedViewId,
        defaultSavedViewId,
        modifiedSourceSavedViewId
      );
      const searchRank = getSavedViewSearchRank(
        savedView.name,
        summary,
        stateLabel,
        shortcutLabel,
        timestampLabel,
        normalizedSavedViewsQuery
      );
      const searchMatchLabel = getSavedViewSearchMatchLabel(
        savedView.name,
        summary,
        stateLabel,
        shortcutLabel,
        timestampLabel,
        normalizedSavedViewsQuery
      );

      return {
        savedView,
        summary,
        shortcutLabel,
        stateLabel,
        timestampLabel,
        index,
        searchRank,
        searchMatchLabel
      };
    })
    .filter((result) =>
      normalizedSavedViewsQuery ? result.searchRank !== Number.MAX_SAFE_INTEGER : true
    )
    .sort((left, right) =>
      left.searchRank === right.searchRank ? left.index - right.index : left.searchRank - right.searchRank
    );
}

function matchesQuickView(filters, preset, currentUserName) {
  if (preset === "mine") {
    return (
      Boolean(currentUserName) &&
      filters.assignee === currentUserName &&
      !filters.query &&
      !filters.listId &&
      !filters.label &&
      !filters.priority &&
      !filters.dueLabel &&
      !filters.sortBy
    );
  }

  if (preset === "high-priority") {
    return (
      filters.priority === "high" &&
      !filters.query &&
      !filters.listId &&
      !filters.assignee &&
      !filters.label &&
      !filters.dueLabel &&
      !filters.sortBy
    );
  }

  return (
    filters.dueLabel === "Due today" &&
    !filters.query &&
    !filters.listId &&
    !filters.assignee &&
    !filters.label &&
    !filters.priority &&
    !filters.sortBy
  );
}

function BoardFilters({
  activeSavedViewId,
  canCollapseVisibleLists,
  canCycleSavedViews,
  canExpandVisibleLists,
  canSaveCurrentView,
  canRestoreClearedSavedViews,
  canResetBoardView,
  canToggleShowEmptyLists,
  collapsedVisibleListCount,
  copiedSavedViewId,
  copyViewLinkLabel,
  currentUserName,
  defaultSavedViewId,
  importSavedViewsLabel,
  exportSavedViewsLabel,
  filters,
  hasModifiedSavedView,
  hasActiveFilters,
  isFiltering,
  modifiedSavedViewChanges,
  modifiedSavedViewName,
  modifiedSourceSavedViewId,
  modifiedSavedViewStats,
  onApplySavedView,
  onCopySavedViewLink,
  onImportSavedViews,
  onExportSavedViews,
  onApplyQuickView,
  onApplyRecentSearch,
  onApplyRecentSavedViewSearch,
  onClearSearch,
  onFocusSearchInput,
  onOpenRecentSearchMatch,
  onChange,
  onClearEmptyRecentSearches,
  onClearEmptyRecentSavedViewSearches,
  onClearRecentSearches,
  onClearRecentSavedViewSearches,
  onRemoveRecentSearch,
  onRemoveRecentSavedViewSearch,
  onToggleShowEmptyRecentSearches,
  onToggleShowStaleRecentSavedViewSearches,
  onClearSavedViews,
  onRestoreClearedSavedViews,
  onSetDefaultSavedView,
  onMoveSavedView,
  onDuplicateSavedView,
  onRenameSavedView,
  onDeleteSavedView,
  onCycleSavedView,
  onReapplyModifiedSavedView,
  onRevertModifiedSavedViewChange,
  onUpdateModifiedSavedView,
  onSaveModifiedAsNewView,
  onCollapseVisibleLists,
  onCopyViewLink,
  onClearSavedViewsQuery,
  onExpandVisibleLists,
  onReset,
  onResetView,
  onSaveCurrentView,
  onSavedViewsQueryChange,
  options,
  recentSearches,
  recentSearchPreviewStats,
  recentSavedViewSearches,
  savedViews,
  savedViewsQuery,
  savedViewPreviewStats,
  searchSuggestions,
  searchInputRef,
  showEmptyRecentSearches,
  showStaleRecentSavedViewSearches,
  visibleCardCount,
  visibleListCount
}) {
  const importSavedViewsInputRef = useRef(null);
  const [selectedSavedViewSearchIndex, setSelectedSavedViewSearchIndex] = useState(0);
  const selectedList = options.lists.find((list) => list.id === filters.listId);
  const isMyCardsQuickView = matchesQuickView(filters, "mine", currentUserName);
  const isHighPriorityQuickView = matchesQuickView(filters, "high-priority", currentUserName);
  const isDueTodayQuickView = matchesQuickView(filters, "due-today", currentUserName);
  const savedViewSearchResults = getSavedViewSearchResults(
    savedViews,
    savedViewsQuery,
    options,
    savedViewPreviewStats,
    activeSavedViewId,
    defaultSavedViewId,
    modifiedSourceSavedViewId
  );
  const hasSavedViewsQuery = savedViewsQuery.trim().length > 0;
  const topSavedViewSearchResult = savedViewSearchResults[0] || null;
  const selectedSavedViewSearchResult =
    hasSavedViewsQuery && savedViewSearchResults.length
      ? savedViewSearchResults[
          Math.min(selectedSavedViewSearchIndex, savedViewSearchResults.length - 1)
        ]
      : null;
  const savedViewNameSuggestions = Array.from(
    new Set(savedViews.map((savedView) => savedView.name.trim()).filter(Boolean))
  ).slice(0, 12);
  const isShowingEmptyLists = filters.showEmptyLists === "true";
  const activeRecentSearchQuery = filters.query.trim().toLowerCase();
  const recentSearchItems = recentSearches
    .map((search, index) => ({
      search,
      isActiveRecentSearch: search.toLowerCase() === activeRecentSearchQuery,
      visibleCardCount: recentSearchPreviewStats[search.toLowerCase()]?.visibleCardCount ?? 0,
      visibleListCount: recentSearchPreviewStats[search.toLowerCase()]?.visibleListCount ?? 0,
      topCardId: recentSearchPreviewStats[search.toLowerCase()]?.topCardId ?? "",
      matchingListNames: recentSearchPreviewStats[search.toLowerCase()]?.matchingListNames ?? [],
      singleListName: recentSearchPreviewStats[search.toLowerCase()]?.singleListName ?? "",
      topCardTitle: recentSearchPreviewStats[search.toLowerCase()]?.topCardTitle ?? "",
      topCardAssignee: recentSearchPreviewStats[search.toLowerCase()]?.topCardAssignee ?? "",
      topCardLabel: recentSearchPreviewStats[search.toLowerCase()]?.topCardLabel ?? "",
      topCardPriority: recentSearchPreviewStats[search.toLowerCase()]?.topCardPriority ?? "",
      topCardDueLabel: recentSearchPreviewStats[search.toLowerCase()]?.topCardDueLabel ?? "",
      topCardChecklistCompletedCount:
        recentSearchPreviewStats[search.toLowerCase()]?.topCardChecklistCompletedCount ?? 0,
      topCardChecklistTotalCount:
        recentSearchPreviewStats[search.toLowerCase()]?.topCardChecklistTotalCount ?? 0,
      topCardCommentCount: recentSearchPreviewStats[search.toLowerCase()]?.topCardCommentCount ?? 0,
      originalIndex: index
    }))
    .sort((left, right) => {
      if (left.isActiveRecentSearch !== right.isActiveRecentSearch) {
        return left.isActiveRecentSearch ? -1 : 1;
      }

      const leftIsEmpty = left.visibleCardCount === 0;
      const rightIsEmpty = right.visibleCardCount === 0;

      if (leftIsEmpty !== rightIsEmpty) {
        return leftIsEmpty ? 1 : -1;
      }

      if (!leftIsEmpty && !rightIsEmpty && left.visibleCardCount !== right.visibleCardCount) {
        return right.visibleCardCount - left.visibleCardCount;
      }

      if (!leftIsEmpty && !rightIsEmpty && left.visibleListCount !== right.visibleListCount) {
        return left.visibleListCount - right.visibleListCount;
      }

      return left.originalIndex - right.originalIndex;
    })
    .map(({ originalIndex, ...item }) => item);
  const appliedRecentSearch = recentSearchItems.find((item) => item.isActiveRecentSearch) || null;
  const compactAppliedRecentSearch =
    appliedRecentSearch && appliedRecentSearch.search.length > 24
      ? `${appliedRecentSearch.search.slice(0, 21)}...`
      : appliedRecentSearch?.search || "";
  const compactAppliedRecentSearchListName =
    appliedRecentSearch?.singleListName && appliedRecentSearch.singleListName.length > 20
      ? `${appliedRecentSearch.singleListName.slice(0, 17)}...`
      : appliedRecentSearch?.singleListName || "";
  const compactAppliedRecentSearchMatchingListNames = (appliedRecentSearch?.matchingListNames || []).map(
    (name) => (name.length > 14 ? `${name.slice(0, 11)}...` : name)
  );
  const compactAppliedRecentSearchFirstListName =
    compactAppliedRecentSearchMatchingListNames[0] || "";
  const compactAppliedRecentSearchCardTitle =
    appliedRecentSearch?.topCardTitle && appliedRecentSearch.topCardTitle.length > 30
      ? `${appliedRecentSearch.topCardTitle.slice(0, 27)}...`
      : appliedRecentSearch?.topCardTitle || "";
  const compactAppliedRecentSearchAssignee =
    appliedRecentSearch?.topCardAssignee && appliedRecentSearch.topCardAssignee.length > 18
      ? `${appliedRecentSearch.topCardAssignee.slice(0, 15)}...`
      : appliedRecentSearch?.topCardAssignee || "";
  const compactAppliedRecentSearchLabel =
    appliedRecentSearch?.topCardLabel && appliedRecentSearch.topCardLabel.length > 16
      ? `${appliedRecentSearch.topCardLabel.slice(0, 13)}...`
      : appliedRecentSearch?.topCardLabel || "";
  const compactAppliedRecentSearchPriority =
    appliedRecentSearch?.topCardPriority && appliedRecentSearch.topCardPriority.length > 12
      ? `${appliedRecentSearch.topCardPriority.slice(0, 9)}...`
      : appliedRecentSearch?.topCardPriority || "";
  const compactAppliedRecentSearchDueLabel =
    appliedRecentSearch?.topCardDueLabel && appliedRecentSearch.topCardDueLabel.length > 16
      ? `${appliedRecentSearch.topCardDueLabel.slice(0, 13)}...`
      : appliedRecentSearch?.topCardDueLabel || "";
  const appliedRecentSearchChecklistLabel =
    appliedRecentSearch?.topCardChecklistTotalCount
      ? `${appliedRecentSearch.topCardChecklistCompletedCount}/${appliedRecentSearch.topCardChecklistTotalCount} checklist`
      : "";
  const appliedRecentSearchCommentLabel =
    appliedRecentSearch?.topCardCommentCount
      ? `${appliedRecentSearch.topCardCommentCount} comment${
          appliedRecentSearch.topCardCommentCount === 1 ? "" : "s"
        }`
      : "";
  const appliedRecentSearchSingleCardCoverage = appliedRecentSearch
    ? [
        appliedRecentSearch.singleListName ? `in ${appliedRecentSearch.singleListName}` : "",
        appliedRecentSearch.topCardAssignee
          ? `assigned to ${appliedRecentSearch.topCardAssignee}`
          : "",
        appliedRecentSearch.topCardLabel ? `labeled ${appliedRecentSearch.topCardLabel}` : "",
        appliedRecentSearch.topCardPriority ? `${appliedRecentSearch.topCardPriority} priority` : "",
        appliedRecentSearch.topCardDueLabel ? `due ${appliedRecentSearch.topCardDueLabel}` : "",
        appliedRecentSearchChecklistLabel ? `checklist ${appliedRecentSearchChecklistLabel}` : "",
        appliedRecentSearchCommentLabel
          ? `${appliedRecentSearchCommentLabel}`
          : ""
      ]
        .filter(Boolean)
        .join(", ")
    : "";
  const appliedRecentSearchCountLabel = appliedRecentSearch
    ? appliedRecentSearch.visibleCardCount === 0
      ? "No cards now"
      : appliedRecentSearch.visibleCardCount === 1 && compactAppliedRecentSearchCardTitle
        ? `Only: ${compactAppliedRecentSearchCardTitle}${
            compactAppliedRecentSearchListName ? ` in ${compactAppliedRecentSearchListName}` : ""
          }${compactAppliedRecentSearchAssignee ? ` for ${compactAppliedRecentSearchAssignee}` : ""}${
            compactAppliedRecentSearchLabel ? ` [${compactAppliedRecentSearchLabel}]` : ""
          }${compactAppliedRecentSearchPriority ? ` <${compactAppliedRecentSearchPriority}>` : ""}${
            compactAppliedRecentSearchDueLabel ? ` {${compactAppliedRecentSearchDueLabel}}` : ""
          }${appliedRecentSearchChecklistLabel ? ` ${appliedRecentSearchChecklistLabel}` : ""}${
            appliedRecentSearchCommentLabel ? ` ${appliedRecentSearchCommentLabel}` : ""
          }`
      : appliedRecentSearch.visibleListCount === 1 && compactAppliedRecentSearchListName
        ? `${appliedRecentSearch.visibleCardCount} card${
            appliedRecentSearch.visibleCardCount === 1 ? "" : "s"
          } in ${compactAppliedRecentSearchListName}`
        : appliedRecentSearch.visibleListCount === 2 &&
            compactAppliedRecentSearchMatchingListNames.length === 2
          ? `${appliedRecentSearch.visibleCardCount} card${
              appliedRecentSearch.visibleCardCount === 1 ? "" : "s"
            } in ${compactAppliedRecentSearchMatchingListNames[0]} + ${
              compactAppliedRecentSearchMatchingListNames[1]
          }`
        : appliedRecentSearch.visibleListCount > 2 && compactAppliedRecentSearchFirstListName
          ? `${appliedRecentSearch.visibleCardCount} card${
              appliedRecentSearch.visibleCardCount === 1 ? "" : "s"
            } from ${compactAppliedRecentSearchFirstListName} + ${
              appliedRecentSearch.visibleListCount - 1
            } more ${appliedRecentSearch.visibleListCount - 1 === 1 ? "list" : "lists"}`
        : `${appliedRecentSearch.visibleCardCount} card${
            appliedRecentSearch.visibleCardCount === 1 ? "" : "s"
          } in ${appliedRecentSearch.visibleListCount} list${
            appliedRecentSearch.visibleListCount === 1 ? "" : "s"
          }`
    : "";
  const appliedRecentSearchFullCountLabel = appliedRecentSearch
    ? appliedRecentSearch.visibleCardCount === 0
      ? "No cards now"
      : appliedRecentSearch.visibleCardCount === 1 && appliedRecentSearch.topCardTitle
        ? `Only: ${appliedRecentSearch.topCardTitle}${
            appliedRecentSearch.singleListName ? ` in ${appliedRecentSearch.singleListName}` : ""
          }${appliedRecentSearch.topCardAssignee ? ` for ${appliedRecentSearch.topCardAssignee}` : ""}${
            appliedRecentSearch.topCardLabel ? ` [${appliedRecentSearch.topCardLabel}]` : ""
          }${appliedRecentSearch.topCardPriority ? ` <${appliedRecentSearch.topCardPriority}>` : ""}${
            appliedRecentSearch.topCardDueLabel ? ` {${appliedRecentSearch.topCardDueLabel}}` : ""
          }${appliedRecentSearchChecklistLabel ? ` ${appliedRecentSearchChecklistLabel}` : ""}${
            appliedRecentSearchCommentLabel ? ` ${appliedRecentSearchCommentLabel}` : ""
          }`
      : appliedRecentSearch.visibleListCount === 1 && appliedRecentSearch.singleListName
        ? `${appliedRecentSearch.visibleCardCount} card${
            appliedRecentSearch.visibleCardCount === 1 ? "" : "s"
          } in ${appliedRecentSearch.singleListName}`
        : appliedRecentSearch.visibleListCount === 2 &&
            appliedRecentSearch.matchingListNames?.length === 2
          ? `${appliedRecentSearch.visibleCardCount} card${
              appliedRecentSearch.visibleCardCount === 1 ? "" : "s"
            } in ${appliedRecentSearch.matchingListNames[0]} + ${
              appliedRecentSearch.matchingListNames[1]
          }`
        : appliedRecentSearch.visibleListCount > 2 &&
            appliedRecentSearch.matchingListNames?.[0]
          ? `${appliedRecentSearch.visibleCardCount} card${
              appliedRecentSearch.visibleCardCount === 1 ? "" : "s"
            } from ${appliedRecentSearch.matchingListNames[0]} + ${
              appliedRecentSearch.visibleListCount - 1
            } more ${appliedRecentSearch.visibleListCount - 1 === 1 ? "list" : "lists"}`
      : `${appliedRecentSearch.visibleCardCount} card${
          appliedRecentSearch.visibleCardCount === 1 ? "" : "s"
        } in ${appliedRecentSearch.visibleListCount} list${
          appliedRecentSearch.visibleListCount === 1 ? "" : "s"
        }`
    : "";
  const appliedRecentSearchCoverageTitle = appliedRecentSearch
    ? appliedRecentSearch.visibleCardCount === 0
      ? "No current card matches right now."
      : appliedRecentSearch.visibleCardCount === 1 && appliedRecentSearch.topCardTitle
        ? appliedRecentSearchSingleCardCoverage
          ? `That card is the only current board match, ${appliedRecentSearchSingleCardCoverage}.`
          : "That card is the only current board match."
      : appliedRecentSearch.matchingListNames?.length === 1 && appliedRecentSearch.singleListName
        ? `Current matches are all in ${appliedRecentSearch.singleListName}.`
        : appliedRecentSearch.matchingListNames?.length === 2
          ? `Current matches are in ${appliedRecentSearch.matchingListNames[0]} and ${appliedRecentSearch.matchingListNames[1]}.`
          : appliedRecentSearch.matchingListNames?.length > 2
            ? `Current matches are in ${appliedRecentSearch.matchingListNames
                .slice(0, 3)
                .join(", ")}${
                appliedRecentSearch.matchingListNames.length > 3
                  ? `, and ${appliedRecentSearch.matchingListNames.length - 3} more lists`
                  : ""
              }.`
            : ""
    : "";
  const emptyRecentSearches = recentSearchItems
    .filter((item) => item.visibleCardCount === 0)
    .map((item) => item.search);
  const activeRecentSearchCount = recentSearchItems.length - emptyRecentSearches.length;
  const visibleRecentSearchItems = showEmptyRecentSearches
    ? recentSearchItems
    : recentSearchItems.filter(
        (item) => item.visibleCardCount > 0 || item.isActiveRecentSearch
      );
  const visibleRecentSavedViewSearches = recentSavedViewSearches.filter(
    (search) => search.toLowerCase() !== savedViewsQuery.trim().toLowerCase()
  );
  const recentSavedViewSearchItems = visibleRecentSavedViewSearches
    .map((search, index) => {
      const searchResults = getSavedViewSearchResults(
        savedViews,
        search,
        options,
        savedViewPreviewStats,
        activeSavedViewId,
        defaultSavedViewId,
        modifiedSourceSavedViewId
      );

      return {
        search,
        matchCount: searchResults.length,
        topMatchName: searchResults[0]?.savedView?.name || "",
        originalIndex: index
      };
    })
    .sort((left, right) => {
      const leftIsStale = left.matchCount === 0;
      const rightIsStale = right.matchCount === 0;

      if (leftIsStale !== rightIsStale) {
        return leftIsStale ? 1 : -1;
      }

      return left.originalIndex - right.originalIndex;
    })
    .map(({ originalIndex, ...item }) => item);
  const emptyRecentSavedViewSearches = recentSavedViewSearchItems
    .filter((item) => item.matchCount === 0)
    .map((item) => item.search);
  const staleRecentSavedViewSearchCount = emptyRecentSavedViewSearches.length;
  const activeRecentSavedViewSearchCount =
    recentSavedViewSearchItems.length - staleRecentSavedViewSearchCount;
  const visibleRecentSavedViewSearchItems = showStaleRecentSavedViewSearches
    ? recentSavedViewSearchItems
    : recentSavedViewSearchItems.filter((item) => item.matchCount > 0);
  const activeFilterChips = [
    filters.query
      ? {
          key: "query",
          label: "Search",
          value: filters.query,
          className: "board-filter-chip--neutral"
        }
      : null,
    selectedList
      ? {
          key: "listId",
          label: "List",
          value: selectedList.name,
          style: getListChipStyle(selectedList.accent)
        }
      : null,
    filters.assignee
      ? {
          key: "assignee",
          label: "Assignee",
          value: filters.assignee,
          className: getAssigneeToneClassName(filters.assignee)
        }
      : null,
    filters.priority
      ? {
          key: "priority",
          label: "Priority",
          value: filters.priority,
          className: getPriorityToneClassName(filters.priority)
        }
      : null,
    filters.label
      ? {
          key: "label",
          label: "Label",
          value: filters.label,
          className: getLabelToneClassName(filters.label)
        }
      : null,
    filters.dueLabel
      ? {
          key: "dueLabel",
          label: "Due",
          value: filters.dueLabel,
          className: getDueToneClassName(filters.dueLabel)
        }
      : null,
    filters.sortBy
      ? {
          key: "sortBy",
          label: "Sort",
          value: getSortLabel(filters.sortBy),
          className: "board-filter-chip--neutral"
        }
      : null,
    isShowingEmptyLists
      ? {
          key: "showEmptyLists",
          label: "View",
          value: "Show Empty Lists",
          className: "board-filter-chip--neutral"
        }
      : null
  ].filter(Boolean);

  useEffect(() => {
    if (!hasSavedViewsQuery || !savedViewSearchResults.length) {
      setSelectedSavedViewSearchIndex(0);
      return;
    }

    setSelectedSavedViewSearchIndex((current) =>
      current >= savedViewSearchResults.length ? 0 : current
    );
  }, [hasSavedViewsQuery, savedViewSearchResults.length]);

  function handleImportSavedViewsChange(event) {
    const file = event.target.files?.[0];

    if (file) {
      void onImportSavedViews(file);
    }

    event.target.value = "";
  }

  function handleSavedViewsSearchKeyDown(event) {
    if (event.key === "Escape" && hasSavedViewsQuery) {
      event.preventDefault();
      onClearSavedViewsQuery();
      return;
    }

    if (event.key === "ArrowDown" && hasSavedViewsQuery && savedViewSearchResults.length) {
      event.preventDefault();
      setSelectedSavedViewSearchIndex((current) => (current + 1) % savedViewSearchResults.length);
      return;
    }

    if (event.key === "ArrowUp" && hasSavedViewsQuery && savedViewSearchResults.length) {
      event.preventDefault();
      setSelectedSavedViewSearchIndex(
        (current) => (current - 1 + savedViewSearchResults.length) % savedViewSearchResults.length
      );
      return;
    }

    if (event.key === "Home" && hasSavedViewsQuery && savedViewSearchResults.length) {
      event.preventDefault();
      setSelectedSavedViewSearchIndex(0);
      return;
    }

    if (event.key === "End" && hasSavedViewsQuery && savedViewSearchResults.length) {
      event.preventDefault();
      setSelectedSavedViewSearchIndex(savedViewSearchResults.length - 1);
      return;
    }

    if (event.key !== "Enter" || !hasSavedViewsQuery || !selectedSavedViewSearchResult) {
      return;
    }

    event.preventDefault();
    onApplySavedView(selectedSavedViewSearchResult.savedView.id);
  }

  return (
    <section className="board-filters">
      <div className="board-filters__header">
        <div>
          <p className="eyebrow">Board Filters</p>
          <h2>Find the cards you want faster.</h2>
        </div>

        <div className="board-filters__status">
          <span className={`status-badge status-badge--${hasActiveFilters ? "success" : "idle"}`}>
            {visibleCardCount} visible
          </span>
          {isFiltering ? <span className="board-filters__pending">Updating...</span> : null}
        </div>
      </div>

      <div className="board-filters__grid">
        <label className="composer-field">
          <span>Search</span>
          <input
            ref={searchInputRef}
            type="text"
            list="board-search-suggestions"
            name="query"
            value={filters.query}
            onChange={(event) => onChange("query", event.target.value)}
            placeholder="Search title, description, label, assignee, or list"
          />
          <div className="board-filters__search-meta">
            <small className="board-filters__search-hint">
              Press `Esc` to clear search.
            </small>
            {filters.query ? (
              <button
                type="button"
                className="board-filters__search-clear"
                onClick={onClearSearch}
              >
                Clear Search
              </button>
            ) : null}
          </div>
        </label>

        <label className="composer-field">
          <span>List</span>
          <select
            className="composer-select--list"
            name="listId"
            value={filters.listId}
            style={getListFilterSelectStyle(selectedList?.accent)}
            onChange={(event) => onChange("listId", event.target.value)}
          >
            <option value="" style={getDefaultOptionStyle()}>
              All lists
            </option>
            {options.lists.map((list) => (
              <option key={list.id} value={list.id} style={getListOptionStyle(list.accent)}>
                {list.name}
              </option>
            ))}
          </select>
        </label>

        <label className="composer-field">
          <span>Assignee</span>
          <select
            className={`composer-select--assignee ${getAssigneeToneClassName(filters.assignee)}`}
            name="assignee"
            value={filters.assignee}
            onChange={(event) => onChange("assignee", event.target.value)}
          >
            <option value="" style={getDefaultOptionStyle()}>
              All assignees
            </option>
            {options.assignees.map((assignee) => (
              <option key={assignee} value={assignee} style={getAssigneeOptionStyle(assignee)}>
                {assignee}
              </option>
            ))}
          </select>
        </label>

        <label className="composer-field">
          <span>Priority</span>
          <select
            className={`composer-select--priority ${getPriorityToneClassName(filters.priority)}`}
            name="priority"
            value={filters.priority}
            onChange={(event) => onChange("priority", event.target.value)}
          >
            <option value="" style={getDefaultOptionStyle()}>
              All priorities
            </option>
            <option value="low" style={getPriorityOptionStyle("low")}>
              Low
            </option>
            <option value="medium" style={getPriorityOptionStyle("medium")}>
              Medium
            </option>
            <option value="high" style={getPriorityOptionStyle("high")}>
              High
            </option>
          </select>
        </label>

        <label className="composer-field">
          <span>Label</span>
          <select
            className={`composer-select--label ${getLabelToneClassName(filters.label)}`}
            name="label"
            value={filters.label}
            onChange={(event) => onChange("label", event.target.value)}
          >
            <option value="" style={getDefaultOptionStyle()}>
              All labels
            </option>
            {options.labels.map((label) => (
              <option key={label} value={label} style={getLabelOptionStyle(label)}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="composer-field">
          <span>Due</span>
          <select
            className={`composer-select--due ${getDueToneClassName(filters.dueLabel)}`}
            name="dueLabel"
            value={filters.dueLabel}
            onChange={(event) => onChange("dueLabel", event.target.value)}
          >
            <option value="" style={getDefaultOptionStyle()}>
              All due states
            </option>
            {options.dueLabels.map((dueLabel) => (
              <option key={dueLabel} value={dueLabel} style={getDueOptionStyle(dueLabel)}>
                {dueLabel}
              </option>
            ))}
          </select>
        </label>

        <label className="composer-field">
          <span>Sort</span>
          <select
            className="composer-select--sort"
            name="sortBy"
            value={filters.sortBy}
            style={getSortSelectStyle(filters.sortBy)}
            onChange={(event) => onChange("sortBy", event.target.value)}
          >
            <option value="" style={getDefaultOptionStyle()}>
              Default order
            </option>
            <option value="priority-desc" style={getSortOptionStyle("priority-desc")}>
              Priority: High to low
            </option>
            <option value="due-soon" style={getSortOptionStyle("due-soon")}>
              Due: Soonest first
            </option>
            <option value="title-asc" style={getSortOptionStyle("title-asc")}>
              Title: A to Z
            </option>
            <option value="title-desc" style={getSortOptionStyle("title-desc")}>
              Title: Z to A
            </option>
          </select>
        </label>
      </div>

      {searchSuggestions.length ? (
        <datalist id="board-search-suggestions">
          {searchSuggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
      ) : null}

      {recentSearchItems.length ? (
        <div className="board-filters__recent">
          <div className="board-filters__recent-header">
            <div className="board-filters__recent-heading">
              <span className="board-filters__active-label">Recent searches</span>
              <p className="board-filters__recent-meta">
                {activeRecentSearchCount} active
                {appliedRecentSearch ? (
                  <>
                    {" | "}
                    <button
                      type="button"
                      className="board-filters__recent-meta-applied"
                      onClick={onFocusSearchInput}
                      title={`Currently applied recent search: ${appliedRecentSearch.search}. ${appliedRecentSearchFullCountLabel}.${appliedRecentSearchCoverageTitle ? ` ${appliedRecentSearchCoverageTitle}` : ""} Click to focus the main board search.`}
                      aria-label={`Focus the main board search for ${appliedRecentSearch.search}`}
                    >
                      Applied: {compactAppliedRecentSearch} ({appliedRecentSearchCountLabel})
                    </button>
                  </>
                ) : null}
                {emptyRecentSearches.length
                  ? ` | ${emptyRecentSearches.length} empty${
                      showEmptyRecentSearches ? "" : " hidden"
                    }`
                  : ""}
              </p>
            </div>
            <div className="board-filters__recent-actions">
              {appliedRecentSearch?.visibleCardCount === 1 && appliedRecentSearch.topCardId ? (
                <button
                  type="button"
                  className="board-filters__recent-open"
                  onClick={() => onOpenRecentSearchMatch(appliedRecentSearch.topCardId)}
                  title={`Open the only matching card: ${appliedRecentSearch.topCardTitle || appliedRecentSearch.search}`}
                >
                  Open Match
                </button>
              ) : null}
              {appliedRecentSearch ? (
                <button
                  type="button"
                  className="board-filters__recent-clear"
                  onClick={onClearSearch}
                  title={`Clear applied recent search: ${appliedRecentSearch.search}`}
                >
                  Clear Applied
                </button>
              ) : null}
              {emptyRecentSearches.length ? (
                <button
                  type="button"
                  className="board-filters__recent-clear"
                  onClick={onToggleShowEmptyRecentSearches}
                >
                  {showEmptyRecentSearches ? "Hide" : "Show"} {emptyRecentSearches.length} Empty
                </button>
              ) : null}
              {emptyRecentSearches.length ? (
                <button
                  type="button"
                  className="board-filters__recent-clear"
                  onClick={() => onClearEmptyRecentSearches(emptyRecentSearches)}
                >
                  Clear {emptyRecentSearches.length} Empty
                </button>
              ) : null}
              <button
                type="button"
                className="board-filters__recent-clear"
                onClick={onClearRecentSearches}
              >
                Clear
              </button>
            </div>
          </div>
          {visibleRecentSearchItems.length ? (
          <div className="board-filters__recent-chips">
            {visibleRecentSearchItems.map(
              ({ search, isActiveRecentSearch, visibleCardCount, topCardTitle }) => {
              const visibleListCount =
                recentSearchPreviewStats[search.toLowerCase()]?.visibleListCount ?? 0;
              const firstMatchingListName =
                recentSearchPreviewStats[search.toLowerCase()]?.firstMatchingListName ?? "";
              const matchingListNames =
                recentSearchPreviewStats[search.toLowerCase()]?.matchingListNames ?? [];
              const singleListName =
                recentSearchPreviewStats[search.toLowerCase()]?.singleListName ?? "";
              const isEmptyRecentSearch = visibleCardCount === 0;
              const compactTopCardTitle =
                topCardTitle.length > 20 ? `${topCardTitle.slice(0, 17)}...` : topCardTitle;
              const compactFirstMatchingListName =
                firstMatchingListName.length > 18
                  ? `${firstMatchingListName.slice(0, 15)}...`
                  : firstMatchingListName;
              const compactSingleListName =
                singleListName.length > 20
                  ? `${singleListName.slice(0, 17)}...`
                  : singleListName;
              const compactMatchingListNames = matchingListNames.map((name) =>
                name.length > 14 ? `${name.slice(0, 11)}...` : name
              );
              const recentSearchChipTitle = isEmptyRecentSearch
                ? `No current card matches for ${search}.`
                : visibleCardCount === 1 && topCardTitle
                  ? `Only current card match: ${topCardTitle}${
                      singleListName ? ` in ${singleListName}` : ""
                    }`
                  : visibleListCount === 1 && singleListName
                    ? `Current matches are all in ${singleListName}.`
                    : matchingListNames.length === 2
                      ? `Current matches are in ${matchingListNames[0]} and ${matchingListNames[1]}.`
                      : matchingListNames.length > 2
                        ? `Current matches are in ${matchingListNames
                            .slice(0, 3)
                            .join(", ")}${
                            matchingListNames.length > 3
                              ? `, and ${matchingListNames.length - 3} more lists`
                              : ""
                          }.`
                        : undefined;
              const recentSearchChipFullTitle = isActiveRecentSearch
                ? `${recentSearchChipTitle ? `${recentSearchChipTitle} ` : ""}This recent search is active now. Click again to clear it.`
                : recentSearchChipTitle;
              const recentSearchChipHint = isEmptyRecentSearch
                ? "No cards now"
                : visibleCardCount === 1 && topCardTitle
                  ? `Only: ${compactTopCardTitle}`
                  : visibleListCount === 1 && compactSingleListName
                    ? `${visibleCardCount} card${visibleCardCount === 1 ? "" : "s"} in ${compactSingleListName}`
                    : visibleListCount === 2 && compactMatchingListNames.length === 2
                      ? `${visibleCardCount} card${visibleCardCount === 1 ? "" : "s"} in ${
                          compactMatchingListNames[0]
                        } + ${compactMatchingListNames[1]}`
                    : visibleListCount === 1
                      ? `${visibleCardCount} card${visibleCardCount === 1 ? "" : "s"} in 1 list`
                    : compactFirstMatchingListName
                      ? `${visibleCardCount} card${visibleCardCount === 1 ? "" : "s"} from ${compactFirstMatchingListName} + ${
                          visibleListCount - 1
                        } more ${visibleListCount - 1 === 1 ? "list" : "lists"}`
                    : `${visibleCardCount} card${visibleCardCount === 1 ? "" : "s"} across ${
                        visibleListCount
                      } lists`;

              return (
              <div key={search} className="board-filters__recent-item">
                <button
                  type="button"
                  className={[
                    "board-filter-chip",
                    "board-filter-chip--neutral",
                    isActiveRecentSearch ? "board-filter-chip--recent-active" : "",
                    isEmptyRecentSearch ? "board-filter-chip--stale" : ""
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => onApplyRecentSearch(search)}
                  title={recentSearchChipFullTitle}
                  aria-pressed={isActiveRecentSearch}
                >
                  <span>{search}</span>
                  {isActiveRecentSearch ? (
                    <span className="board-filter-chip__status">Active</span>
                  ) : null}
                  <span>{recentSearchChipHint}</span>
                </button>
                <button
                  type="button"
                  className="board-filters__recent-remove"
                  onClick={() => onRemoveRecentSearch(search)}
                  aria-label={
                    isActiveRecentSearch
                      ? `Remove active recent search ${search} and clear it from the board`
                      : `Remove recent search ${search}`
                  }
                  title={
                    isActiveRecentSearch
                      ? "Remove this recent search and clear it from the board"
                      : "Remove this recent search"
                  }
                >
                  x
                </button>
              </div>
              );
            })}
          </div>
          ) : (
            <p className="board-filters__recent-empty">
              All recent board searches are empty right now. Click Show Empty to review them.
            </p>
          )}
        </div>
      ) : null}

      <div className="board-filters__quick-views">
        <span className="board-filters__active-label">Quick views</span>
        <div className="board-filters__quick-actions">
          <button
            type="button"
            className={[
              "secondary-button",
              "secondary-button--quick-mine",
              isMyCardsQuickView ? "secondary-button--quick-active" : ""
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={() => onApplyQuickView("mine")}
            disabled={!currentUserName}
          >
            My Cards
          </button>
          <button
            type="button"
            className={[
              "secondary-button",
              "secondary-button--quick-priority",
              isHighPriorityQuickView ? "secondary-button--quick-active" : ""
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={() => onApplyQuickView("high-priority")}
          >
            High Priority
          </button>
          <button
            type="button"
            className={[
              "secondary-button",
              "secondary-button--quick-due",
              isDueTodayQuickView ? "secondary-button--quick-active" : ""
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={() => onApplyQuickView("due-today")}
          >
            Due Today
          </button>
        </div>
      </div>

      <div className="board-filters__saved-views">
        <div className="board-filters__saved-header">
          <div className="board-filters__saved-heading">
            <span className="board-filters__active-label">Saved views</span>
            {savedViews.length ? (
              <p className="board-filters__saved-shortcuts-hint">
                Shortcuts: Alt+1 to Alt+6, Alt+Left, Alt+Right
              </p>
            ) : null}
          </div>
          <div className="board-filters__saved-header-actions">
            <input
              ref={importSavedViewsInputRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={handleImportSavedViewsChange}
            />
            {canRestoreClearedSavedViews ? (
              <button
                type="button"
                className="board-filters__saved-restore"
                onClick={onRestoreClearedSavedViews}
              >
                Restore Cleared
              </button>
            ) : null}
            <button
              type="button"
              className="board-filters__saved-import"
              onClick={() => importSavedViewsInputRef.current?.click()}
            >
              {importSavedViewsLabel}
            </button>
            {savedViews.length ? (
              <button
                type="button"
                className="board-filters__saved-cycle"
                onClick={() => onCycleSavedView("previous")}
                disabled={!canCycleSavedViews}
              >
                Previous View
              </button>
            ) : null}
            {savedViews.length ? (
              <button
                type="button"
                className="board-filters__saved-cycle"
                onClick={() => onCycleSavedView("next")}
                disabled={!canCycleSavedViews}
              >
                Next View
              </button>
            ) : null}
            {savedViews.length ? (
              <button
                type="button"
                className="board-filters__saved-export"
                onClick={onExportSavedViews}
              >
                {exportSavedViewsLabel}
              </button>
            ) : null}
            {savedViews.length ? (
              <button
                type="button"
                className="board-filters__saved-clear"
                onClick={onClearSavedViews}
              >
                Clear All
              </button>
            ) : null}
            <button
              type="button"
              className="secondary-button secondary-button--saved-view"
              onClick={onSaveCurrentView}
              disabled={!canSaveCurrentView}
            >
              {activeSavedViewId ? "Update Current View" : "Save Current View"}
            </button>
          </div>
        </div>

        {savedViews.length ? (
          <div className="board-filters__saved-search">
            <label className="board-filters__saved-search-field">
              <span className="board-filters__saved-search-label">Search saved views</span>
              <input
                type="search"
                list="saved-view-search-suggestions"
                className="board-filters__saved-search-input"
                placeholder="Find a saved view by name or summary"
                value={savedViewsQuery}
                onChange={(event) => onSavedViewsQueryChange(event.target.value)}
                onKeyDown={handleSavedViewsSearchKeyDown}
              />
              {savedViewNameSuggestions.length ? (
                <datalist id="saved-view-search-suggestions">
                  {savedViewNameSuggestions.map((savedViewName) => (
                    <option key={savedViewName} value={savedViewName} />
                  ))}
                </datalist>
              ) : null}
            </label>
            <div className="board-filters__saved-search-meta">
              <p className="board-filters__saved-search-count">
                Showing {savedViewSearchResults.length} of {savedViews.length} saved view
                {savedViews.length === 1 ? "" : "s"}.
              </p>
              {hasSavedViewsQuery ? (
                <p className="board-filters__saved-search-hint">
                  {selectedSavedViewSearchResult
                    ? `Use Up/Down to choose a result. Press Home or End to jump. Press Enter to open ${selectedSavedViewSearchResult.savedView.name}. Press Esc to clear search.`
                    : "Press Esc to clear search."}
                </p>
              ) : null}
              {hasSavedViewsQuery ? (
                <button
                  type="button"
                  className="board-filters__saved-search-clear"
                  onClick={onClearSavedViewsQuery}
                >
                  Clear Search
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {recentSavedViewSearchItems.length ? (
          <div className="board-filters__recent">
            <div className="board-filters__recent-header">
              <div className="board-filters__recent-heading">
                <span className="board-filters__active-label">Recent saved-view searches</span>
                <p className="board-filters__recent-meta">
                  {activeRecentSavedViewSearchCount} active
                  {staleRecentSavedViewSearchCount
                    ? ` | ${staleRecentSavedViewSearchCount} stale${
                        showStaleRecentSavedViewSearches ? "" : " hidden"
                      }`
                    : ""}
                </p>
              </div>
              <div className="board-filters__recent-actions">
                {staleRecentSavedViewSearchCount ? (
                  <button
                    type="button"
                    className="board-filters__recent-clear"
                    onClick={onToggleShowStaleRecentSavedViewSearches}
                  >
                    {showStaleRecentSavedViewSearches ? "Hide" : "Show"}{" "}
                    {staleRecentSavedViewSearchCount} Stale
                  </button>
                ) : null}
                {emptyRecentSavedViewSearches.length ? (
                  <button
                    type="button"
                    className="board-filters__recent-clear"
                    onClick={() =>
                      onClearEmptyRecentSavedViewSearches(emptyRecentSavedViewSearches)
                    }
                  >
                    Clear {emptyRecentSavedViewSearches.length} Empty
                  </button>
                ) : null}
                <button
                  type="button"
                  className="board-filters__recent-clear"
                  onClick={onClearRecentSavedViewSearches}
                >
                  Clear
                </button>
              </div>
            </div>
            {visibleRecentSavedViewSearchItems.length ? (
            <div className="board-filters__recent-chips">
              {visibleRecentSavedViewSearchItems.map(({ search, matchCount, topMatchName }) => {
                const isStaleRecentSavedViewSearch = matchCount === 0;
                const compactTopMatchName =
                  topMatchName.length > 20 ? `${topMatchName.slice(0, 17)}...` : topMatchName;
                const recentSavedViewChipHint = isStaleRecentSavedViewSearch
                  ? "No matches now"
                  : matchCount === 1 && topMatchName
                    ? `Only: ${compactTopMatchName}`
                    : `${matchCount} match${matchCount === 1 ? "" : "es"}`;

                return (
                  <div key={search} className="board-filters__recent-item">
                    <button
                      type="button"
                      className={[
                        "board-filter-chip",
                        "board-filter-chip--neutral",
                        isStaleRecentSavedViewSearch ? "board-filter-chip--stale" : ""
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onClick={() => onApplyRecentSavedViewSearch(search)}
                      title={
                        matchCount === 1 && topMatchName
                          ? `Only current match: ${topMatchName}`
                          : undefined
                      }
                    >
                      <span>{search}</span>
                      <span>{recentSavedViewChipHint}</span>
                    </button>
                    <button
                      type="button"
                      className="board-filters__recent-remove"
                      onClick={() => onRemoveRecentSavedViewSearch(search)}
                      aria-label={`Remove recent saved-view search ${search}`}
                    >
                      x
                    </button>
                  </div>
                );
              })}
            </div>
            ) : (
              <p className="board-filters__recent-empty">
                All recent saved-view searches are stale right now. Click Show Stale to review them.
              </p>
            )}
          </div>
        ) : null}

        {savedViews.length ? (
          savedViewSearchResults.length ? (
          <div className="board-filters__saved-list">
            {savedViewSearchResults.map(
              ({
                savedView,
                summary: savedViewSummary,
                stateLabel: savedViewStateLabel,
                timestampLabel: savedViewTimestampLabel,
                index: savedViewIndex,
                searchMatchLabel
              }) => {

              return (
                <div
                  key={savedView.id}
                  className={[
                    "board-filters__saved-item",
                    savedView.id === defaultSavedViewId ? "board-filters__saved-item--default" : "",
                    savedView.id === modifiedSourceSavedViewId
                      ? "board-filters__saved-item--source"
                      : "",
                    hasSavedViewsQuery &&
                    selectedSavedViewSearchResult?.savedView.id === savedView.id
                      ? "board-filters__saved-item--search-selected"
                      : "",
                    savedView.id === activeSavedViewId ? "board-filters__saved-item--active" : ""
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <div className="board-filters__saved-main">
                    <button
                      type="button"
                      className="board-filter-chip board-filter-chip--saved"
                      onClick={() => onApplySavedView(savedView.id)}
                      aria-label={`Apply saved view ${savedView.name} with shortcut Alt+${
                        savedViewIndex + 1
                      }`}
                    >
                      <span>{renderSavedViewMatch(savedView.name, savedViewsQuery)}</span>
                      <span aria-hidden="true">
                        {renderSavedViewMatch(
                          `Alt+${savedViewIndex + 1} | ${savedViewStateLabel}`,
                          savedViewsQuery
                        )}
                      </span>
                    </button>
                    <p className="board-filters__saved-meta">
                      {renderSavedViewMatch(savedViewSummary, savedViewsQuery)}
                    </p>
                    {searchMatchLabel ? (
                      <p className="board-filters__saved-search-match">{searchMatchLabel}</p>
                    ) : null}
                    <p className="board-filters__saved-timestamp">
                      {renderSavedViewMatch(savedViewTimestampLabel, savedViewsQuery)}
                    </p>
                  </div>
                  <div className="board-filters__saved-actions">
                    <button
                      type="button"
                      className="board-filters__saved-action board-filters__saved-action--copy"
                      onClick={() => onCopySavedViewLink(savedView.id)}
                      aria-label={`Copy saved view link for ${savedView.name}`}
                    >
                      {copiedSavedViewId === savedView.id ? "Link Copied" : "Copy Link"}
                    </button>
                    <button
                      type="button"
                      className="board-filters__saved-action board-filters__saved-action--default"
                      onClick={() => onSetDefaultSavedView(savedView.id)}
                      aria-label={`${
                        savedView.id === defaultSavedViewId ? "Clear" : "Set"
                      } default saved view ${savedView.name}`}
                    >
                      {savedView.id === defaultSavedViewId ? "Clear Default" : "Set Default"}
                    </button>
                    <button
                      type="button"
                      className="board-filters__saved-action board-filters__saved-action--move"
                      onClick={() => onMoveSavedView(savedView.id, "up")}
                      disabled={savedViewIndex === 0}
                      aria-label={`Move saved view ${savedView.name} up`}
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      className="board-filters__saved-action board-filters__saved-action--move"
                      onClick={() => onMoveSavedView(savedView.id, "down")}
                      disabled={savedViewIndex === savedViews.length - 1}
                      aria-label={`Move saved view ${savedView.name} down`}
                    >
                      Down
                    </button>
                    <button
                      type="button"
                      className="board-filters__saved-action board-filters__saved-action--duplicate"
                      onClick={() => onDuplicateSavedView(savedView.id)}
                      aria-label={`Duplicate saved view ${savedView.name}`}
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      className="board-filters__saved-action board-filters__saved-action--rename"
                      onClick={() => onRenameSavedView(savedView.id)}
                      aria-label={`Rename saved view ${savedView.name}`}
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      className="board-filters__saved-action board-filters__saved-action--delete"
                      onClick={() => onDeleteSavedView(savedView.id)}
                      aria-label={`Delete saved view ${savedView.name}`}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          ) : (
            <p className="board-filters__saved-empty">
              No saved views match "{savedViewsQuery.trim()}". Clear the saved-view search to see
              the full list again.
            </p>
          )
        ) : (
          <p className="board-filters__saved-empty">
            Save the current filters, sorting, and collapsed lists to reopen this board view
            later in the same browser session.
          </p>
        )}

        {hasModifiedSavedView ? (
          <div className="board-filters__saved-draft">
            <div>
              <span className="board-filters__active-label">Modified view</span>
              <p className="board-filters__saved-draft-text">
                The current board view has changed from {modifiedSavedViewName}. Click any change
                below to reset just that part, or use the banner actions to reapply, update, or save
                this version as a new view.
              </p>
              {modifiedSavedViewStats ? (
                <>
                  <p className="board-filters__saved-draft-stats">
                    Saved view: {modifiedSavedViewStats.savedVisibleCardCount} card
                    {modifiedSavedViewStats.savedVisibleCardCount === 1 ? "" : "s"} in{" "}
                    {modifiedSavedViewStats.savedVisibleListCount} list
                    {modifiedSavedViewStats.savedVisibleListCount === 1 ? "" : "s"}.
                    Current view: {modifiedSavedViewStats.currentVisibleCardCount} card
                    {modifiedSavedViewStats.currentVisibleCardCount === 1 ? "" : "s"} in{" "}
                    {modifiedSavedViewStats.currentVisibleListCount} list
                    {modifiedSavedViewStats.currentVisibleListCount === 1 ? "" : "s"}.
                  </p>
                  <p className="board-filters__saved-draft-delta">
                    {getModifiedSavedViewDeltaLabel(modifiedSavedViewStats)}
                  </p>
                </>
              ) : null}
              {modifiedSavedViewChanges.length ? (
                <div className="board-filters__saved-draft-changes">
                  {modifiedSavedViewChanges.map((change) => (
                    <button
                      key={change.key}
                      type="button"
                      className="board-filter-chip board-filter-chip--neutral"
                      onClick={() => onRevertModifiedSavedViewChange(change.key)}
                      aria-label={`Reset ${change.resetLabel} to the saved view value`}
                    >
                      {change.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="board-filters__saved-draft-actions">
              <button
                type="button"
                className="secondary-button secondary-button--saved-view"
                onClick={onSaveModifiedAsNewView}
              >
                Save As New View
              </button>
              <button
                type="button"
                className="secondary-button secondary-button--saved-view"
                onClick={onUpdateModifiedSavedView}
              >
                Update Saved View
              </button>
              <button
                type="button"
                className="secondary-button secondary-button--saved-view"
                onClick={onReapplyModifiedSavedView}
              >
                Reapply Saved View
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {activeFilterChips.length ? (
        <div className="board-filters__active">
          <span className="board-filters__active-label">Active view</span>
          <div className="board-filters__chips">
            {activeFilterChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                className={["board-filter-chip", chip.className].filter(Boolean).join(" ")}
                style={chip.style}
                onClick={() => onChange(chip.key, "")}
                aria-label={`Clear ${chip.label} filter`}
              >
                <span>{chip.label}: {chip.value}</span>
                <span aria-hidden="true">x</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="board-filters__actions">
        <div className="board-filters__action-buttons">
          <button
            type="button"
            className={[
              "secondary-button",
              "secondary-button--view-lists",
              isShowingEmptyLists ? "secondary-button--quick-active" : ""
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={() => onChange("showEmptyLists", isShowingEmptyLists ? "" : "true")}
            disabled={!canToggleShowEmptyLists}
          >
            {isShowingEmptyLists ? "Showing Empty Lists" : "Show Empty Lists"}
          </button>
          <button
            type="button"
            className="secondary-button secondary-button--view-reset"
            onClick={onResetView}
            disabled={!canResetBoardView}
          >
            Reset View
          </button>
          <button
            type="button"
            className="secondary-button secondary-button--session"
            onClick={onCopyViewLink}
          >
            {copyViewLinkLabel}
          </button>
          <button
            type="button"
            className="secondary-button secondary-button--filters"
            onClick={onCollapseVisibleLists}
            disabled={!canCollapseVisibleLists}
          >
            Collapse Visible Lists
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={onExpandVisibleLists}
            disabled={!canExpandVisibleLists}
          >
            Expand Visible Lists
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={onReset}
            disabled={!hasActiveFilters}
          >
            Clear Filters
          </button>
        </div>
        <p className="board-filters__hint">
          {collapsedVisibleListCount} of {visibleListCount} visible list
          {visibleListCount === 1 ? "" : "s"} are collapsed. Quick views jump to common board states,
          saved views reopen your custom board setup, Import Views restores a saved-view backup into
          this board, Show Empty Lists keeps full board lanes visible during filtering, and Reset View clears
          filters, sorting, collapsed lists, and the shared board-view URL state.
        </p>
      </div>
    </section>
  );
}

export default BoardFilters;
