import { useEffect, useState } from "react";
import { themeOptions, visibilityOptions } from "../board/boardFormOptions";
import {
  getThemeOptionStyle,
  getThemeSelectStyle,
  getVisibilityOptionStyle,
  getVisibilitySelectStyle
} from "../board/dueAppearance";

const defaultBoardForm = {
  name: "",
  description: "",
  visibility: "Private",
  theme: themeOptions[0].value
};

function EditWorkspaceBoardModal({ board, isOpen, isSaving, onClose, onSave }) {
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState(defaultBoardForm);

  useEffect(() => {
    if (!isOpen || !board) {
      setFormData(defaultBoardForm);
      setErrorMessage("");
      return;
    }

    setFormData({
      name: board.name,
      description: board.description,
      visibility: board.visibility,
      theme: board.theme
    });
    setErrorMessage("");
  }, [board, isOpen]);

  if (!isOpen || !board) {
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
      await onSave({
        name: formData.name.trim(),
        description: formData.description.trim(),
        visibility: formData.visibility,
        theme: formData.theme
      });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Board update failed.");
    }
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="edit-workspace-board-title">
        <div className="modal-panel__header">
          <div>
            <p className="eyebrow">Workspace</p>
            <h2 id="edit-workspace-board-title">Edit board</h2>
          </div>
          <button type="button" className="move-button" onClick={onClose} disabled={isSaving}>
            Close
          </button>
        </div>

        <form className="composer-form" onSubmit={handleSubmit}>
          <label className="composer-field">
            <span>Board name</span>
            <input type="text" name="name" value={formData.name} onChange={handleChange} maxLength={50} />
          </label>

          <label className="composer-field">
            <span>Description</span>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              maxLength={180}
            />
          </label>

          <div className="composer-grid">
            <label className="composer-field">
              <span>Visibility</span>
              <select
                className="composer-select--visibility"
                name="visibility"
                value={formData.visibility}
                style={getVisibilitySelectStyle(formData.visibility)}
                onChange={handleChange}
              >
                {visibilityOptions.map((option) => (
                  <option key={option} value={option} style={getVisibilityOptionStyle(option)}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="composer-field">
              <span>Theme</span>
              <select
                className="composer-select--theme"
                name="theme"
                value={formData.theme}
                style={getThemeSelectStyle(formData.theme)}
                onChange={handleChange}
              >
                {themeOptions.map((option) => (
                  <option key={option.label} value={option.value} style={getThemeOptionStyle(option.value)}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="board-theme-preview" style={{ background: formData.theme }}>
            <span className="board-theme-preview__label">Live Preview</span>
            <strong>{formData.name || "Board name"}</strong>
            <p>{formData.description || "Board description preview"}</p>
          </div>

          <p className="workspace-create-note">
            Save changes here to update the workspace card and the board details together.
          </p>

          {errorMessage ? <p className="form-message form-message--error">{errorMessage}</p> : null}

          <div className="composer-actions">
            <button type="submit" className="primary-button" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Board"}
            </button>
            <button type="button" className="secondary-button" onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default EditWorkspaceBoardModal;
