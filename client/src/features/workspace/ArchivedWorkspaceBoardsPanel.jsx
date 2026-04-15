import { runAsyncAction } from "../../utils/runAsyncAction";

function ArchivedWorkspaceBoardsPanel({
  archivedBoards,
  deletingBoardId,
  onDeleteBoard,
  onRestoreBoard,
  restoringBoardId
}) {
  return (
    <section className="board-archive-panel workspace-archive-panel">
      <div className="board-archive-panel__header">
        <div>
          <p className="eyebrow">Board Archive</p>
          <h3>Archived boards</h3>
        </div>
        <span className="board-chip">{archivedBoards.length} archived</span>
      </div>

      <p className="board-archive-panel__copy">
        Archive boards to clear the active workspace while keeping the full board ready to restore later.
      </p>

      {archivedBoards.length ? (
        <div className="board-archive-list">
          {archivedBoards.map((board) => (
            <article key={board.id} className="board-archive-card">
              <div className="workspace-archive-card__stripe" style={{ background: board.theme }} />
              <div className="board-archive-card__top">
                <div>
                  <h4>{board.name}</h4>
                  <p>{board.description}</p>
                </div>
                <div className="board-archive-card__actions">
                  <button
                    type="button"
                    className="move-button"
                    onClick={() => runAsyncAction(() => onRestoreBoard(board))}
                    disabled={restoringBoardId === board.id || deletingBoardId === board.id}
                  >
                    {restoringBoardId === board.id ? "Restoring..." : "Restore"}
                  </button>
                  <button
                    type="button"
                    className="board-card__delete workspace-archive-card__delete"
                    onClick={() => runAsyncAction(() => onDeleteBoard(board))}
                    disabled={deletingBoardId === board.id || restoringBoardId === board.id}
                  >
                    {deletingBoardId === board.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
              <div className="board-archive-card__meta">
                <span className="tone-badge value-tone--blue">{board.visibility}</span>
                <span className="tone-badge value-tone--teal">
                  {board.listCount} list{board.listCount === 1 ? "" : "s"}
                </span>
                <span className="tone-badge value-tone--orange">
                  {board.cardCount} card{board.cardCount === 1 ? "" : "s"}
                </span>
                <span className="board-archive-card__time">{board.archivedAtLabel || "Recently archived"}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="board-empty-state board-empty-state--soft">
          <p className="eyebrow">Nothing Archived</p>
          <h3>No archived boards yet.</h3>
          <p>Archive a board from the workspace to move it out of the active board grid.</p>
        </div>
      )}
    </section>
  );
}

export default ArchivedWorkspaceBoardsPanel;
