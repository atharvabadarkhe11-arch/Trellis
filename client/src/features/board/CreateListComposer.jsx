import { useState } from "react";

const initialForm = {
  name: "",
  accent: "#f7b267"
};

function CreateListComposer({ onCreateList }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState(initialForm);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value
    }));
  }

  function handleCancel() {
    setIsOpen(false);
    setErrorMessage("");
    setFormData(initialForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      await onCreateList({
        name: formData.name.trim(),
        accent: formData.accent
      });

      setFormData(initialForm);
      setIsOpen(false);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "List creation failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!isOpen) {
    return (
      <article className="list-column list-column--adder">
        <button type="button" className="composer-toggle" onClick={() => setIsOpen(true)}>
          Add another list
        </button>
      </article>
    );
  }

  return (
    <article className="list-column list-column--adder">
      <form className="composer-form" onSubmit={handleSubmit}>
        <label className="composer-field">
          <span>List name</span>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter list title"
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
          <button type="submit" className="primary-button" disabled={isSubmitting}>
            {isSubmitting ? "Adding..." : "Create List"}
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={handleCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        </div>
      </form>
    </article>
  );
}

export default CreateListComposer;
