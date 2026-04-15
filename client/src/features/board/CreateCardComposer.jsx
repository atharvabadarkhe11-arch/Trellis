import { useState } from "react";
import {
  getAssigneeToneClassName,
  getDueOptionStyle,
  getDueToneClassName,
  getLabelToneClassName,
  getPriorityOptionStyle,
  getPriorityToneClassName
} from "./dueAppearance";

function createInitialForm(defaultAssignee) {
  return {
    title: "",
    description: "",
    assignee: defaultAssignee || "",
    label: "Task",
    priority: "medium",
    dueLabel: "No due date"
  };
}

const dueOptions = ["No due date", "Due today", "Due tomorrow", "Due Friday", "Next week"];

function CreateCardComposer({ assigneeSuggestions, defaultAssignee, list, onCreateCard }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState(() => createInitialForm(defaultAssignee));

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
    setFormData(createInitialForm(defaultAssignee));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      await onCreateCard(list.id, {
        title: formData.title.trim(),
        description: formData.description.trim(),
        assignee: formData.assignee.trim(),
        label: formData.label.trim(),
        priority: formData.priority,
        dueLabel: formData.dueLabel
      });

      setFormData(createInitialForm(defaultAssignee));
      setIsOpen(false);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Card creation failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!isOpen) {
    return (
      <button type="button" className="composer-toggle" onClick={() => setIsOpen(true)}>
        Add a card
      </button>
    );
  }

  return (
    <form className="composer-form" onSubmit={handleSubmit}>
      <label className="composer-field">
        <span>Title</span>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder={`Add a card to ${list.name}`}
          maxLength={80}
        />
      </label>

      <label className="composer-field">
        <span>Description</span>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows="3"
          placeholder="Optional details for the new card"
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
            placeholder="Assign this card"
            maxLength={40}
            list={`assignee-options-${list.id}`}
          />
          <datalist id={`assignee-options-${list.id}`}>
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
            placeholder="Task"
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

      {errorMessage ? <p className="form-message form-message--error">{errorMessage}</p> : null}

      <div className="composer-actions">
        <button type="submit" className="primary-button" disabled={isSubmitting}>
          {isSubmitting ? "Adding..." : "Create Card"}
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
  );
}

export default CreateCardComposer;
