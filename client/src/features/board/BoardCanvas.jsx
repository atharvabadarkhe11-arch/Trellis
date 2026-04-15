import { Fragment, useState } from "react";
import AddBoardMemberComposer from "./AddBoardMemberComposer";
import ArchivedCardsPanel from "./ArchivedCardsPanel";
import ArchivedListsPanel from "./ArchivedListsPanel";
import BoardMemberList from "./BoardMemberList";
import CardMoveActions from "./CardMoveActions";
import CreateCardComposer from "./CreateCardComposer";
import CreateListComposer from "./CreateListComposer";
import { runAsyncAction } from "../../utils/runAsyncAction";
import {
  getAssigneeToneClassName,
  getDueToneClassName,
  getLabelToneClassName,
  getPriorityToneClassName
} from "./dueAppearance";

function BoardCanvas({
  assigneeSuggestions,
  addingMember,
  board,
  collapsedListIds,
  deletingCardId,
  deletingBoard,
  deletingListId,
  defaultAssignee,
  isArchivingBoard,
  isDuplicatingBoard,
  isStarringBoard,
  onAddMember,
  onArchiveBoard,
  onDeleteBoard,
  onDuplicateBoard,
  onRemoveMember,
  onStartEditBoard,
  onToggleListCollapse,
  onToggleBoardStar,
  hasActiveFilters,
  onCreateCard,
  onCreateList,
  onDeleteArchivedCard,
  onDeleteArchivedList,
  onDropCard,
  onDropList,
  onRestoreCard,
  onRestoreList,
  onMoveCard,
  onReorderCard,
  onReorderList,
  onResetFilters,
  searchQuery,
  onStartEditCard,
  onStartEditList,
  movingCardId,
  movingListId,
  removingMemberId,
  restoringCardId,
  restoringListId
}) {
  const [dragState, setDragState] = useState({
    cardId: "",
    sourceListId: "",
    targetListId: "",
    targetCardId: ""
  });
  const [listDragState, setListDragState] = useState({
    listId: "",
    targetListId: ""
  });

  function renderHighlightedText(text) {
    const content = String(text || "");
    const tokens = String(searchQuery || "")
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

  function handleDragStart(event, cardId, sourceListId) {
    event.dataTransfer.effectAllowed = "move";
    setListDragState({
      listId: "",
      targetListId: ""
    });

    setDragState({
      cardId,
      sourceListId,
      targetListId: "",
      targetCardId: ""
    });
  }

  function handleListReorderDragStart(event, listId) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", listId);

    setDragState({
      cardId: "",
      sourceListId: "",
      targetListId: "",
      targetCardId: ""
    });
    setListDragState({
      listId,
      targetListId: ""
    });
  }

  function handleDragEnd() {
    setDragState({
      cardId: "",
      sourceListId: "",
      targetListId: "",
      targetCardId: ""
    });
  }

  function handleListReorderDragEnd() {
    setListDragState({
      listId: "",
      targetListId: ""
    });
  }

  function handleListDragOver(event, listId) {
    if (listDragState.listId) {
      if (listDragState.listId === listId || hasActiveFilters) {
        return;
      }

      event.preventDefault();

      if (listDragState.targetListId !== listId) {
        setListDragState((current) => ({
          ...current,
          targetListId: listId
        }));
      }

      return;
    }

    if (!dragState.cardId || hasActiveFilters) {
      return;
    }

    event.preventDefault();

    if (dragState.targetListId !== listId || dragState.targetCardId) {
      setDragState((current) => ({
        ...current,
        targetListId: listId,
        targetCardId: ""
      }));
    }
  }

  function handleListDragLeave(event, listId) {
    if (event.currentTarget.contains(event.relatedTarget)) {
      return;
    }

    if (listDragState.listId) {
      setListDragState((current) =>
        current.targetListId === listId
          ? {
              ...current,
              targetListId: ""
            }
          : current
      );
      return;
    }

    setDragState((current) =>
      current.targetListId === listId
        ? {
            ...current,
            targetListId: "",
            targetCardId: ""
          }
        : current
    );
  }

  function handleCardDragOver(event, cardId, listId) {
    if (listDragState.listId) {
      return;
    }

    if (!dragState.cardId || dragState.cardId === cardId || hasActiveFilters) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (dragState.targetListId !== listId || dragState.targetCardId !== cardId) {
      setDragState((current) => ({
        ...current,
        targetListId: listId,
        targetCardId: cardId
      }));
    }
  }

  async function handleCardDrop(event, cardId, listId) {
    if (listDragState.listId) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (!dragState.cardId || dragState.cardId === cardId || hasActiveFilters) {
      handleDragEnd();
      return;
    }

    const draggedCardId = dragState.cardId;
    handleDragEnd();

    try {
      await onDropCard(draggedCardId, cardId, listId);
    } catch {
      // The page handler already reports the failure to the user.
    }
  }

  async function handleListDrop(event, listId) {
    event.preventDefault();

    if (listDragState.listId) {
      if (listDragState.listId === listId || hasActiveFilters) {
        handleListReorderDragEnd();
        return;
      }

      const draggedListId = listDragState.listId;
      handleListReorderDragEnd();

      try {
        await onDropList(draggedListId, listId);
      } catch {
        // The page handler already reports the failure to the user.
      }

      return;
    }

    if (!dragState.cardId || dragState.sourceListId === listId || hasActiveFilters) {
      handleDragEnd();
      return;
    }

    const draggedCardId = dragState.cardId;
    handleDragEnd();

    try {
      await onMoveCard(draggedCardId, listId);
    } catch {
      // The page handler already reports the failure to the user.
    }
  }

  return (
    <section className="board-view">
      <header className="board-view__hero" style={{ background: board.theme }}>
        <div className="board-view__hero-top">
          <div>
            <p className="eyebrow">Board</p>
            <h2>{board.name}</h2>
            <p className="board-view__description">{board.description}</p>
          </div>
          <div className="board-view__hero-actions">
            <button
              type="button"
              className={board.isStarred ? "board-hero-action board-hero-action--star-active" : "board-hero-action board-hero-action--star"}
              onClick={() => runAsyncAction(onToggleBoardStar)}
              disabled={deletingBoard || isArchivingBoard || isDuplicatingBoard || isStarringBoard}
            >
              {isStarringBoard ? "Saving..." : board.isStarred ? "Starred" : "Star Board"}
            </button>
            <button
              type="button"
              className="board-hero-action board-hero-action--duplicate"
              onClick={() => runAsyncAction(onDuplicateBoard)}
              disabled={deletingBoard || isArchivingBoard || isDuplicatingBoard || isStarringBoard}
            >
              {isDuplicatingBoard ? "Duplicating..." : "Duplicate Board"}
            </button>
            <button
              type="button"
              className="board-hero-action"
              onClick={onStartEditBoard}
              disabled={deletingBoard || isArchivingBoard || isDuplicatingBoard || isStarringBoard}
            >
              Edit Board
            </button>
            <button
              type="button"
              className="board-hero-action board-hero-action--danger"
              onClick={() => runAsyncAction(onArchiveBoard)}
              disabled={deletingBoard || isArchivingBoard || isDuplicatingBoard || isStarringBoard}
            >
              {isArchivingBoard ? "Archiving..." : "Archive Board"}
            </button>
            <button
              type="button"
              className="board-hero-action board-hero-action--delete"
              onClick={() => runAsyncAction(onDeleteBoard)}
              disabled={deletingBoard || isArchivingBoard || isDuplicatingBoard || isStarringBoard}
            >
              {deletingBoard ? "Deleting..." : "Delete Board"}
            </button>
          </div>
        </div>
        <div className="board-view__chips">
          <span className="board-chip">{board.visibility}</span>
          {board.isStarred ? <span className="board-chip board-chip--starred">Starred</span> : null}
          <span className="board-chip">{board.members.length} members</span>
          <span className="board-chip">{board.lists.length} lists</span>
        </div>
      </header>

      <section className="board-summary">
        <article className="board-summary__card">
          <span className="stat-card__label">Progress</span>
          <strong>{board.progress.completedCards}%</strong>
          <p>{board.progress.doneCount} cards completed</p>
        </article>
        <article className="board-summary__card">
          <span className="stat-card__label">Due Soon</span>
          <strong>{board.progress.dueSoonCount}</strong>
          <p>Cards are approaching their due date</p>
        </article>
        <article className="board-summary__card">
          <span className="stat-card__label">Members</span>
          <strong>{board.members.length}</strong>
          <p>Invite teammates and remove members directly from this board summary.</p>
          <BoardMemberList
            members={board.members}
            onRemoveMember={onRemoveMember}
            removingMemberId={removingMemberId}
          />
          <div className="board-summary__actions">
            <AddBoardMemberComposer isSubmitting={addingMember} onAddMember={onAddMember} />
          </div>
        </article>
        <article className="board-summary__card board-summary__card--activity">
          <span className="stat-card__label">Activity</span>
          <strong>{board.recentActivity?.length || 0}</strong>
          <p>Recent updates from this board appear here as you work.</p>
          {board.recentActivity?.length ? (
            <ul className="board-activity-list">
              {board.recentActivity.map((item) => (
                <li key={item.id} className="board-activity-list__item">
                  <strong>{item.title}</strong>
                  <span>{item.timeLabel}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="board-summary__actions">
              <p className="board-activity-list__empty">Activity will appear here after the first board change.</p>
            </div>
          )}
        </article>
      </section>

      <ArchivedCardsPanel
        archivedCards={board.archivedCards || []}
        deletingCardId={deletingCardId}
        onDeleteCard={onDeleteArchivedCard}
        onRestoreCard={onRestoreCard}
        restoringCardId={restoringCardId}
      />

      <ArchivedListsPanel
        archivedLists={board.archivedLists || []}
        deletingListId={deletingListId}
        onDeleteList={onDeleteArchivedList}
        onRestoreList={onRestoreList}
        restoringListId={restoringListId}
      />

      <section className="list-lane">
        {board.lists.length === 0 && hasActiveFilters ? (
          <section className="board-empty-state">
            <p className="eyebrow">No Matches</p>
            <h3>No cards match the current filters.</h3>
            <p>Try a broader search or clear the filters to see the whole board again.</p>
            <button type="button" className="secondary-button" onClick={onResetFilters}>
              Clear Filters
            </button>
          </section>
        ) : (
          <>
            {board.lists.map((list, listIndex) => {
              const isCollapsed = collapsedListIds.includes(list.id);
              const totalCardCount =
                typeof list.totalCardCount === "number" ? list.totalCardCount : list.cards.length;
              const hasFilteredCardCount = totalCardCount !== list.cards.length;
              const listCountLabel = hasFilteredCardCount
                ? list.cards.length === 0
                  ? `0 of ${totalCardCount} cards match`
                  : `${list.cards.length} of ${totalCardCount} cards`
                : `${list.cards.length} card${list.cards.length === 1 ? "" : "s"}`;
              const collapsedSummaryLabel = hasFilteredCardCount
                ? `${list.cards.length} visible of ${totalCardCount} total cards in this list.`
                : `${list.cards.length} cards hidden in this list.`;
              const isFilteredEmptyList = list.cards.length === 0 && totalCardCount > 0;
              const isBlankList = list.cards.length === 0 && totalCardCount === 0;

              return (
                <article
                  key={list.id}
                  className={[
                    "list-column",
                    isCollapsed ? "list-column--collapsed" : "",
                    dragState.targetListId === list.id && dragState.sourceListId !== list.id
                      ? "list-column--drop-target"
                      : "",
                    listDragState.targetListId === list.id && listDragState.listId !== list.id
                      ? "list-column--list-drop-target"
                      : "",
                    listDragState.listId === list.id ? "list-column--dragging" : ""
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onDragOver={(event) => handleListDragOver(event, list.id)}
                  onDragLeave={(event) => handleListDragLeave(event, list.id)}
                  onDrop={(event) => handleListDrop(event, list.id)}
                >
                  <header className="list-column__header">
                    <div>
                      <h3>{renderHighlightedText(list.name)}</h3>
                      <p>{listCountLabel}</p>
                    </div>
                    <div className="list-column__tools">
                      <button
                        type="button"
                        className="list-drag-handle"
                        draggable={!hasActiveFilters && movingListId !== list.id}
                        onDragStart={(event) => handleListReorderDragStart(event, list.id)}
                        onDragEnd={handleListReorderDragEnd}
                        disabled={hasActiveFilters || movingListId === list.id}
                        aria-label={`Drag ${list.name} to reorder the board`}
                      >
                        Drag List
                      </button>
                      <span className="list-column__accent" style={{ background: list.accent }} />
                      <button
                        type="button"
                        className="move-button move-button--compact"
                        onClick={() => runAsyncAction(() => onReorderList(list.id, "left"))}
                        disabled={listIndex === 0 || movingListId === list.id}
                        aria-label={`Move ${list.name} left`}
                      >
                        Left
                      </button>
                      <button
                        type="button"
                        className="move-button move-button--compact"
                        onClick={() => runAsyncAction(() => onReorderList(list.id, "right"))}
                        disabled={listIndex === board.lists.length - 1 || movingListId === list.id}
                        aria-label={`Move ${list.name} right`}
                      >
                        Right
                      </button>
                      <button
                        type="button"
                        className="move-button move-button--compact"
                        onClick={() => onToggleListCollapse(list.id)}
                        disabled={movingListId === list.id}
                      >
                        {isCollapsed ? "Expand" : "Collapse"}
                      </button>
                      <button
                        type="button"
                        className="move-button move-button--compact"
                        onClick={() => onStartEditList(list)}
                        disabled={movingListId === list.id}
                      >
                        Edit List
                      </button>
                    </div>
                  </header>

                  {isCollapsed ? (
                    <div className="list-column__collapsed-summary">
                      <p>{collapsedSummaryLabel}</p>
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => onToggleListCollapse(list.id)}
                      >
                        Expand List
                      </button>
                    </div>
                  ) : (
                    <div className="list-column__cards">
                      {listDragState.listId &&
                      listDragState.targetListId === list.id &&
                      listDragState.listId !== list.id ? (
                        <div className="list-column__drop-hint list-column__drop-hint--list">
                          Drop list here to place it before {list.name}
                        </div>
                      ) : null}

                      {isFilteredEmptyList ? (
                        <div className="list-column__empty-state list-column__empty-state--filtered">
                          <strong>No cards match this list right now.</strong>
                          <p>
                            {totalCardCount} card{totalCardCount === 1 ? "" : "s"} live in{" "}
                            {renderHighlightedText(list.name)}, but the current board view is hiding them.
                          </p>
                        </div>
                      ) : null}

                      {isBlankList ? (
                        <div className="list-column__empty-state">
                          <strong>This list is ready for its first card.</strong>
                          <p>
                            Add a card below to start filling out {renderHighlightedText(list.name)}.
                          </p>
                        </div>
                      ) : null}

                      {list.cards.map((card, cardIndex) => (
                        <section
                          key={card.id}
                          className={
                            dragState.cardId === card.id
                              ? "task-card task-card--dragging"
                              : dragState.targetCardId === card.id
                                ? "task-card task-card--drop-target"
                                : "task-card"
                          }
                          draggable={!hasActiveFilters && !listDragState.listId && movingCardId !== card.id}
                          onDragStart={(event) => handleDragStart(event, card.id, list.id)}
                          onDragEnd={handleDragEnd}
                          onDragOver={(event) => handleCardDragOver(event, card.id, list.id)}
                          onDrop={(event) => handleCardDrop(event, card.id, list.id)}
                        >
                          <div className="task-card__top">
                            <span className={`tone-badge task-card__tag ${getLabelToneClassName(card.label)}`}>
                              {renderHighlightedText(card.label || "Task")}
                            </span>
                            <span className={`tone-badge task-card__priority ${getPriorityToneClassName(card.priority)}`}>
                              {card.priority}
                            </span>
                          </div>

                          <h4>{renderHighlightedText(card.title)}</h4>
                          <p>{renderHighlightedText(card.description)}</p>

                          <div className="task-card__meta">
                            <span className={`tone-badge task-card__assignee ${getAssigneeToneClassName(card.assignee)}`}>
                              {renderHighlightedText(card.assignee || "Unassigned")}
                            </span>
                            <span className={`tone-badge ${getDueToneClassName(card.dueLabel)}`}>
                              {card.dueLabel}
                            </span>
                            {card.checklist?.length ? (
                              <span className="task-card__checklist-progress">
                                {card.checklist.filter((item) => item.completed).length}/{card.checklist.length} checklist
                              </span>
                            ) : null}
                            <span className="task-card__comment-count">
                              {card.comments?.length || 0} comment{(card.comments?.length || 0) === 1 ? "" : "s"}
                            </span>
                          </div>

                          <div className="task-card__actions">
                            <button type="button" className="move-button" onClick={() => onStartEditCard(card)}>
                              Edit Card
                            </button>

                            <CardMoveActions
                              canMoveUp={cardIndex > 0}
                              canMoveDown={cardIndex < list.cards.length - 1}
                              canMoveLeft={listIndex > 0}
                              canMoveRight={listIndex < board.lists.length - 1}
                              onMoveUp={() => onReorderCard(card.id, "up")}
                              onMoveDown={() => onReorderCard(card.id, "down")}
                              onMoveLeft={() => onMoveCard(card.id, board.lists[listIndex - 1].id)}
                              onMoveRight={() => onMoveCard(card.id, board.lists[listIndex + 1].id)}
                              isMoving={movingCardId === card.id}
                            />
                          </div>
                        </section>
                      ))}

                      {dragState.cardId &&
                      dragState.targetListId === list.id &&
                      dragState.sourceListId !== list.id &&
                      !dragState.targetCardId ? (
                        <div className="list-column__drop-hint">Drop card here to move it to {list.name}</div>
                      ) : null}

                      <CreateCardComposer
                        assigneeSuggestions={assigneeSuggestions}
                        defaultAssignee={defaultAssignee}
                        list={list}
                        onCreateCard={onCreateCard}
                      />
                    </div>
                  )}
                </article>
              );
            })}

            <CreateListComposer onCreateList={onCreateList} />
          </>
        )}
      </section>
    </section>
  );
}

export default BoardCanvas;
