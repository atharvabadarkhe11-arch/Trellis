import { useDeferredValue, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  archiveWorkspaceBoard,
  createWorkspaceBoard,
  duplicateWorkspaceBoard,
  deleteWorkspaceBoard,
  getWorkspaceOverview,
  restoreWorkspaceBoard,
  toggleWorkspaceBoardStar,
  updateWorkspaceBoard
} from "../api/workspace";
import AppShell from "../components/layout/AppShell";
import { clearAuthSession, getAuthSession } from "../features/auth/authSession";
import CreateBoardModal from "../features/workspace/CreateBoardModal";
import EditWorkspaceBoardModal from "../features/workspace/EditWorkspaceBoardModal";
import {
  defaultWorkspaceFilters,
  filterWorkspaceBoards,
  getWorkspaceFilterOptions,
  getWorkspaceRecentSearchPreviewStats,
  getWorkspaceSearchSuggestions,
  hasActiveWorkspaceFilters,
  normalizeWorkspaceFilters
} from "../features/workspace/filterWorkspaceBoards";
import WorkspaceOverview from "../features/workspace/WorkspaceOverview";

function getWorkspaceFiltersStorageKey(email) {
  return `workspace-filters:${String(email || "").toLowerCase()}`;
}

function getWorkspaceRecentSearchesStorageKey(email) {
  return `workspace-recent-searches:${String(email || "").toLowerCase()}`;
}

function getWorkspaceShowEmptyRecentSearchesStorageKey(email) {
  return `workspace-show-empty-recent-searches:${String(email || "").toLowerCase()}`;
}

function getStoredWorkspaceFilters(storageKey) {
  try {
    const parsedValue = JSON.parse(window.sessionStorage.getItem(storageKey) || "{}");

    return normalizeWorkspaceFilters(parsedValue);
  } catch {
    return defaultWorkspaceFilters;
  }
}

function getStoredRecentWorkspaceSearches(storageKey) {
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

function getNextRecentWorkspaceSearches(currentSearches, query) {
  const trimmedQuery = String(query || "").trim();

  if (trimmedQuery.length < 2) {
    return currentSearches;
  }

  return [
    trimmedQuery,
    ...currentSearches.filter((item) => item.toLowerCase() !== trimmedQuery.toLowerCase())
  ].slice(0, 6);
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

function getWorkspaceFiltersFromSearchParams(searchParams) {
  return normalizeWorkspaceFilters({
    query: searchParams.get("q") || "",
    visibility: searchParams.get("visibility") || "",
    starStatus: searchParams.get("star") || ""
  });
}

function hasWorkspaceSearchParams(searchParams) {
  return Boolean(
    (searchParams.get("q") || "").trim() ||
      (searchParams.get("visibility") || "").trim() ||
      (searchParams.get("star") || "").trim()
  );
}

function buildWorkspaceSearchParams(filters) {
  const normalizedFilters = normalizeWorkspaceFilters(filters);
  const nextSearchParams = new URLSearchParams();

  if (normalizedFilters.query.trim()) {
    nextSearchParams.set("q", normalizedFilters.query.trim());
  }

  if (normalizedFilters.visibility) {
    nextSearchParams.set("visibility", normalizedFilters.visibility);
  }

  if (normalizedFilters.starStatus) {
    nextSearchParams.set("star", normalizedFilters.starStatus);
  }

  return nextSearchParams;
}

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

function WorkspacePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [creatingBoard, setCreatingBoard] = useState(false);
  const [editingBoard, setEditingBoard] = useState(null);
  const [archivingBoardId, setArchivingBoardId] = useState("");
  const [editingBoardId, setEditingBoardId] = useState("");
  const [duplicatingBoardId, setDuplicatingBoardId] = useState("");
  const [deletingBoardId, setDeletingBoardId] = useState("");
  const [restoringBoardId, setRestoringBoardId] = useState("");
  const [starringBoardId, setStarringBoardId] = useState("");
  const [copyViewLinkLabel, setCopyViewLinkLabel] = useState("Copy View Link");
  const [filters, setFilters] = useState(defaultWorkspaceFilters);
  const [recentSearches, setRecentSearches] = useState([]);
  const [showEmptyRecentSearches, setShowEmptyRecentSearches] = useState(true);
  const [hasResolvedWorkspaceFilters, setHasResolvedWorkspaceFilters] = useState(false);
  const [isCreateBoardOpen, setIsCreateBoardOpen] = useState(false);
  const [session, setSession] = useState(null);
  const workspaceSearchInputRef = useRef(null);
  const copyViewLinkTimeoutRef = useRef(null);
  const [workspaceState, setWorkspaceState] = useState({
    status: "loading",
    message: "Checking your session before loading the workspace...",
    workspace: null
  });
  const deferredQuery = useDeferredValue(filters.query);
  const activeFilters = {
    ...filters,
    query: deferredQuery
  };
  const visibleBoards = filterWorkspaceBoards(workspaceState.workspace?.boards || [], activeFilters);
  const filterOptions = getWorkspaceFilterOptions(workspaceState.workspace?.boards || []);
  const searchSuggestions = getWorkspaceSearchSuggestions(workspaceState.workspace?.boards || []);
  const recentSearchPreviewStats = getWorkspaceRecentSearchPreviewStats(
    workspaceState.workspace?.boards || [],
    recentSearches,
    filters
  );
  const starredBoardCount = workspaceState.workspace?.boards?.filter((board) => board.isStarred).length || 0;
  const archivedBoardCount = workspaceState.workspace?.archivedBoards?.length || 0;
  const boardWithDueSoonCount =
    workspaceState.workspace?.boards?.filter((board) => (board.progress?.dueSoonCount || 0) > 0).length || 0;
  const latestWorkspaceActivity =
    workspaceState.workspace?.recentActivity?.[0]?.title ||
    "Create a board, invite your team, and the dashboard will start filling in here.";
  const hasActiveFilters = hasActiveWorkspaceFilters(filters);
  const isFiltering = filters.query !== deferredQuery;
  const recentSearchesStorageKey = session?.user?.email
    ? getWorkspaceRecentSearchesStorageKey(session.user.email)
    : "";
  const showEmptyRecentSearchesStorageKey = session?.user?.email
    ? getWorkspaceShowEmptyRecentSearchesStorageKey(session.user.email)
    : "";

  useEffect(() => {
    const existingSession = getAuthSession();
    const urlFilters = getWorkspaceFiltersFromSearchParams(searchParams);
    const storedFilters = existingSession?.user?.email
      ? getStoredWorkspaceFilters(getWorkspaceFiltersStorageKey(existingSession.user.email))
      : defaultWorkspaceFilters;

    setSession(existingSession);
    setFilters(hasWorkspaceSearchParams(searchParams) ? urlFilters : storedFilters);
    setHasResolvedWorkspaceFilters(true);

    if (!existingSession?.token) {
      setWorkspaceState({
        status: "unauthorized",
        message: "You need to sign in or register before opening the workspace.",
        workspace: null
      });
      return;
    }

    async function loadWorkspace() {
      const flashMessage = window.sessionStorage.getItem("workspaceFlashMessage");

      if (flashMessage) {
        window.sessionStorage.removeItem("workspaceFlashMessage");
      }

      setWorkspaceState({
        status: "loading",
        message: "Loading workspace overview from the backend...",
        workspace: null
      });

      try {
        const data = await getWorkspaceOverview(existingSession.token);

        setWorkspaceState({
          status: "success",
          message: flashMessage || data.message,
          workspace: data.workspace
        });
      } catch (error) {
        setWorkspaceState({
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "The workspace could not be loaded.",
          workspace: null
        });
      }
    }

    loadWorkspace();
  }, []);

  useEffect(() => {
    if (!hasResolvedWorkspaceFilters || !session?.user?.email) {
      return;
    }

    window.sessionStorage.setItem(
      getWorkspaceFiltersStorageKey(session.user.email),
      JSON.stringify(normalizeWorkspaceFilters(filters))
    );
  }, [filters, hasResolvedWorkspaceFilters, session]);

  useEffect(() => {
    if (!recentSearchesStorageKey) {
      setRecentSearches([]);
      return;
    }

    setRecentSearches(getStoredRecentWorkspaceSearches(recentSearchesStorageKey));
  }, [recentSearchesStorageKey]);

  useEffect(() => {
    if (!showEmptyRecentSearchesStorageKey) {
      setShowEmptyRecentSearches(true);
      return;
    }

    setShowEmptyRecentSearches(
      getStoredSessionToggle(showEmptyRecentSearchesStorageKey, true)
    );
  }, [showEmptyRecentSearchesStorageKey]);

  useEffect(() => {
    if (!hasResolvedWorkspaceFilters) {
      return;
    }

    const nextSearchParams = buildWorkspaceSearchParams(filters);
    const currentSearchString = searchParams.toString();
    const nextSearchString = nextSearchParams.toString();

    if (currentSearchString === nextSearchString) {
      return;
    }

    setSearchParams(nextSearchParams, { replace: true });
  }, [filters, hasResolvedWorkspaceFilters, searchParams, setSearchParams]);

  useEffect(() => {
    if (!recentSearchesStorageKey) {
      return undefined;
    }

    const trimmedQuery = filters.query.trim();

    if (trimmedQuery.length < 2) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setRecentSearches((current) => {
        const next = getNextRecentWorkspaceSearches(current, trimmedQuery);

        if (next.length) {
          window.sessionStorage.setItem(recentSearchesStorageKey, JSON.stringify(next));
        }

        return next;
      });
    }, 420);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [filters.query, recentSearchesStorageKey]);

  useEffect(() => {
    if (!showEmptyRecentSearchesStorageKey) {
      return;
    }

    if (showEmptyRecentSearches) {
      window.sessionStorage.removeItem(showEmptyRecentSearchesStorageKey);
      return;
    }

    window.sessionStorage.setItem(showEmptyRecentSearchesStorageKey, "false");
  }, [showEmptyRecentSearches, showEmptyRecentSearchesStorageKey]);

  useEffect(
    () => () => {
      if (copyViewLinkTimeoutRef.current) {
        window.clearTimeout(copyViewLinkTimeoutRef.current);
      }
    },
    []
  );

  function handleStartCreateBoard() {
    setIsCreateBoardOpen(true);
  }

  function handleCloseCreateBoard() {
    setIsCreateBoardOpen(false);
    setCreatingBoard(false);
  }

  function handleStartEditBoard(board) {
    setEditingBoard(board);
  }

  function handleCloseEditBoard() {
    if (editingBoardId) {
      return;
    }

    setEditingBoard(null);
  }

  function handleClearSession() {
    if (copyViewLinkTimeoutRef.current) {
      window.clearTimeout(copyViewLinkTimeoutRef.current);
      copyViewLinkTimeoutRef.current = null;
    }

    if (session?.user?.email) {
      window.sessionStorage.removeItem(getWorkspaceFiltersStorageKey(session.user.email));
      window.sessionStorage.removeItem(getWorkspaceRecentSearchesStorageKey(session.user.email));
      window.sessionStorage.removeItem(getWorkspaceShowEmptyRecentSearchesStorageKey(session.user.email));
    }

    clearAuthSession();
    setArchivingBoardId("");
    setCreatingBoard(false);
    setEditingBoard(null);
    setEditingBoardId("");
    setIsCreateBoardOpen(false);
    setRestoringBoardId("");
    setStarringBoardId("");
    setSession(null);
    setCopyViewLinkLabel("Copy View Link");
    setFilters(defaultWorkspaceFilters);
    setRecentSearches([]);
    setShowEmptyRecentSearches(true);
    setWorkspaceState({
      status: "unauthorized",
      message: "Session cleared. Sign in again to load the workspace.",
      workspace: null
    });
  }

  function handleFilterChange(name, value) {
    setFilters((current) => ({
      ...current,
      [name]: value
    }));
  }

  function handleResetFilters() {
    setFilters(defaultWorkspaceFilters);
  }

  function handleClearSearch() {
    const trimmedQuery = filters.query.trim();

    if (!trimmedQuery) {
      return;
    }

    setFilters((current) => ({
      ...current,
      query: ""
    }));
    setWorkspaceState((current) => ({
      ...current,
      status: "success",
      message: `Cleared workspace search: ${trimmedQuery}.`
    }));
  }

  function handleFocusSearchInput() {
    const activeQuery = filters.query.trim();

    window.setTimeout(() => {
      workspaceSearchInputRef.current?.focus();
      workspaceSearchInputRef.current?.select();
    }, 0);

    setWorkspaceState((current) => ({
      ...current,
      status: "success",
      message: activeQuery
        ? `Focused the workspace search for: ${activeQuery}.`
        : "Focused the workspace search."
    }));
  }

  function handleApplyRecentSearch(query) {
    const isAlreadyActive = filters.query.trim().toLowerCase() === query.trim().toLowerCase();

    if (isAlreadyActive) {
      setFilters((current) => ({
        ...current,
        query: ""
      }));
      setWorkspaceState((current) => ({
        ...current,
        status: "success",
        message: `Cleared active recent workspace search: ${query}.`
      }));
      return;
    }

    setFilters((current) => ({
      ...current,
      query
    }));
    setWorkspaceState((current) => ({
      ...current,
      status: "success",
      message: `Reapplied recent workspace search: ${query}.`
    }));
  }

  function handleClearRecentSearches() {
    setRecentSearches([]);

    if (recentSearchesStorageKey) {
      window.sessionStorage.removeItem(recentSearchesStorageKey);
    }

    setWorkspaceState((current) => ({
      ...current,
      status: "success",
      message: "Cleared recent workspace searches."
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

      if (recentSearchesStorageKey) {
        if (next.length) {
          window.sessionStorage.setItem(recentSearchesStorageKey, JSON.stringify(next));
        } else {
          window.sessionStorage.removeItem(recentSearchesStorageKey);
        }
      }

      return next;
    });

    setWorkspaceState((current) => ({
      ...current,
      status: "success",
      message: `Removed ${removableQueries.length} empty recent workspace search${
        removableQueries.length === 1 ? "" : "es"
      }.`
    }));
  }

  function handleRemoveRecentSearch(query) {
    const isActiveRecentSearch = filters.query.trim().toLowerCase() === query.trim().toLowerCase();

    setRecentSearches((current) => {
      const next = current.filter((item) => item.toLowerCase() !== query.toLowerCase());

      if (recentSearchesStorageKey) {
        if (next.length) {
          window.sessionStorage.setItem(recentSearchesStorageKey, JSON.stringify(next));
        } else {
          window.sessionStorage.removeItem(recentSearchesStorageKey);
        }
      }

      return next;
    });

    if (isActiveRecentSearch) {
      setFilters((current) => ({
        ...current,
        query: ""
      }));
    }

    setWorkspaceState((current) => ({
      ...current,
      status: "success",
      message: isActiveRecentSearch
        ? `Removed active recent workspace search and cleared it: ${query}.`
        : `Removed recent workspace search: ${query}.`
    }));
  }

  function handleToggleShowEmptyRecentSearches() {
    const nextValue = !showEmptyRecentSearches;
    setShowEmptyRecentSearches(nextValue);
    setWorkspaceState((current) => ({
      ...current,
      status: "success",
      message: nextValue
        ? "Showing empty recent workspace searches again."
        : "Hid empty recent workspace searches."
    }));
  }

  async function handleCopyViewLink() {
    try {
      await copyTextToClipboard(window.location.href);

      if (copyViewLinkTimeoutRef.current) {
        window.clearTimeout(copyViewLinkTimeoutRef.current);
      }

      setCopyViewLinkLabel("View Link Copied");
      setWorkspaceState((current) => ({
        ...current,
        status: "success",
        message: "Copied the current workspace view link."
      }));

      copyViewLinkTimeoutRef.current = window.setTimeout(() => {
        setCopyViewLinkLabel("Copy View Link");
        copyViewLinkTimeoutRef.current = null;
      }, 2200);
    } catch (error) {
      setWorkspaceState((current) => ({
        ...current,
        status: "error",
        message:
          error instanceof Error ? error.message : "The workspace view link could not be copied."
      }));
    }
  }

  async function handleCreateBoard(payload) {
    if (!session?.token) {
      throw new Error("You need to sign in before creating a board.");
    }

    setCreatingBoard(true);

    try {
      const data = await createWorkspaceBoard(payload, session.token);

      setWorkspaceState({
        status: "success",
        message: data.message,
        workspace: data.workspace
      });
      setFilters(defaultWorkspaceFilters);
      setIsCreateBoardOpen(false);
      return data.board;
    } catch (error) {
      setWorkspaceState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Board creation failed."
      }));

      throw error;
    } finally {
      setCreatingBoard(false);
    }
  }

  async function handleEditBoard(payload) {
    if (!session?.token || !editingBoard) {
      throw new Error("You need to sign in before editing a board.");
    }

    setEditingBoardId(editingBoard.id);

    try {
      const data = await updateWorkspaceBoard(editingBoard.id, payload, session.token);

      setWorkspaceState({
        status: "success",
        message: data.message,
        workspace: data.workspace
      });
      setEditingBoard(null);
      return data.board;
    } catch (error) {
      setWorkspaceState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Board update failed."
      }));

      throw error;
    } finally {
      setEditingBoardId("");
    }
  }

  async function handleDeleteBoard(board) {
    if (!session?.token) {
      throw new Error("You need to sign in before deleting a board.");
    }

    const isConfirmed = window.confirm(
      board.isArchived
        ? `Delete archived board "${board.name}" permanently? This cannot be undone.`
        : `Delete "${board.name}" from the workspace?`
    );

    if (!isConfirmed) {
      return null;
    }

    setDeletingBoardId(board.id);

    try {
      const data = await deleteWorkspaceBoard(board.id, session.token);

      setWorkspaceState({
        status: "success",
        message: data.message,
        workspace: data.workspace
      });
      setFilters(defaultWorkspaceFilters);
      return data.board;
    } catch (error) {
      setWorkspaceState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Board delete failed."
      }));

      throw error;
    } finally {
      setDeletingBoardId("");
    }
  }

  async function handleArchiveBoard(board) {
    if (!session?.token) {
      throw new Error("You need to sign in before archiving a board.");
    }

    const isConfirmed = window.confirm(
      `Archive "${board.name}" from the active workspace? You can restore it later.`
    );

    if (!isConfirmed) {
      return null;
    }

    setArchivingBoardId(board.id);

    try {
      const data = await archiveWorkspaceBoard(board.id, session.token);

      setWorkspaceState({
        status: "success",
        message: data.message,
        workspace: data.workspace
      });
      return data.board;
    } catch (error) {
      setWorkspaceState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Board archive failed."
      }));

      throw error;
    } finally {
      setArchivingBoardId("");
    }
  }

  async function handleRestoreBoard(board) {
    if (!session?.token) {
      throw new Error("You need to sign in before restoring a board.");
    }

    setRestoringBoardId(board.id);

    try {
      const data = await restoreWorkspaceBoard(board.id, session.token);

      setWorkspaceState({
        status: "success",
        message: data.message,
        workspace: data.workspace
      });
      return data.board;
    } catch (error) {
      setWorkspaceState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Board restore failed."
      }));

      throw error;
    } finally {
      setRestoringBoardId("");
    }
  }

  async function handleToggleBoardStar(board) {
    if (!session?.token) {
      throw new Error("You need to sign in before starring a board.");
    }

    setStarringBoardId(board.id);

    try {
      const data = await toggleWorkspaceBoardStar(board.id, session.token);

      setWorkspaceState({
        status: "success",
        message: data.message,
        workspace: data.workspace
      });
      return data.board;
    } catch (error) {
      setWorkspaceState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Board star update failed."
      }));

      throw error;
    } finally {
      setStarringBoardId("");
    }
  }

  async function handleDuplicateBoard(board) {
    if (!session?.token) {
      throw new Error("You need to sign in before duplicating a board.");
    }

    setDuplicatingBoardId(board.id);

    try {
      const data = await duplicateWorkspaceBoard(board.id, session.token);

      setWorkspaceState({
        status: "success",
        message: data.message,
        workspace: data.workspace
      });
      return data.board;
    } catch (error) {
      setWorkspaceState((current) => ({
        ...current,
        status: "error",
        message: error instanceof Error ? error.message : "Board duplicate failed."
      }));

      throw error;
    } finally {
      setDuplicatingBoardId("");
    }
  }

  return (
    <AppShell contentClassName="page-shell__content--fluid workspace-page">
      <section className="hero-card hero-card--dashboard">
        <div className="hero-card__dashboard-copy">
          <div className="hero-card__dashboard-header">
            <div>
              <p className="eyebrow">Workspace Dashboard</p>
              <h1>Keep your boards, search tools, and team activity in one vivid command center.</h1>
            </div>
            {session ? <span className="hero-card__welcome">Welcome back, {session.user.name}</span> : null}
          </div>
          <p className="hero-card__text">
            Jump between boards, create new spaces, track progress, and keep recent activity close
            without losing your place. The dashboard is built to feel faster, clearer, and more
            colorful at a glance.
          </p>
          <div className="hero-card__metrics">
            <article className="hero-card__metric">
              <span>Starred</span>
              <strong>{starredBoardCount}</strong>
              <p>boards pinned for fast access</p>
            </article>
            <article className="hero-card__metric">
              <span>Archived</span>
              <strong>{archivedBoardCount}</strong>
              <p>boards stored away but ready to restore</p>
            </article>
            <article className="hero-card__metric">
              <span>Due Soon</span>
              <strong>{boardWithDueSoonCount}</strong>
              <p>boards currently carrying time-sensitive work</p>
            </article>
          </div>
          <div className="hero-card__actions">
            <Link className="primary-button primary-button--link primary-button--home" to="/">
              Back to Home
            </Link>
            <Link className="primary-button primary-button--link primary-button--login" to="/login">
              Switch Account
            </Link>
            <button
              type="button"
              className="primary-button primary-button--create-board"
              onClick={handleStartCreateBoard}
            >
              Create Board
            </button>
            <Link className="primary-button primary-button--link primary-button--open-board" to="/boards/board_001">
              Open Sample Board
            </Link>
          </div>
        </div>
        <aside className="hero-card__aside">
          <p className="hero-card__aside-label">Latest workspace signal</p>
          <strong>{latestWorkspaceActivity}</strong>
          <p>
            Use recent searches, board filters, and archive controls to keep the dashboard tidy
            while still staying close to what changed most recently.
          </p>
          <div className="hero-card__aside-chips">
            <span>Recent searches</span>
            <span>Activity feed</span>
            <span>Board progress</span>
          </div>
        </aside>
      </section>

      <section className="status-card">
        <div className="status-card__header">
          <div>
            <p className="eyebrow">Dashboard Status</p>
            <h2>Workspace request state</h2>
          </div>
          <span className={`status-badge status-badge--${workspaceState.status}`}>
            {workspaceState.status === "loading" && "Loading"}
            {workspaceState.status === "success" && "Ready"}
            {workspaceState.status === "error" && "Error"}
            {workspaceState.status === "unauthorized" && "Locked"}
          </span>
        </div>

        <p className="status-card__message">{workspaceState.message}</p>

        {session ? (
          <div className="session-actions">
            <p className="status-card__meta">Signed in as {session.user.email}</p>
            <button type="button" className="secondary-button secondary-button--session" onClick={handleClearSession}>
              Clear Session
            </button>
          </div>
        ) : null}
      </section>

      {workspaceState.workspace ? (
        <WorkspaceOverview
          archivedBoards={workspaceState.workspace.archivedBoards || []}
          archivingBoardId={archivingBoardId}
          deletingBoardId={deletingBoardId}
          editingBoardId={editingBoardId}
          duplicatingBoardId={duplicatingBoardId}
          filters={filters}
          filterOptions={filterOptions}
          hasActiveFilters={hasActiveFilters}
          isFiltering={isFiltering}
          recentSearches={recentSearches}
          recentSearchPreviewStats={recentSearchPreviewStats}
          searchInputRef={workspaceSearchInputRef}
          showEmptyRecentSearches={showEmptyRecentSearches}
          searchSuggestions={searchSuggestions}
          copyViewLinkLabel={copyViewLinkLabel}
          onApplyRecentSearch={handleApplyRecentSearch}
          onArchiveBoard={handleArchiveBoard}
          onClearSearch={handleClearSearch}
          onClearEmptyRecentSearches={handleClearEmptyRecentSearches}
          onClearRecentSearches={handleClearRecentSearches}
          onCopyViewLink={handleCopyViewLink}
          onDeleteBoard={handleDeleteBoard}
          onDuplicateBoard={handleDuplicateBoard}
          onFilterChange={handleFilterChange}
          onFocusSearchInput={handleFocusSearchInput}
          onRemoveRecentSearch={handleRemoveRecentSearch}
          onResetFilters={handleResetFilters}
          onToggleShowEmptyRecentSearches={handleToggleShowEmptyRecentSearches}
          onRestoreBoard={handleRestoreBoard}
          onStartEditBoard={handleStartEditBoard}
          onStartCreateBoard={handleStartCreateBoard}
          onToggleBoardStar={handleToggleBoardStar}
          restoringBoardId={restoringBoardId}
          starringBoardId={starringBoardId}
          totalBoardCount={workspaceState.workspace.boards.length}
          visibleBoards={visibleBoards}
          workspace={workspaceState.workspace}
        />
      ) : null}

      <CreateBoardModal
        isOpen={isCreateBoardOpen}
        isSaving={creatingBoard}
        onClose={handleCloseCreateBoard}
        onCreate={handleCreateBoard}
      />
      <EditWorkspaceBoardModal
        board={editingBoard}
        isOpen={Boolean(editingBoard)}
        isSaving={Boolean(editingBoardId)}
        onClose={handleCloseEditBoard}
        onSave={handleEditBoard}
      />
    </AppShell>
  );
}

export default WorkspacePage;
