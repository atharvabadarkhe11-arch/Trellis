import { Link } from "react-router-dom";
import {
  getDefaultOptionStyle,
  getStarStatusOptionStyle,
  getStarStatusSelectStyle,
  getVisibilityOptionStyle,
  getVisibilitySelectStyle
} from "../board/dueAppearance";

function WorkspaceBoardFilters({
  copyViewLinkLabel,
  filters,
  hasActiveFilters,
  isFiltering,
  recentSearches,
  recentSearchPreviewStats,
  searchInputRef,
  showEmptyRecentSearches,
  searchSuggestions,
  onApplyRecentSearch,
  onChange,
  onClearSearch,
  onClearEmptyRecentSearches,
  onClearRecentSearches,
  onCopyViewLink,
  onFocusSearchInput,
  onRemoveRecentSearch,
  onReset,
  onToggleShowEmptyRecentSearches,
  options,
  totalBoardCount,
  visibleBoardCount
}) {
  const activeRecentSearch = filters.query.trim().toLowerCase();
  const recentSearchItems = recentSearches
    .map((search, index) => ({
      search,
      isActiveRecentSearch: search.toLowerCase() === activeRecentSearch,
      visibleBoardCount: recentSearchPreviewStats[search.toLowerCase()]?.visibleBoardCount ?? 0,
      onlyBoardId: recentSearchPreviewStats[search.toLowerCase()]?.onlyBoardId ?? "",
      onlyBoardCardCount: recentSearchPreviewStats[search.toLowerCase()]?.onlyBoardCardCount ?? null,
      onlyBoardCompletionPercent:
        recentSearchPreviewStats[search.toLowerCase()]?.onlyBoardCompletionPercent ?? null,
      onlyBoardDoneCount: recentSearchPreviewStats[search.toLowerCase()]?.onlyBoardDoneCount ?? null,
      onlyBoardDueSoonCount: recentSearchPreviewStats[search.toLowerCase()]?.onlyBoardDueSoonCount ?? null,
      onlyBoardDescription: recentSearchPreviewStats[search.toLowerCase()]?.onlyBoardDescription ?? "",
      onlyBoardIsStarred: recentSearchPreviewStats[search.toLowerCase()]?.onlyBoardIsStarred ?? false,
      onlyBoardListCount: recentSearchPreviewStats[search.toLowerCase()]?.onlyBoardListCount ?? null,
      onlyBoardMemberCount: recentSearchPreviewStats[search.toLowerCase()]?.onlyBoardMemberCount ?? null,
      onlyBoardMemberNames: recentSearchPreviewStats[search.toLowerCase()]?.onlyBoardMemberNames ?? [],
      onlyBoardName: recentSearchPreviewStats[search.toLowerCase()]?.onlyBoardName ?? "",
      onlyBoardThemeLabel: recentSearchPreviewStats[search.toLowerCase()]?.onlyBoardThemeLabel ?? "",
      onlyBoardVisibility: recentSearchPreviewStats[search.toLowerCase()]?.onlyBoardVisibility ?? "",
      originalIndex: index
    }))
    .sort((left, right) => {
      if (left.isActiveRecentSearch !== right.isActiveRecentSearch) {
        return left.isActiveRecentSearch ? -1 : 1;
      }

      const leftIsEmpty = left.visibleBoardCount === 0;
      const rightIsEmpty = right.visibleBoardCount === 0;

      if (leftIsEmpty !== rightIsEmpty) {
        return leftIsEmpty ? 1 : -1;
      }

      if (!leftIsEmpty && !rightIsEmpty && left.visibleBoardCount !== right.visibleBoardCount) {
        return right.visibleBoardCount - left.visibleBoardCount;
      }

      return left.originalIndex - right.originalIndex;
    });
  const emptyRecentSearches = recentSearchItems
    .filter((item) => item.visibleBoardCount === 0)
    .map((item) => item.search);
  const appliedRecentSearch = recentSearchItems.find((item) => item.isActiveRecentSearch) || null;
  const compactAppliedRecentSearch =
    appliedRecentSearch && appliedRecentSearch.search.length > 24
      ? `${appliedRecentSearch.search.slice(0, 21)}...`
      : appliedRecentSearch?.search || "";
  const compactAppliedRecentSearchBoardName =
    appliedRecentSearch?.onlyBoardName && appliedRecentSearch.onlyBoardName.length > 30
      ? `${appliedRecentSearch.onlyBoardName.slice(0, 27)}...`
      : appliedRecentSearch?.onlyBoardName || "";
  const compactAppliedRecentSearchVisibility =
    appliedRecentSearch?.onlyBoardVisibility && appliedRecentSearch.onlyBoardVisibility.length > 14
      ? `${appliedRecentSearch.onlyBoardVisibility.slice(0, 11)}...`
      : appliedRecentSearch?.onlyBoardVisibility || "";
  const compactAppliedRecentSearchDescription =
    appliedRecentSearch?.onlyBoardDescription && appliedRecentSearch.onlyBoardDescription.length > 36
      ? `${appliedRecentSearch.onlyBoardDescription.slice(0, 33)}...`
      : appliedRecentSearch?.onlyBoardDescription || "";
  const compactAppliedRecentSearchThemeLabel =
    appliedRecentSearch?.onlyBoardThemeLabel && appliedRecentSearch.onlyBoardThemeLabel.length > 18
      ? `${appliedRecentSearch.onlyBoardThemeLabel.slice(0, 15)}...`
      : appliedRecentSearch?.onlyBoardThemeLabel || "";
  const appliedRecentSearchStarLabel = appliedRecentSearch?.onlyBoardIsStarred ? "starred" : "";
  const appliedRecentSearchListLabel =
    appliedRecentSearch && Number.isFinite(appliedRecentSearch.onlyBoardListCount)
      ? `${appliedRecentSearch.onlyBoardListCount} list${
          appliedRecentSearch.onlyBoardListCount === 1 ? "" : "s"
        }`
      : "";
  const appliedRecentSearchCardLabel =
    appliedRecentSearch && Number.isFinite(appliedRecentSearch.onlyBoardCardCount)
      ? `${appliedRecentSearch.onlyBoardCardCount} card${
          appliedRecentSearch.onlyBoardCardCount === 1 ? "" : "s"
        }`
      : "";
  const fullAppliedRecentSearchCardsPerListLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardListCount) &&
    appliedRecentSearch.onlyBoardListCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardCardCount / appliedRecentSearch.onlyBoardListCount
          ).toFixed(1)
        )} cards/list`
      : "";
  const fullAppliedRecentSearchListsPerCardLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardListCount) &&
    appliedRecentSearch.onlyBoardCardCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardListCount / appliedRecentSearch.onlyBoardCardCount
          ).toFixed(1)
        )} lists/card`
      : "";
  const fullAppliedRecentSearchDonePerListLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardListCount) &&
    appliedRecentSearch.onlyBoardListCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardDoneCount / appliedRecentSearch.onlyBoardListCount
          ).toFixed(1)
        )} done cards/list`
      : "";
  const fullAppliedRecentSearchListsPerDoneLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardListCount) &&
    appliedRecentSearch.onlyBoardDoneCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardListCount / appliedRecentSearch.onlyBoardDoneCount
          ).toFixed(1)
        )} lists/done card`
      : "";
  const fullAppliedRecentSearchDueSoonPerListLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardListCount) &&
    appliedRecentSearch.onlyBoardListCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardDueSoonCount / appliedRecentSearch.onlyBoardListCount
          ).toFixed(1)
        )} due-soon cards/list`
      : "";
  const fullAppliedRecentSearchListsPerDueSoonLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardListCount) &&
    appliedRecentSearch.onlyBoardDueSoonCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardListCount / appliedRecentSearch.onlyBoardDueSoonCount
          ).toFixed(1)
        )} lists/due-soon card`
      : "";
  const fullAppliedRecentSearchRemainingPerListLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardListCount) &&
    appliedRecentSearch.onlyBoardListCount > 0
      ? `${Number(
          (
            Math.max(
              appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
              0
            ) / appliedRecentSearch.onlyBoardListCount
          ).toFixed(1)
        )} remaining cards/list`
      : "";
  const fullAppliedRecentSearchListsPerRemainingLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardListCount) &&
    Math.max(appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount, 0) > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardListCount /
            Math.max(appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount, 0)
          ).toFixed(1)
        )} lists/remaining card`
      : "";
  const fullAppliedRecentSearchMembersPerListLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardListCount) &&
    appliedRecentSearch.onlyBoardListCount > 0
      ? (() => {
          const membersPerList = Number(
            (
              appliedRecentSearch.onlyBoardMemberCount / appliedRecentSearch.onlyBoardListCount
            ).toFixed(1)
          );

          return `${membersPerList} member${membersPerList === 1 ? "" : "s"}/list`;
        })()
      : "";
  const appliedRecentSearchProgressLabel =
    appliedRecentSearch && Number.isFinite(appliedRecentSearch.onlyBoardCompletionPercent)
      ? `${appliedRecentSearch.onlyBoardCompletionPercent}% complete`
      : "";
  const appliedRecentSearchDoneLabel =
    appliedRecentSearch && Number.isFinite(appliedRecentSearch.onlyBoardDoneCount)
      ? `${appliedRecentSearch.onlyBoardDoneCount} done`
      : "";
  const fullAppliedRecentSearchDoneRatioLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    appliedRecentSearch.onlyBoardCardCount > 0
      ? `${appliedRecentSearch.onlyBoardDoneCount}/${appliedRecentSearch.onlyBoardCardCount} done`
      : "";
  const fullAppliedRecentSearchDonePercentLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    appliedRecentSearch.onlyBoardCardCount > 0
      ? `${Number(
          (
            (appliedRecentSearch.onlyBoardDoneCount /
              appliedRecentSearch.onlyBoardCardCount) *
            100
          ).toFixed(1)
        )}% of cards done`
      : "";
  const fullAppliedRecentSearchCardsPerDoneLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    appliedRecentSearch.onlyBoardDoneCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardCardCount / appliedRecentSearch.onlyBoardDoneCount
          ).toFixed(1)
        )} cards/done card`
      : "";
  const appliedRecentSearchRemainingLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount)
      ? `${Math.max(
          appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
          0
        )} remaining`
      : "";
  const fullAppliedRecentSearchCardsPerRemainingLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Math.max(
      appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
      0
    ) > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardCardCount /
            Math.max(
              appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
              0
            )
          ).toFixed(1)
        )} cards/remaining card`
      : "";
  const fullAppliedRecentSearchDueSoonShareOfRemainingLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Math.max(
      appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
      0
    ) > 0
      ? `${Number(
          (
            (appliedRecentSearch.onlyBoardDueSoonCount /
              Math.max(
                appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
                0
              )) *
            100
          ).toFixed(1)
        )}% of remaining due soon`
      : "";
  const fullAppliedRecentSearchNotDueSoonShareOfRemainingLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Math.max(
      appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
      0
    ) > 0
      ? `${Number(
          (
            ((Math.max(
              appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
              0
            ) -
              appliedRecentSearch.onlyBoardDueSoonCount) /
              Math.max(
                appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
                0
              )) *
            100
          ).toFixed(1)
        )}% of remaining not due soon`
      : "";
  const fullAppliedRecentSearchDoneRemainingBalanceLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount)
      ? (() => {
          const remainingCount = Math.max(
            appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
            0
          );
          const difference = Math.abs(appliedRecentSearch.onlyBoardDoneCount - remainingCount);

          if (difference === 0) {
            return "done and remaining are balanced";
          }

          return appliedRecentSearch.onlyBoardDoneCount > remainingCount
            ? `${difference} more done than remaining`
            : `${difference} more remaining than done`;
        })()
      : "";
  const fullAppliedRecentSearchRemainingPerDoneLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    appliedRecentSearch.onlyBoardDoneCount > 0
      ? `${Number(
          (
            Math.max(
              appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
              0
            ) / appliedRecentSearch.onlyBoardDoneCount
          ).toFixed(1)
        )} remaining cards/done card`
      : "";
  const fullAppliedRecentSearchDonePerRemainingLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Math.max(
      appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
      0
    ) > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardDoneCount /
            Math.max(
              appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
              0
            )
          ).toFixed(1)
        )} done cards/remaining card`
      : "";
  const fullAppliedRecentSearchDueSoonPerRemainingLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Math.max(
      appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
      0
    ) > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardDueSoonCount /
            Math.max(
              appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
              0
            )
          ).toFixed(1)
        )} due-soon cards/remaining card`
      : "";
  const fullAppliedRecentSearchRemainingPerDueSoonLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    appliedRecentSearch.onlyBoardDueSoonCount > 0
      ? `${Number(
          (
            Math.max(
              appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
              0
            ) / appliedRecentSearch.onlyBoardDueSoonCount
          ).toFixed(1)
        )} remaining cards/due-soon card`
      : "";
  const fullAppliedRecentSearchRemainingDueSoonBalanceLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount)
      ? (() => {
          const remainingCount = Math.max(
            appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
            0
          );
          const difference = Math.abs(remainingCount - appliedRecentSearch.onlyBoardDueSoonCount);

          if (difference === 0) {
            return "remaining cards and due-soon cards are balanced";
          }

          return remainingCount > appliedRecentSearch.onlyBoardDueSoonCount
            ? `${difference} more remaining cards than due-soon cards`
            : `${difference} more due-soon cards than remaining cards`;
        })()
      : "";
  const fullAppliedRecentSearchDueSoonPerDoneLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    appliedRecentSearch.onlyBoardDoneCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardDueSoonCount /
            appliedRecentSearch.onlyBoardDoneCount
          ).toFixed(1)
        )} due-soon cards/done card`
      : "";
  const fullAppliedRecentSearchDonePerDueSoonLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    appliedRecentSearch.onlyBoardDueSoonCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardDoneCount /
            appliedRecentSearch.onlyBoardDueSoonCount
          ).toFixed(1)
        )} done cards/due-soon card`
      : "";
  const fullAppliedRecentSearchDueSoonDoneBalanceLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount)
      ? (() => {
          const difference = Math.abs(
            appliedRecentSearch.onlyBoardDueSoonCount - appliedRecentSearch.onlyBoardDoneCount
          );

          if (difference === 0) {
            return "due-soon and done are balanced";
          }

          return appliedRecentSearch.onlyBoardDueSoonCount > appliedRecentSearch.onlyBoardDoneCount
            ? `${difference} more due soon than done`
            : `${difference} more done than due soon`;
        })()
      : "";
  const fullAppliedRecentSearchDueSoonMemberBalanceLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount)
      ? (() => {
          const difference = Math.abs(
            appliedRecentSearch.onlyBoardDueSoonCount - appliedRecentSearch.onlyBoardMemberCount
          );

          if (difference === 0) {
            return "due-soon cards and members are balanced";
          }

          return appliedRecentSearch.onlyBoardDueSoonCount > appliedRecentSearch.onlyBoardMemberCount
            ? `${difference} more due-soon cards than members`
            : `${difference} more members than due-soon cards`;
        })()
      : "";
  const fullAppliedRecentSearchRemainingMemberBalanceLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount)
      ? (() => {
          const remainingCount = Math.max(
            appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
            0
          );
          const difference = Math.abs(remainingCount - appliedRecentSearch.onlyBoardMemberCount);

          if (difference === 0) {
            return "remaining cards and members are balanced";
          }

          return remainingCount > appliedRecentSearch.onlyBoardMemberCount
            ? `${difference} more remaining cards than members`
            : `${difference} more members than remaining cards`;
        })()
      : "";
  const fullAppliedRecentSearchDoneMemberBalanceLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount)
      ? (() => {
          const difference = Math.abs(
            appliedRecentSearch.onlyBoardDoneCount - appliedRecentSearch.onlyBoardMemberCount
          );

          if (difference === 0) {
            return "done cards and members are balanced";
          }

          return appliedRecentSearch.onlyBoardDoneCount > appliedRecentSearch.onlyBoardMemberCount
            ? `${difference} more done cards than members`
            : `${difference} more members than done cards`;
        })()
      : "";
  const fullAppliedRecentSearchCardsMemberBalanceLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount)
      ? (() => {
          const difference = Math.abs(
            appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardMemberCount
          );

          if (difference === 0) {
            return "cards and members are balanced";
          }

          return appliedRecentSearch.onlyBoardCardCount > appliedRecentSearch.onlyBoardMemberCount
            ? `${difference} more cards than members`
            : `${difference} more members than cards`;
        })()
      : "";
  const fullAppliedRecentSearchListsMemberBalanceLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardListCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount)
      ? (() => {
          const difference = Math.abs(
            appliedRecentSearch.onlyBoardListCount - appliedRecentSearch.onlyBoardMemberCount
          );

          if (difference === 0) {
            return "lists and members are balanced";
          }

          return appliedRecentSearch.onlyBoardListCount > appliedRecentSearch.onlyBoardMemberCount
            ? `${difference} more lists than members`
            : `${difference} more members than lists`;
        })()
      : "";
  const fullAppliedRecentSearchCardsListBalanceLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardListCount)
      ? (() => {
          const difference = Math.abs(
            appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardListCount
          );

          if (difference === 0) {
            return "cards and lists are balanced";
          }

          return appliedRecentSearch.onlyBoardCardCount > appliedRecentSearch.onlyBoardListCount
            ? `${difference} more cards than lists`
            : `${difference} more lists than cards`;
        })()
      : "";
  const fullAppliedRecentSearchRemainingListBalanceLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardListCount)
      ? (() => {
          const remainingCount = Math.max(
            appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
            0
          );
          const difference = Math.abs(remainingCount - appliedRecentSearch.onlyBoardListCount);

          if (difference === 0) {
            return "remaining cards and lists are balanced";
          }

          return remainingCount > appliedRecentSearch.onlyBoardListCount
            ? `${difference} more remaining cards than lists`
            : `${difference} more lists than remaining cards`;
        })()
      : "";
  const fullAppliedRecentSearchDoneListBalanceLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardListCount)
      ? (() => {
          const difference = Math.abs(
            appliedRecentSearch.onlyBoardDoneCount - appliedRecentSearch.onlyBoardListCount
          );

          if (difference === 0) {
            return "done cards and lists are balanced";
          }

          return appliedRecentSearch.onlyBoardDoneCount > appliedRecentSearch.onlyBoardListCount
            ? `${difference} more done cards than lists`
            : `${difference} more lists than done cards`;
        })()
      : "";
  const fullAppliedRecentSearchDueSoonListBalanceLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardListCount)
      ? (() => {
          const difference = Math.abs(
            appliedRecentSearch.onlyBoardDueSoonCount - appliedRecentSearch.onlyBoardListCount
          );

          if (difference === 0) {
            return "due-soon cards and lists are balanced";
          }

          return appliedRecentSearch.onlyBoardDueSoonCount > appliedRecentSearch.onlyBoardListCount
            ? `${difference} more due-soon cards than lists`
            : `${difference} more lists than due-soon cards`;
        })()
      : "";
  const fullAppliedRecentSearchRemainingRatioLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    appliedRecentSearch.onlyBoardCardCount > 0
      ? `${Math.max(
          appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
          0
        )}/${appliedRecentSearch.onlyBoardCardCount} remaining`
      : "";
  const fullAppliedRecentSearchRemainingPercentLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    appliedRecentSearch.onlyBoardCardCount > 0
      ? `${Number(
          (
            (Math.max(
              appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
              0
            ) /
              appliedRecentSearch.onlyBoardCardCount) *
            100
          ).toFixed(1)
        )}% of cards remaining`
      : "";
  const appliedRecentSearchDueSoonLabel =
    appliedRecentSearch && Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount)
      ? `${appliedRecentSearch.onlyBoardDueSoonCount} due soon`
      : "";
  const fullAppliedRecentSearchDueSoonRatioLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    appliedRecentSearch.onlyBoardCardCount > 0
      ? `${appliedRecentSearch.onlyBoardDueSoonCount}/${appliedRecentSearch.onlyBoardCardCount} due soon`
      : "";
  const fullAppliedRecentSearchDueSoonPercentLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    appliedRecentSearch.onlyBoardCardCount > 0
      ? `${Number(
          (
            (appliedRecentSearch.onlyBoardDueSoonCount /
              appliedRecentSearch.onlyBoardCardCount) *
            100
          ).toFixed(1)
        )}% of cards due soon`
      : "";
  const fullAppliedRecentSearchNotDueSoonPercentLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    appliedRecentSearch.onlyBoardCardCount > 0
      ? `${Number(
          (
            (Math.max(
              appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDueSoonCount,
              0
            ) /
              appliedRecentSearch.onlyBoardCardCount) *
            100
          ).toFixed(1)
        )}% of cards not due soon`
      : "";
  const fullAppliedRecentSearchNotDueSoonDueSoonBalanceLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount)
      ? (() => {
          const notDueSoonCount = Math.max(
            appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDueSoonCount,
            0
          );
          const difference = Math.abs(notDueSoonCount - appliedRecentSearch.onlyBoardDueSoonCount);

          if (difference === 0) {
            return "due-soon and not-due-soon cards are balanced";
          }

          return notDueSoonCount > appliedRecentSearch.onlyBoardDueSoonCount
            ? `${difference} more not-due-soon cards than due-soon cards`
            : `${difference} more due-soon cards than not-due-soon cards`;
        })()
      : "";
  const fullAppliedRecentSearchNotDueSoonPerDueSoonLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    appliedRecentSearch.onlyBoardDueSoonCount > 0
      ? `${Number(
          (
            Math.max(
              appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDueSoonCount,
              0
            ) / appliedRecentSearch.onlyBoardDueSoonCount
          ).toFixed(1)
        )} not-due-soon cards/due-soon card`
      : "";
  const fullAppliedRecentSearchDueSoonPerNotDueSoonLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Math.max(
      appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDueSoonCount,
      0
    ) > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardDueSoonCount /
            Math.max(
              appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDueSoonCount,
              0
            )
          ).toFixed(1)
        )} due-soon cards/not-due-soon card`
      : "";
  const fullAppliedRecentSearchCardsPerDueSoonLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    appliedRecentSearch.onlyBoardDueSoonCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardCardCount /
            appliedRecentSearch.onlyBoardDueSoonCount
          ).toFixed(1)
        )} cards/due-soon card`
      : "";
  const appliedRecentSearchMemberLabel =
    appliedRecentSearch && Number.isFinite(appliedRecentSearch.onlyBoardMemberCount)
      ? `${appliedRecentSearch.onlyBoardMemberCount} member${
          appliedRecentSearch.onlyBoardMemberCount === 1 ? "" : "s"
        }`
      : "";
  const fullAppliedRecentSearchCardsPerMemberLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount) &&
    appliedRecentSearch.onlyBoardMemberCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardCardCount / appliedRecentSearch.onlyBoardMemberCount
          ).toFixed(1)
        )} cards/member`
      : "";
  const fullAppliedRecentSearchMembersPerCardLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount) &&
    appliedRecentSearch.onlyBoardCardCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardMemberCount / appliedRecentSearch.onlyBoardCardCount
          ).toFixed(1)
        )} members/card`
      : "";
  const fullAppliedRecentSearchDueSoonPerMemberLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount) &&
    appliedRecentSearch.onlyBoardMemberCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardDueSoonCount / appliedRecentSearch.onlyBoardMemberCount
          ).toFixed(1)
        )} due-soon cards/member`
      : "";
  const fullAppliedRecentSearchNotDueSoonPerMemberLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount) &&
    appliedRecentSearch.onlyBoardMemberCount > 0
      ? `${Number(
          (
            Math.max(
              appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDueSoonCount,
              0
            ) / appliedRecentSearch.onlyBoardMemberCount
          ).toFixed(1)
        )} not-due-soon cards/member`
      : "";
  const fullAppliedRecentSearchMembersPerDueSoonLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDueSoonCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount) &&
    appliedRecentSearch.onlyBoardDueSoonCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardMemberCount / appliedRecentSearch.onlyBoardDueSoonCount
          ).toFixed(1)
        )} members/due-soon card`
      : "";
  const fullAppliedRecentSearchDonePerMemberLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount) &&
    appliedRecentSearch.onlyBoardMemberCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardDoneCount / appliedRecentSearch.onlyBoardMemberCount
          ).toFixed(1)
        )} done cards/member`
      : "";
  const fullAppliedRecentSearchMembersPerDoneLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount) &&
    appliedRecentSearch.onlyBoardDoneCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardMemberCount / appliedRecentSearch.onlyBoardDoneCount
          ).toFixed(1)
        )} members/done card`
      : "";
  const fullAppliedRecentSearchRemainingPerMemberLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount) &&
    appliedRecentSearch.onlyBoardMemberCount > 0
      ? `${Number(
          (
            Math.max(
              appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount,
              0
            ) / appliedRecentSearch.onlyBoardMemberCount
          ).toFixed(1)
        )} remaining cards/member`
      : "";
  const fullAppliedRecentSearchMembersPerRemainingLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardCardCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardDoneCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount) &&
    Math.max(appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount, 0) > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardMemberCount /
            Math.max(appliedRecentSearch.onlyBoardCardCount - appliedRecentSearch.onlyBoardDoneCount, 0)
          ).toFixed(1)
        )} members/remaining card`
      : "";
  const fullAppliedRecentSearchListsPerMemberLabel =
    appliedRecentSearch &&
    Number.isFinite(appliedRecentSearch.onlyBoardListCount) &&
    Number.isFinite(appliedRecentSearch.onlyBoardMemberCount) &&
    appliedRecentSearch.onlyBoardMemberCount > 0
      ? `${Number(
          (
            appliedRecentSearch.onlyBoardListCount / appliedRecentSearch.onlyBoardMemberCount
          ).toFixed(1)
        )} lists/member`
      : "";
  const fullAppliedRecentSearchMemberNamesLabel =
    appliedRecentSearch?.onlyBoardMemberNames?.length > 3
      ? `${appliedRecentSearch.onlyBoardMemberNames.slice(0, 3).join(", ")} + ${
          appliedRecentSearch.onlyBoardMemberNames.length - 3
        } more`
      : appliedRecentSearch?.onlyBoardMemberNames?.join(", ") || "";
  const fullAppliedRecentSearchCountLabel = appliedRecentSearch
    ? appliedRecentSearch.visibleBoardCount === 0
      ? "No boards now"
      : appliedRecentSearch.visibleBoardCount === 1 && appliedRecentSearch.onlyBoardName
        ? `Only: ${appliedRecentSearch.onlyBoardName}${
            appliedRecentSearch.onlyBoardVisibility ? ` [${appliedRecentSearch.onlyBoardVisibility}]` : ""
          }${appliedRecentSearchStarLabel ? ` <${appliedRecentSearchStarLabel}>` : ""}${
            appliedRecentSearchListLabel ? ` ${appliedRecentSearchListLabel}` : ""
            }${appliedRecentSearchCardLabel ? ` ${appliedRecentSearchCardLabel}` : ""
            }${fullAppliedRecentSearchCardsPerListLabel ? ` ${fullAppliedRecentSearchCardsPerListLabel}` : ""
            }${fullAppliedRecentSearchListsPerCardLabel ? ` ${fullAppliedRecentSearchListsPerCardLabel}` : ""
            }${fullAppliedRecentSearchDonePerListLabel ? ` ${fullAppliedRecentSearchDonePerListLabel}` : ""
            }${fullAppliedRecentSearchListsPerDoneLabel ? ` ${fullAppliedRecentSearchListsPerDoneLabel}` : ""
            }${fullAppliedRecentSearchDueSoonPerListLabel ? ` ${fullAppliedRecentSearchDueSoonPerListLabel}` : ""
            }${fullAppliedRecentSearchListsPerDueSoonLabel ? ` ${fullAppliedRecentSearchListsPerDueSoonLabel}` : ""
            }${fullAppliedRecentSearchRemainingPerListLabel ? ` ${fullAppliedRecentSearchRemainingPerListLabel}` : ""
            }${fullAppliedRecentSearchListsPerRemainingLabel ? ` ${fullAppliedRecentSearchListsPerRemainingLabel}` : ""
            }${fullAppliedRecentSearchMembersPerListLabel ? ` ${fullAppliedRecentSearchMembersPerListLabel}` : ""
            }${appliedRecentSearchProgressLabel ? ` ${appliedRecentSearchProgressLabel}` : ""
            }${fullAppliedRecentSearchDoneRatioLabel ? ` ${fullAppliedRecentSearchDoneRatioLabel}` : ""
            }${fullAppliedRecentSearchDonePercentLabel ? ` ${fullAppliedRecentSearchDonePercentLabel}` : ""
            }${appliedRecentSearchDoneLabel ? ` ${appliedRecentSearchDoneLabel}` : ""
            }${fullAppliedRecentSearchCardsPerDoneLabel ? ` ${fullAppliedRecentSearchCardsPerDoneLabel}` : ""
            }${fullAppliedRecentSearchRemainingRatioLabel ? ` ${fullAppliedRecentSearchRemainingRatioLabel}` : ""
            }${fullAppliedRecentSearchRemainingPercentLabel ? ` ${fullAppliedRecentSearchRemainingPercentLabel}` : ""
            }${appliedRecentSearchRemainingLabel ? ` ${appliedRecentSearchRemainingLabel}` : ""
            }${fullAppliedRecentSearchCardsPerRemainingLabel ? ` ${fullAppliedRecentSearchCardsPerRemainingLabel}` : ""
            }${fullAppliedRecentSearchDoneRemainingBalanceLabel ? ` ${fullAppliedRecentSearchDoneRemainingBalanceLabel}` : ""
            }${fullAppliedRecentSearchRemainingPerDoneLabel ? ` ${fullAppliedRecentSearchRemainingPerDoneLabel}` : ""
            }${fullAppliedRecentSearchDonePerRemainingLabel ? ` ${fullAppliedRecentSearchDonePerRemainingLabel}` : ""
            }${fullAppliedRecentSearchDueSoonPerRemainingLabel ? ` ${fullAppliedRecentSearchDueSoonPerRemainingLabel}` : ""
            }${fullAppliedRecentSearchRemainingPerDueSoonLabel ? ` ${fullAppliedRecentSearchRemainingPerDueSoonLabel}` : ""
            }${fullAppliedRecentSearchRemainingDueSoonBalanceLabel ? ` ${fullAppliedRecentSearchRemainingDueSoonBalanceLabel}` : ""
            }${fullAppliedRecentSearchDueSoonDoneBalanceLabel ? ` ${fullAppliedRecentSearchDueSoonDoneBalanceLabel}` : ""
            }${fullAppliedRecentSearchDueSoonPerDoneLabel ? ` ${fullAppliedRecentSearchDueSoonPerDoneLabel}` : ""
            }${fullAppliedRecentSearchDonePerDueSoonLabel ? ` ${fullAppliedRecentSearchDonePerDueSoonLabel}` : ""
            }${fullAppliedRecentSearchDueSoonMemberBalanceLabel ? ` ${fullAppliedRecentSearchDueSoonMemberBalanceLabel}` : ""
            }${fullAppliedRecentSearchRemainingMemberBalanceLabel ? ` ${fullAppliedRecentSearchRemainingMemberBalanceLabel}` : ""
            }${fullAppliedRecentSearchDoneMemberBalanceLabel ? ` ${fullAppliedRecentSearchDoneMemberBalanceLabel}` : ""
            }${fullAppliedRecentSearchCardsMemberBalanceLabel ? ` ${fullAppliedRecentSearchCardsMemberBalanceLabel}` : ""
            }${fullAppliedRecentSearchListsMemberBalanceLabel ? ` ${fullAppliedRecentSearchListsMemberBalanceLabel}` : ""
            }${fullAppliedRecentSearchCardsListBalanceLabel ? ` ${fullAppliedRecentSearchCardsListBalanceLabel}` : ""
            }${fullAppliedRecentSearchRemainingListBalanceLabel ? ` ${fullAppliedRecentSearchRemainingListBalanceLabel}` : ""
            }${fullAppliedRecentSearchDoneListBalanceLabel ? ` ${fullAppliedRecentSearchDoneListBalanceLabel}` : ""
            }${fullAppliedRecentSearchDueSoonListBalanceLabel ? ` ${fullAppliedRecentSearchDueSoonListBalanceLabel}` : ""
            }${fullAppliedRecentSearchDueSoonShareOfRemainingLabel ? ` ${fullAppliedRecentSearchDueSoonShareOfRemainingLabel}` : ""
            }${fullAppliedRecentSearchNotDueSoonShareOfRemainingLabel ? ` ${fullAppliedRecentSearchNotDueSoonShareOfRemainingLabel}` : ""
            }${fullAppliedRecentSearchDueSoonRatioLabel ? ` ${fullAppliedRecentSearchDueSoonRatioLabel}` : ""
            }${fullAppliedRecentSearchDueSoonPercentLabel ? ` ${fullAppliedRecentSearchDueSoonPercentLabel}` : ""
            }${fullAppliedRecentSearchNotDueSoonPercentLabel ? ` ${fullAppliedRecentSearchNotDueSoonPercentLabel}` : ""
            }${fullAppliedRecentSearchNotDueSoonDueSoonBalanceLabel ? ` ${fullAppliedRecentSearchNotDueSoonDueSoonBalanceLabel}` : ""
            }${fullAppliedRecentSearchNotDueSoonPerDueSoonLabel ? ` ${fullAppliedRecentSearchNotDueSoonPerDueSoonLabel}` : ""
            }${fullAppliedRecentSearchDueSoonPerNotDueSoonLabel ? ` ${fullAppliedRecentSearchDueSoonPerNotDueSoonLabel}` : ""
            }${appliedRecentSearchDueSoonLabel ? ` ${appliedRecentSearchDueSoonLabel}` : ""
            }${fullAppliedRecentSearchCardsPerDueSoonLabel ? ` ${fullAppliedRecentSearchCardsPerDueSoonLabel}` : ""
            }${fullAppliedRecentSearchDueSoonPerMemberLabel ? ` ${fullAppliedRecentSearchDueSoonPerMemberLabel}` : ""
            }${fullAppliedRecentSearchNotDueSoonPerMemberLabel ? ` ${fullAppliedRecentSearchNotDueSoonPerMemberLabel}` : ""
            }${fullAppliedRecentSearchMembersPerDueSoonLabel ? ` ${fullAppliedRecentSearchMembersPerDueSoonLabel}` : ""
            }${fullAppliedRecentSearchDonePerMemberLabel ? ` ${fullAppliedRecentSearchDonePerMemberLabel}` : ""
            }${fullAppliedRecentSearchMembersPerDoneLabel ? ` ${fullAppliedRecentSearchMembersPerDoneLabel}` : ""
            }${appliedRecentSearchMemberLabel ? ` ${appliedRecentSearchMemberLabel}` : ""
            }${fullAppliedRecentSearchCardsPerMemberLabel ? ` ${fullAppliedRecentSearchCardsPerMemberLabel}` : ""
            }${fullAppliedRecentSearchMembersPerCardLabel ? ` ${fullAppliedRecentSearchMembersPerCardLabel}` : ""
            }${fullAppliedRecentSearchRemainingPerMemberLabel ? ` ${fullAppliedRecentSearchRemainingPerMemberLabel}` : ""
            }${fullAppliedRecentSearchMembersPerRemainingLabel ? ` ${fullAppliedRecentSearchMembersPerRemainingLabel}` : ""
            }${fullAppliedRecentSearchListsPerMemberLabel ? ` ${fullAppliedRecentSearchListsPerMemberLabel}` : ""
            }${fullAppliedRecentSearchMemberNamesLabel ? ` (${fullAppliedRecentSearchMemberNamesLabel})` : ""
            }${appliedRecentSearch.onlyBoardThemeLabel ? ` theme: ${appliedRecentSearch.onlyBoardThemeLabel}` : ""
            }${appliedRecentSearch.onlyBoardDescription ? ` - "${appliedRecentSearch.onlyBoardDescription}"` : ""
            }`
        : `${appliedRecentSearch.visibleBoardCount} board${
            appliedRecentSearch.visibleBoardCount === 1 ? "" : "s"
          }`
    : "";
  const appliedRecentSearchCountLabel = appliedRecentSearch
    ? appliedRecentSearch.visibleBoardCount === 0
      ? "No boards now"
      : appliedRecentSearch.visibleBoardCount === 1 && compactAppliedRecentSearchBoardName
        ? `Only: ${compactAppliedRecentSearchBoardName}${
            compactAppliedRecentSearchVisibility ? ` [${compactAppliedRecentSearchVisibility}]` : ""
          }${appliedRecentSearchStarLabel ? ` <${appliedRecentSearchStarLabel}>` : ""}${
              appliedRecentSearchListLabel ? ` ${appliedRecentSearchListLabel}` : ""
            }${appliedRecentSearchCardLabel ? ` ${appliedRecentSearchCardLabel}` : ""
            }${appliedRecentSearchProgressLabel ? ` ${appliedRecentSearchProgressLabel}` : ""
            }${appliedRecentSearchDoneLabel ? ` ${appliedRecentSearchDoneLabel}` : ""
            }${appliedRecentSearchRemainingLabel ? ` ${appliedRecentSearchRemainingLabel}` : ""
            }${appliedRecentSearchDueSoonLabel ? ` ${appliedRecentSearchDueSoonLabel}` : ""
            }${appliedRecentSearchMemberLabel ? ` ${appliedRecentSearchMemberLabel}` : ""
            }${compactAppliedRecentSearchThemeLabel ? ` theme: ${compactAppliedRecentSearchThemeLabel}` : ""
            }${compactAppliedRecentSearchDescription ? ` - "${compactAppliedRecentSearchDescription}"` : ""
            }`
        : `${appliedRecentSearch.visibleBoardCount} board${
            appliedRecentSearch.visibleBoardCount === 1 ? "" : "s"
          }`
    : "";
  const activeRecentSearchCount = recentSearchItems.length - emptyRecentSearches.length;
  const visibleRecentSearches = showEmptyRecentSearches
    ? recentSearchItems
    : recentSearchItems.filter((item) => item.visibleBoardCount > 0 || item.isActiveRecentSearch);
  const activeFilterChips = [
    filters.query.trim()
      ? {
          key: "query",
          label: `Search: ${filters.query.trim()}`
        }
      : null,
    filters.visibility
      ? {
          key: "visibility",
          label: `Visibility: ${filters.visibility}`
        }
      : null,
    filters.starStatus
      ? {
          key: "starStatus",
          label: `Star: ${filters.starStatus === "starred" ? "Starred" : "Not starred"}`
        }
      : null
  ].filter(Boolean);

  return (
    <section className="workspace-filters">
      <div className="workspace-filters__header">
        <div>
          <p className="eyebrow eyebrow--soft">Find Boards</p>
          <h3>Search and narrow the workspace board list.</h3>
        </div>
        <div className="workspace-filters__status">
          {isFiltering ? <span className="workspace-filters__pending">Updating results...</span> : null}
          {hasActiveFilters ? (
            <button type="button" className="secondary-button secondary-button--filters" onClick={onReset}>
              Clear Filters
            </button>
          ) : null}
        </div>
      </div>

      <div className="workspace-filters__grid">
        <label className="composer-field">
          <span>Search</span>
          <input
            ref={searchInputRef}
            type="text"
            list="workspace-board-search-suggestions"
            value={filters.query}
            onChange={(event) => onChange("query", event.target.value)}
            placeholder="Search by board name or description"
          />
          {searchSuggestions.length ? (
            <datalist id="workspace-board-search-suggestions">
              {searchSuggestions.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
          ) : null}
        </label>

        <label className="composer-field">
          <span>Visibility</span>
          <select
            className="composer-select--visibility"
            value={filters.visibility}
            style={getVisibilitySelectStyle(filters.visibility)}
            onChange={(event) => onChange("visibility", event.target.value)}
          >
            <option value="" style={getDefaultOptionStyle()}>
              All visibilities
            </option>
            {options.visibilities.map((option) => (
              <option key={option} value={option} style={getVisibilityOptionStyle(option)}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="composer-field">
          <span>Star</span>
          <select
            className="composer-select--star-status"
            value={filters.starStatus}
            style={getStarStatusSelectStyle(filters.starStatus)}
            onChange={(event) => onChange("starStatus", event.target.value)}
          >
            <option value="" style={getDefaultOptionStyle()}>
              All boards
            </option>
            {options.starStates.map((option) => (
              <option key={option} value={option} style={getStarStatusOptionStyle(option)}>
                {option === "starred" ? "Starred" : "Not starred"}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="workspace-filters__actions">
        <p className="workspace-filters__hint">
          Showing {visibleBoardCount} of {totalBoardCount} boards
        </p>
        <button type="button" className="secondary-button secondary-button--session" onClick={onCopyViewLink}>
          {copyViewLinkLabel}
        </button>
      </div>

      {activeFilterChips.length ? (
        <div className="workspace-filters__chips" aria-label="Active workspace filters">
          {activeFilterChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className="board-filter-chip board-filter-chip--neutral workspace-filter-chip"
              onClick={() => onChange(chip.key, "")}
            >
              <span>{chip.label}</span>
              <span>Clear</span>
            </button>
          ))}
        </div>
      ) : null}

      {recentSearches.length ? (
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
                      title={`Currently applied recent workspace search: ${appliedRecentSearch.search}. ${fullAppliedRecentSearchCountLabel}. Click to focus the workspace search.`}
                      aria-label={`Focus the workspace search for ${appliedRecentSearch.search}`}
                    >
                      Applied: {compactAppliedRecentSearch} ({appliedRecentSearchCountLabel})
                    </button>
                  </>
                ) : null}
                {emptyRecentSearches.length ? ` | ${emptyRecentSearches.length} empty` : ""} workspace
                {recentSearchItems.length === 1 ? " search" : " searches"} from this browser session.
              </p>
            </div>
            <div className="board-filters__recent-actions">
              {appliedRecentSearch?.visibleBoardCount === 1 && appliedRecentSearch.onlyBoardId ? (
                <Link
                  className="board-filters__recent-open"
                  to={`/boards/${appliedRecentSearch.onlyBoardId}`}
                  title={`Open the only matching board: ${
                    appliedRecentSearch.onlyBoardName || appliedRecentSearch.search
                  }`}
                >
                  Open Match
                </Link>
              ) : null}
              {appliedRecentSearch ? (
                <button
                  type="button"
                  className="board-filters__recent-clear"
                  onClick={onClearSearch}
                  title={`Clear applied recent workspace search: ${appliedRecentSearch.search}`}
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
              <button type="button" className="board-filters__recent-clear" onClick={onClearRecentSearches}>
                Clear
              </button>
            </div>
          </div>
          {visibleRecentSearches.length ? (
            <div className="board-filters__recent-chips">
              {visibleRecentSearches.map(({ search, isActiveRecentSearch, visibleBoardCount, onlyBoardName }) => {
              const countLabel = visibleBoardCount
                ? visibleBoardCount === 1 && onlyBoardName
                  ? `Only: ${onlyBoardName}`
                  : `${visibleBoardCount} board${visibleBoardCount === 1 ? "" : "s"}`
                : "No boards now";
              const recentSearchChipTitle = isActiveRecentSearch
                ? "This recent workspace search is active now. Click again to clear it."
                : "Reapply this recent workspace search.";

              return (
                <div key={search} className="board-filters__recent-item">
                  <button
                    type="button"
                    className={[
                      "board-filter-chip",
                      "board-filter-chip--neutral",
                      isActiveRecentSearch ? "board-filter-chip--recent-active" : ""
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => onApplyRecentSearch(search)}
                    aria-pressed={isActiveRecentSearch}
                    title={recentSearchChipTitle}
                  >
                    <span>{search}</span>
                    {isActiveRecentSearch ? (
                      <span className="board-filter-chip__status">Active</span>
                    ) : null}
                    <span>{countLabel}</span>
                  </button>
                  <button
                    type="button"
                    className="board-filters__recent-remove"
                    onClick={() => onRemoveRecentSearch(search)}
                    aria-label={
                      isActiveRecentSearch
                        ? `Remove active recent workspace search ${search} and clear it from the workspace`
                        : `Remove recent workspace search ${search}`
                    }
                    title={
                      isActiveRecentSearch
                        ? "Remove this recent workspace search and clear it from the workspace"
                        : "Remove this recent workspace search"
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
              All recent workspace searches are empty right now. Click Show Empty to review them.
            </p>
          )}
        </div>
      ) : null}
    </section>
  );
}

export default WorkspaceBoardFilters;
