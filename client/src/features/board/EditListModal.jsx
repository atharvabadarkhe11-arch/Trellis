import { useEffect, useState } from "react";

const defaultForm = {
  name: "",
  accent: "#f7b267"
};

function EditListModal({
  isArchiving,
  isDeleting,
  isDuplicating,
  isSaving,
  list,
  onArchive,
  onClose,
  onDelete,
  onDuplicate,
  onSave
}) {
  const [formData, setFormData] = useState(defaultForm);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!list) {
      setFormData(defaultForm);
      setErrorMessage("");
      return;
    }

    setFormData({
      name: list.name,
      accent: list.accent
    });
    setErrorMessage("");
  }, [list]);

  if (!list) {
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
      await onSave(list.id, {
        name: formData.name.trim(),
        accent: formData.accent
      });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "List update failed.");
    }
  }

  async function handleDelete() {
    const cardCount = list.cards.length;
    const confirmed = window.confirm(
      cardCount > 0
        ? `Delete "${list.name}" and remove its ${cardCount} card${cardCount === 1 ? "" : "s"}?`
        : `Delete "${list.name}"?`
    );

    if (!confirmed) {
      return;
    }

    setErrorMessage("");

    try {
      await onDelete(list.id);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "List delete failed.");
    }
  }

  async function handleDuplicate() {
    setErrorMessage("");

    try {
      await onDuplicate(list.id);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "List duplicate failed.");
    }
  }

  async function handleArchive() {
    const cardCount = list.cards.length;
    const confirmed = window.confirm(
      cardCount > 0
        ? `Archive "${list.name}" and hide its ${cardCount} card${cardCount === 1 ? "" : "s"} from the board?`
        : `Archive "${list.name}"?`
    );

    if (!confirmed) {
      return;
    }

    setErrorMessage("");

    try {
      await onArchive(list.id);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "List archive failed.");
    }
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="edit-list-title">
        <div className="modal-panel__header">
          <div>
            <p className="eyebrow">List Settings</p>
            <h2 id="edit-list-title">Edit list</h2>
          </div>
          <button
            type="button"
            className="move-button"
            onClick={onClose}
            disabled={isSaving || isDeleting || isDuplicating}
          >
            Close
          </button>
        </div>

        <form className="composer-form" onSubmit={handleSubmit}>
          <label className="composer-field">
            <span>List name</span>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              maxLength={40}
            />
          </label>

          <label className="composer-field">
            <span>Accent color</span>
            <input
              type="color"
              name="accent"
              value={formData.accent}
              onChange={handleChange}
              className="color-picker"
            />
          </label>

          {errorMessage ? <p className="form-message form-message--error">{errorMessage}</p> : null}

          <div className="composer-actions">
          <button
            type="submit"
            className="primary-button"
            disabled={isSaving || isArchiving || isDeleting || isDuplicating}
          >
            {isSaving ? "Saving..." : "Save List"}
          </button>
          <button
            type="button"
            className="move-button"
            onClick={handleDuplicate}
            disabled={isSaving || isArchiving || isDeleting || isDuplicating}
          >
            {isDuplicating ? "Duplicating..." : "Duplicate List"}
          </button>
          <button
            type="button"
            className="move-button"
            onClick={handleArchive}
            disabled={isSaving || isArchiving || isDeleting || isDuplicating}
          >
            {isArchiving ? "Archiving..." : "Archive List"}
          </button>
          <button
            type="button"
            className="danger-button"
            onClick={handleDelete}
            disabled={isSaving || isArchiving || isDeleting || isDuplicating}
          >
            {isDeleting ? "Deleting..." : "Delete List"}
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={onClose}
            disabled={isSaving || isArchiving || isDeleting || isDuplicating}
          >
            Cancel
          </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default EditListModal;
