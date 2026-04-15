import {
  getAssigneeToneClassName,
  getDueToneClassName,
  getPriorityToneClassName
} from "./dueAppearance";
import { runAsyncAction } from "../../utils/runAsyncAction";

function ArchivedCardsPanel({
  archivedCards,
  deletingCardId,
  onDeleteCard,
  onRestoreCard,
  restoringCardId
}) {
  return (
    <section className="board-archive-panel">
      <div className="board-archive-panel__header">
        <div>
          <p className="eyebrow">Archive</p>
          <h3>Archived cards</h3>
        </div>
        <span className="board-chip">{archivedCards.length} archived</span>
      </div>

      <p className="board-archive-panel__copy">
        Archive keeps finished or paused cards out of the main board while keeping them easy to restore.
      </p>

      {archivedCards.length ? (
        <div className="board-archive-list">
          {archivedCards.map((card) => (
            <article key={card.id} className="board-archive-card">
              <div className="board-archive-card__top">
                <div>
                  <h4>{card.title}</h4>
                  <p>Archived from {card.archivedFromListName}</p>
                </div>
                <div className="board-archive-card__actions">
                  <button
                    type="button"
                    className="move-button"
                    onClick={() => runAsyncAction(() => onRestoreCard(card))}
                    disabled={restoringCardId === card.id || deletingCardId === card.id}
                  >
                    {restoringCardId === card.id ? "Restoring..." : "Restore"}
                  </button>
                  <button
                    type="button"
                    className="board-card__delete workspace-archive-card__delete"
                    onClick={() => runAsyncAction(() => onDeleteCard(card))}
                    disabled={deletingCardId === card.id || restoringCardId === card.id}
                  >
                    {deletingCardId === card.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
              <div className="board-archive-card__meta">
                <span className={`tone-badge ${getAssigneeToneClassName(card.assignee)}`}>
                  {card.assignee || "Unassigned"}
                </span>
                <span className={`tone-badge ${getPriorityToneClassName(card.priority)}`}>{card.priority}</span>
                <span className={`tone-badge ${getDueToneClassName(card.dueLabel)}`}>{card.dueLabel}</span>
                <span className="board-archive-card__time">{card.archivedAtLabel || "Recently archived"}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="board-empty-state board-empty-state--soft">
          <p className="eyebrow">Nothing Archived</p>
          <h3>No archived cards yet.</h3>
          <p>Archive a card from the card editor to move it out of the active board.</p>
        </div>
      )}
    </section>
  );
}

export default ArchivedCardsPanel;
