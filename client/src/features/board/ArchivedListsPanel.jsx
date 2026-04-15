import { runAsyncAction } from "../../utils/runAsyncAction";

function ArchivedListsPanel({
  archivedLists,
  deletingListId,
  onDeleteList,
  onRestoreList,
  restoringListId
}) {
  return (
    <section className="board-archive-panel">
      <div className="board-archive-panel__header">
        <div>
          <p className="eyebrow">List Archive</p>
          <h3>Archived lists</h3>
        </div>
        <span className="board-chip">{archivedLists.length} archived</span>
      </div>

      <p className="board-archive-panel__copy">
        Archive whole lists when a phase is finished, then restore them later with all of their cards.
      </p>

      {archivedLists.length ? (
        <div className="board-archive-list">
          {archivedLists.map((list) => (
            <article key={list.id} className="board-archive-card">
              <div className="board-archive-card__top">
                <div>
                  <h4>{list.name}</h4>
                  <p>{list.cards.length} card{list.cards.length === 1 ? "" : "s"} stored in this list</p>
                </div>
                <div className="board-archive-card__actions">
                  <button
                    type="button"
                    className="move-button"
                    onClick={() => runAsyncAction(() => onRestoreList(list))}
                    disabled={restoringListId === list.id || deletingListId === list.id}
                  >
                    {restoringListId === list.id ? "Restoring..." : "Restore"}
                  </button>
                  <button
                    type="button"
                    className="board-card__delete workspace-archive-card__delete"
                    onClick={() => runAsyncAction(() => onDeleteList(list))}
                    disabled={deletingListId === list.id || restoringListId === list.id}
                  >
                    {deletingListId === list.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
              <div className="board-archive-card__meta">
                <span className="tone-badge value-tone--teal">{list.cards.length} cards</span>
                <span className="board-archive-card__time">{list.archivedAtLabel || "Recently archived"}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="board-empty-state board-empty-state--soft">
          <p className="eyebrow">Nothing Archived</p>
          <h3>No archived lists yet.</h3>
          <p>Archive a list from the list editor to move it out of the active board.</p>
        </div>
      )}
    </section>
  );
}

export default ArchivedListsPanel;
