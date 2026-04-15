import { Link } from "react-router-dom";
import ArchivedWorkspaceBoardsPanel from "./ArchivedWorkspaceBoardsPanel";
import WorkspaceBoardFilters from "./WorkspaceBoardFilters";
import { runAsyncAction } from "../../utils/runAsyncAction";

function WorkspaceOverview({
  archivedBoards,
  archivingBoardId,
  copyViewLinkLabel,
  deletingBoardId,
  editingBoardId,
  duplicatingBoardId,
  filters,
  filterOptions,
  hasActiveFilters,
  isFiltering,
  recentSearches,
  recentSearchPreviewStats,
  searchInputRef,
  showEmptyRecentSearches,
  searchSuggestions,
  onApplyRecentSearch,
  onArchiveBoard,
  onClearSearch,
  onClearEmptyRecentSearches,
  onClearRecentSearches,
  onCopyViewLink,
  onDeleteBoard,
  onDuplicateBoard,
  onFilterChange,
  onFocusSearchInput,
  onRemoveRecentSearch,
  onResetFilters,
  onToggleShowEmptyRecentSearches,
  onRestoreBoard,
  onStartEditBoard,
  onStartCreateBoard,
  onToggleBoardStar,
  restoringBoardId,
  starringBoardId,
  totalBoardCount,
  visibleBoards,
  workspace
}) {
  const starredBoardsCount = workspace.boards.filter((board) => board.isStarred).length;
  const dueSoonBoardsCount = workspace.boards.filter((board) => (board.progress?.dueSoonCount || 0) > 0).length;

  return (
    <div className="workspace-grid">
      <section className="workspace-panel workspace-panel--workspace">
        <div className="workspace-panel__header">
          <div>
            <p className="eyebrow">Workspace</p>
            <h2>{workspace.name}</h2>
          </div>
          <span className="status-badge status-badge--success">{workspace.visibility}</span>
        </div>
        <p className="workspace-panel__copy">{workspace.description}</p>

        <div className="workspace-panel__spotlights">
          <article className="workspace-spotlight">
            <span>Starred boards</span>
            <strong>{starredBoardsCount}</strong>
            <p>Saved on top for the work you revisit most often.</p>
          </article>
          <article className="workspace-spotlight">
            <span>Due-soon boards</span>
            <strong>{dueSoonBoardsCount}</strong>
            <p>Boards with active time pressure that need quick attention.</p>
          </article>
          <article className="workspace-spotlight">
            <span>Recent activity</span>
            <strong>{workspace.recentActivity.length}</strong>
            <p>Fresh updates ready in the side rail while you browse boards.</p>
          </article>
        </div>

        <div className="stat-grid">
          <article className="stat-card">
            <span className="stat-card__label">Boards</span>
            <strong>{workspace.stats.boards}</strong>
          </article>
          <article className="stat-card">
            <span className="stat-card__label">Members</span>
            <strong>{workspace.stats.members}</strong>
          </article>
          <article className="stat-card">
            <span className="stat-card__label">Open Cards</span>
            <strong>{workspace.stats.openCards}</strong>
          </article>
        </div>
      </section>

      <section className="workspace-panel workspace-panel--activity">
        <div className="workspace-panel__header">
          <div>
            <p className="eyebrow">Next Up</p>
            <h2>Recent activity</h2>
          </div>
        </div>
        <ul className="activity-list">
          {workspace.recentActivity.map((item) => (
            <li key={item.id} className="activity-list__item">
              <div className="activity-list__meta">
                <span className="activity-list__board">{item.boardName}</span>
                <span>{item.timeLabel}</span>
              </div>
              <strong>{item.title}</strong>
            </li>
          ))}
        </ul>
      </section>

      <section className="workspace-panel workspace-panel--boards">
        <div className="workspace-panel__header">
          <div>
            <p className="eyebrow">Boards</p>
            <h2>Your boards</h2>
          </div>
          <button type="button" className="primary-button primary-button--create-board" onClick={onStartCreateBoard}>
            Create Board
          </button>
        </div>

        <WorkspaceBoardFilters
          copyViewLinkLabel={copyViewLinkLabel}
          filters={filters}
          hasActiveFilters={hasActiveFilters}
          isFiltering={isFiltering}
          recentSearches={recentSearches}
          recentSearchPreviewStats={recentSearchPreviewStats}
          searchInputRef={searchInputRef}
          showEmptyRecentSearches={showEmptyRecentSearches}
          searchSuggestions={searchSuggestions}
          onApplyRecentSearch={onApplyRecentSearch}
          onChange={onFilterChange}
          onClearSearch={onClearSearch}
          onClearEmptyRecentSearches={onClearEmptyRecentSearches}
          onClearRecentSearches={onClearRecentSearches}
          onCopyViewLink={onCopyViewLink}
          onFocusSearchInput={onFocusSearchInput}
          onRemoveRecentSearch={onRemoveRecentSearch}
          onReset={onResetFilters}
          onToggleShowEmptyRecentSearches={onToggleShowEmptyRecentSearches}
          options={filterOptions}
          totalBoardCount={totalBoardCount}
          visibleBoardCount={visibleBoards.length}
        />

        {visibleBoards.length ? (
          <div className="board-grid">
            {visibleBoards.map((board) => (
              <article key={board.id} className="board-card">
                <div className="board-card__stripe" style={{ background: board.theme }} />
                <div className="board-card__body">
                  <div className="board-card__title-row">
                    <div className="board-card__title-stack">
                      <span className="board-card__visibility-pill">{board.visibility}</span>
                      <h3>{board.name}</h3>
                    </div>
                    <button
                      type="button"
                      className={
                        board.isStarred
                          ? "board-card__star board-card__star--active"
                          : "board-card__star"
                      }
                      onClick={() => runAsyncAction(() => onToggleBoardStar(board))}
                      disabled={
                        starringBoardId === board.id ||
                        editingBoardId === board.id ||
                        duplicatingBoardId === board.id ||
                        archivingBoardId === board.id ||
                        deletingBoardId === board.id
                      }
                    >
                      {starringBoardId === board.id ? "Saving..." : board.isStarred ? "Starred" : "Star"}
                    </button>
                  </div>
                  <p>{board.description}</p>
                  <div className="board-card__progress">
                    <div className="board-card__progress-bar">
                      <span
                        style={{
                          width: `${Math.max(Math.min(board.progress?.completedCards || 0, 100), 0)}%`,
                          background: board.theme
                        }}
                      />
                    </div>
                    <div className="board-card__progress-meta">
                      <strong>{board.progress?.completedCards || 0}% complete</strong>
                      <span>{board.progress?.doneCount || 0} done</span>
                      <span>{board.progress?.dueSoonCount || 0} due soon</span>
                    </div>
                  </div>
                  <div className="board-card__meta">
                    {board.isStarred ? <span>Starred</span> : null}
                    <span>{board.listCount} lists</span>
                    <span>{board.cardCount} cards</span>
                  </div>
                  <div className="board-card__actions">
                    <Link
                      className="primary-button primary-button--link primary-button--open-board board-card__action-link"
                      to={`/boards/${board.id}`}
                    >
                      Open Board
                    </Link>
                    <button
                      type="button"
                      className="move-button board-card__edit"
                      onClick={() => onStartEditBoard(board)}
                      disabled={
                        editingBoardId === board.id ||
                        starringBoardId === board.id ||
                        duplicatingBoardId === board.id ||
                        archivingBoardId === board.id ||
                        deletingBoardId === board.id
                      }
                    >
                      {editingBoardId === board.id ? "Saving..." : "Edit"}
                    </button>
                    <button
                      type="button"
                      className="move-button board-card__duplicate board-card__duplicate--color"
                      onClick={() => runAsyncAction(() => onDuplicateBoard(board))}
                      disabled={
                        starringBoardId === board.id ||
                        duplicatingBoardId === board.id ||
                        archivingBoardId === board.id ||
                        deletingBoardId === board.id ||
                        editingBoardId === board.id
                      }
                    >
                      {duplicatingBoardId === board.id ? "Duplicating..." : "Duplicate"}
                    </button>
                    <button
                      type="button"
                      className="move-button board-card__archive board-card__archive--color"
                      onClick={() => runAsyncAction(() => onArchiveBoard(board))}
                      disabled={
                        starringBoardId === board.id ||
                        archivingBoardId === board.id ||
                        deletingBoardId === board.id ||
                        duplicatingBoardId === board.id ||
                        editingBoardId === board.id
                      }
                    >
                      {archivingBoardId === board.id ? "Archiving..." : "Archive"}
                    </button>
                    <button
                      type="button"
                      className="board-card__delete"
                      onClick={() => runAsyncAction(() => onDeleteBoard(board))}
                      disabled={
                        starringBoardId === board.id ||
                        archivingBoardId === board.id ||
                        deletingBoardId === board.id ||
                        duplicatingBoardId === board.id ||
                        editingBoardId === board.id
                      }
                    >
                      {deletingBoardId === board.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : hasActiveFilters ? (
          <section className="board-empty-state">
            <p className="eyebrow">No Matches</p>
            <h3>No boards match the current workspace filters.</h3>
            <p>Try a broader search or clear the filters to bring the full board list back.</p>
            <button type="button" className="secondary-button secondary-button--filters" onClick={onResetFilters}>
              Clear Filters
            </button>
          </section>
        ) : (
          <section className="board-empty-state">
            <p className="eyebrow">No Boards</p>
            <h3>No boards in this workspace yet.</h3>
            <p>Create a new board to start adding your own lists, cards, and workflow.</p>
            <button type="button" className="primary-button primary-button--create-board" onClick={onStartCreateBoard}>
              Create Board
            </button>
          </section>
        )}

        <ArchivedWorkspaceBoardsPanel
          archivedBoards={archivedBoards}
          deletingBoardId={deletingBoardId}
          onDeleteBoard={onDeleteBoard}
          onRestoreBoard={onRestoreBoard}
          restoringBoardId={restoringBoardId}
        />
      </section>
    </div>
  );
}

export default WorkspaceOverview;
