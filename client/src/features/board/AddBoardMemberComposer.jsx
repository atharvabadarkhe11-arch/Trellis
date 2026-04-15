import { useState } from "react";

function AddBoardMemberComposer({ isSubmitting, onAddMember }) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  function handleCancel() {
    setIsOpen(false);
    setName("");
    setErrorMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");

    try {
      await onAddMember({
        name: name.trim()
      });
      setName("");
      setIsOpen(false);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Member add failed.");
    }
  }

  if (!isOpen) {
    return (
      <button type="button" className="move-button" onClick={() => setIsOpen(true)}>
        Add Member
      </button>
    );
  }

  return (
    <form className="board-member-composer" onSubmit={handleSubmit}>
      <label className="composer-field">
        <span>Member Name</span>
        <input
          type="text"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Invite a teammate"
          maxLength={40}
        />
      </label>

      {errorMessage ? <p className="form-message form-message--error">{errorMessage}</p> : null}

      <div className="composer-actions">
        <button type="submit" className="primary-button" disabled={isSubmitting}>
          {isSubmitting ? "Adding..." : "Invite Member"}
        </button>
        <button type="button" className="secondary-button" onClick={handleCancel} disabled={isSubmitting}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default AddBoardMemberComposer;
