import { useEffect, useState } from "react";
import {
  getAssigneeToneClassName,
  getDueOptionStyle,
  getDueToneClassName,
  getLabelToneClassName,
  getPriorityOptionStyle,
  getPriorityToneClassName
} from "./dueAppearance";

const defaultForm = {
  title: "",
  description: "",
  assignee: "",
  label: "Task",
  priority: "medium",
  dueLabel: "No due date"
};

const dueOptions = ["No due date", "Due today", "Due tomorrow", "Due Friday", "Next week", "Completed"];

function EditCardModal({
  assigneeSuggestions,
  card,
  deletingCommentId,
  deletingChecklistItemId,
  isAddingChecklist,
  isArchiving,
  isCommenting,
  isDeleting,
  isDuplicating,
  isSaving,
  savingCommentId,
  savingChecklistItemId,
  togglingChecklistItemId,
  onAddChecklistItem,
  onAddComment,
  onArchive,
  onClose,
  onDeleteComment,
  onDeleteChecklistItem,
  onDelete,
  onDuplicate,
  onSave,
  onUpdateComment,
  onToggleChecklistItem,
  onUpdateChecklistItem
}) {
  const [editingCommentId, setEditingCommentId] = useState("");
  const [editingCommentText, setEditingCommentText] = useState("");
  const [editingChecklistItemId, setEditingChecklistItemId] = useState("");
  const [editingChecklistText, setEditingChecklistText] = useState("");
  const [formData, setFormData] = useState(defaultForm);
  const [checklistText, setChecklistText] = useState("");
  const [commentText, setCommentText] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!card) {
      setEditingCommentId("");
      setEditingCommentText("");
      setEditingChecklistItemId("");
      setEditingChecklistText("");
      setFormData(defaultForm);
      setChecklistText("");
      setCommentText("");
      setErrorMessage("");
      return;
    }

    setFormData({
      title: card.title,
      description: card.description,
      assignee: card.assignee,
      label: card.label,
      priority: card.priority,
      dueLabel: card.dueLabel
    });
    setEditingCommentId("");
    setEditingCommentText("");
    setEditingChecklistItemId("");
    setEditingChecklistText("");
    setChecklistText("");
    setCommentText("");
    setErrorMessage("");
  }, [card]);

  if (!card) {
    return null;
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");

    try {
      await onSave(card.id, {
        title: formData.title.trim(),
        description: formData.description.trim(),
        assignee: formData.assignee.trim(),
        label: formData.label.trim(),
        priority: formData.priority,
        dueLabel: formData.dueLabel
      });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Card update failed.");
    }
  }

  async function handleDelete() {
    const shouldDelete = window.confirm("Delete this card from the board?");

    if (!shouldDelete) {
      return;
    }

    setErrorMessage("");

    try {
      await onDelete(card.id);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Card delete failed.");
    }
  }

  async function handleDuplicate() {
    setErrorMessage("");

    try {
      await onDuplicate(card.id);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Card duplicate failed.");
    }
  }

  async function handleArchive() {
    const shouldArchive = window.confirm("Archive this card and remove it from the active board?");

    if (!shouldArchive) {
      return;
    }

    setErrorMessage("");

    try {
      await onArchive(card.id);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Card archive failed.");
    }
  }

  async function handleAddComment() {
    setErrorMessage("");

    try {
      await onAddComment(card.id, {
        text: commentText.trim()
      });
      setCommentText("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Comment add failed.");
    }
  }

  async function handleAddChecklistItem() {
    setErrorMessage("");

    try {
      await onAddChecklistItem(card.id, {
        text: checklistText.trim()
      });
      setChecklistText("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Checklist item add failed.");
    }
  }

  async function handleToggleChecklistItem(itemId) {
    setErrorMessage("");

    try {
      await onToggleChecklistItem(card.id, itemId);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Checklist item update failed.");
    }
  }

  async function handleDeleteChecklistItem(item) {
    const shouldDelete = window.confirm(`Remove "${item.text}" from this checklist?`);

    if (!shouldDelete) {
      return;
    }

    setErrorMessage("");

    try {
      await onDeleteChecklistItem(card.id, item.id);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Checklist item remove failed.");
    }
  }

  function handleStartEditingChecklistItem(item) {
    setEditingChecklistItemId(item.id);
    setEditingChecklistText(item.text);
    setErrorMessage("");
  }

  function handleCancelEditingChecklistItem() {
    setEditingChecklistItemId("");
    setEditingChecklistText("");
    setErrorMessage("");
  }

  async function handleSaveChecklistItem(itemId) {
    setErrorMessage("");

    try {
      await onUpdateChecklistItem(card.id, itemId, {
        text: editingChecklistText.trim()
      });
      setEditingChecklistItemId("");
      setEditingChecklistText("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Checklist item update failed.");
    }
  }

  async function handleDeleteComment(comment) {
    const shouldDelete = window.confirm("Remove this comment from the card?");

    if (!shouldDelete) {
      return;
    }

    setErrorMessage("");

    try {
      await onDeleteComment(card.id, comment.id);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Comment remove failed.");
    }
  }

  function handleStartEditingComment(comment) {
    setEditingCommentId(comment.id);
    setEditingCommentText(comment.text);
    setErrorMessage("");
  }

  function handleCancelEditingComment() {
    setEditingCommentId("");
    setEditingCommentText("");
    setErrorMessage("");
  }

  async function handleSaveComment(commentId) {
    setErrorMessage("");

    try {
      await onUpdateComment(card.id, commentId, {
        text: editingCommentText.trim()
      });
      setEditingCommentId("");
      setEditingCommentText("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Comment update failed.");
    }
  }

  const checklist = card.checklist || [];
  const completedChecklistCount = checklist.filter((item) => item.completed).length;
  const comments = card.comments || [];
  const isBusy =
    isSaving ||
    isArchiving ||
    isDeleting ||
    isDuplicating ||
    isCommenting ||
    Boolean(savingCommentId) ||
    Boolean(deletingCommentId) ||
    isAddingChecklist ||
    Boolean(deletingChecklistItemId) ||
    Boolean(savingChecklistItemId) ||
    Boolean(togglingChecklistItemId);
  const isChecklistEmpty = !checklistText.trim();
  const isCommentEmpty = !commentText.trim();

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="edit-card-title">
        <div className="modal-panel__header">
          <div>
            <p className="eyebrow">Card Details</p>
            <h2 id="edit-card-title">Edit card</h2>
          </div>
          <button type="button" className="move-button" onClick={onClose} disabled={isBusy}>
            Close
          </button>
        </div>

        <form className="composer-form" onSubmit={handleSubmit}>
          <label className="composer-field">
            <span>Title</span>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              maxLength={80}
            />
          </label>

          <label className="composer-field">
            <span>Description</span>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              maxLength={220}
            />
          </label>

          <div className="composer-grid">
            <label className="composer-field">
              <span>Assignee</span>
              <input
                type="text"
                className={`composer-input--assignee ${getAssigneeToneClassName(formData.assignee)}`}
                name="assignee"
                value={formData.assignee}
                onChange={handleChange}
                maxLength={40}
                list={`assignee-options-edit-${card.id}`}
              />
              <datalist id={`assignee-options-edit-${card.id}`}>
                {assigneeSuggestions.map((assignee) => (
                  <option key={assignee} value={assignee} />
                ))}
              </datalist>
            </label>

            <label className="composer-field">
              <span>Label</span>
              <input
                type="text"
                className={`composer-input--label ${getLabelToneClassName(formData.label)}`}
                name="label"
                value={formData.label}
                onChange={handleChange}
                maxLength={24}
              />
            </label>
          </div>

          <div className="composer-grid">
            <label className="composer-field">
              <span>Priority</span>
              <select
                className={`composer-select--priority ${getPriorityToneClassName(formData.priority)}`}
                name="priority"
                value={formData.priority}
                onChange={handleChange}
              >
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
              <span>Due</span>
              <select
                className={`composer-select--due ${getDueToneClassName(formData.dueLabel)}`}
                name="dueLabel"
                value={formData.dueLabel}
                onChange={handleChange}
              >
                {dueOptions.map((option) => (
                  <option key={option} value={option} style={getDueOptionStyle(option)}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <section className="comment-thread">
            <div className="comment-thread__header">
              <div>
                <p className="eyebrow eyebrow--soft">Checklist</p>
                <h3>
                  {completedChecklistCount}/{checklist.length} complete
                </h3>
              </div>
            </div>

            {checklist.length ? (
              <div className="checklist-list">
                {checklist.map((item) => (
                  <div key={item.id} className="checklist-item">
                    {editingChecklistItemId === item.id ? (
                      <div className="checklist-item__main checklist-item__main--editing">
                        <input
                          type="text"
                          className="checklist-item__edit-input"
                          value={editingChecklistText}
                          onChange={(event) => setEditingChecklistText(event.target.value)}
                          maxLength={100}
                          placeholder="Update this checklist item"
                        />
                      </div>
                    ) : (
                      <label className="checklist-item__main">
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => handleToggleChecklistItem(item.id)}
                          disabled={
                            isBusy ||
                            togglingChecklistItemId === item.id ||
                            deletingChecklistItemId === item.id
                          }
                        />
                        <span
                          className={
                            item.completed
                              ? "checklist-item__text checklist-item__text--done"
                              : "checklist-item__text"
                          }
                        >
                          {item.text}
                        </span>
                      </label>
                    )}
                    <span className="checklist-item__state">
                      {deletingChecklistItemId === item.id
                        ? "Removing..."
                        : savingChecklistItemId === item.id
                          ? "Saving..."
                        : togglingChecklistItemId === item.id
                          ? "Updating..."
                          : item.completed
                            ? "Done"
                            : "Open"}
                    </span>
                    <div className="checklist-item__actions">
                      {editingChecklistItemId === item.id ? (
                        <>
                          <button
                            type="button"
                            className="move-button move-button--compact"
                            onClick={() => handleSaveChecklistItem(item.id)}
                            disabled={isBusy || !editingChecklistText.trim()}
                          >
                            {savingChecklistItemId === item.id ? "Saving..." : "Save"}
                          </button>
                          <button
                            type="button"
                            className="move-button move-button--compact"
                            onClick={handleCancelEditingChecklistItem}
                            disabled={isBusy}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="move-button move-button--compact"
                            onClick={() => handleStartEditingChecklistItem(item)}
                            disabled={isBusy}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="checklist-item__remove"
                            onClick={() => handleDeleteChecklistItem(item)}
                            disabled={isBusy || deletingChecklistItemId === item.id}
                          >
                            Remove
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="comment-thread__empty">No checklist items yet. Add the first subtask for this card.</p>
            )}

            <label className="composer-field">
              <span>Add checklist item</span>
              <input
                type="text"
                name="checklistText"
                value={checklistText}
                onChange={(event) => setChecklistText(event.target.value)}
                maxLength={100}
                placeholder="Break this card into a smaller step"
              />
            </label>

            <div className="composer-actions">
              <button
                type="button"
                className="move-button"
                onClick={handleAddChecklistItem}
                disabled={isBusy || isChecklistEmpty || isAddingChecklist}
              >
                {isAddingChecklist ? "Adding..." : "Add Checklist Item"}
              </button>
            </div>
          </section>

          <section className="comment-thread">
            <div className="comment-thread__header">
              <div>
                <p className="eyebrow eyebrow--soft">Comments</p>
                <h3>
                  {comments.length} comment{comments.length === 1 ? "" : "s"}
                </h3>
              </div>
            </div>

            {comments.length ? (
              <div className="comment-thread__list">
                {comments.map((comment) => (
                  <article key={comment.id} className="comment-item">
                    <div className="comment-item__meta">
                      <div className="comment-item__details">
                        <strong>{comment.author}</strong>
                        <span>{comment.createdAtLabel}</span>
                      </div>
                      <div className="comment-item__actions">
                        {editingCommentId === comment.id ? (
                          <>
                            <button
                              type="button"
                              className="move-button move-button--compact"
                              onClick={() => handleSaveComment(comment.id)}
                              disabled={isBusy || !editingCommentText.trim()}
                            >
                              {savingCommentId === comment.id ? "Saving..." : "Save"}
                            </button>
                            <button
                              type="button"
                              className="move-button move-button--compact"
                              onClick={handleCancelEditingComment}
                              disabled={isBusy}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="move-button move-button--compact"
                              onClick={() => handleStartEditingComment(comment)}
                              disabled={isBusy}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="comment-item__remove"
                              onClick={() => handleDeleteComment(comment)}
                              disabled={isBusy || deletingCommentId === comment.id}
                            >
                              {deletingCommentId === comment.id ? "Removing..." : "Remove"}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    {editingCommentId === comment.id ? (
                      <textarea
                        className="comment-item__edit-input"
                        value={editingCommentText}
                        onChange={(event) => setEditingCommentText(event.target.value)}
                        rows="3"
                        maxLength={240}
                        placeholder="Update this comment"
                      />
                    ) : (
                      <p>{comment.text}</p>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <p className="comment-thread__empty">No comments yet. Add the first update for this card.</p>
            )}

            <label className="composer-field">
              <span>Add comment</span>
              <textarea
                name="commentText"
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                rows="3"
                maxLength={240}
                placeholder="Write a quick update for this card"
              />
            </label>

            <div className="composer-actions">
              <button
                type="button"
                className="move-button"
                onClick={handleAddComment}
                disabled={isBusy || isCommentEmpty}
              >
                {isCommenting ? "Posting..." : "Add Comment"}
              </button>
            </div>
          </section>

          {errorMessage ? <p className="form-message form-message--error">{errorMessage}</p> : null}

          <div className="composer-actions">
            <button type="submit" className="primary-button" disabled={isBusy}>
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
            <button type="button" className="move-button" onClick={handleDuplicate} disabled={isBusy}>
              {isDuplicating ? "Duplicating..." : "Duplicate Card"}
            </button>
            <button type="button" className="move-button" onClick={handleArchive} disabled={isBusy}>
              {isArchiving ? "Archiving..." : "Archive Card"}
            </button>
            <button type="button" className="secondary-button" onClick={onClose} disabled={isBusy}>
              Cancel
            </button>
            <button type="button" className="danger-button" onClick={handleDelete} disabled={isBusy}>
              {isDeleting ? "Deleting..." : "Delete Card"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default EditCardModal;
