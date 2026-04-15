const allowedPriorities = new Set(["low", "medium", "high"]);

function normalizeString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validateCreateCardPayload(payload) {
  const title = normalizeString(payload?.title);
  const description = normalizeString(payload?.description);
  const assignee = normalizeString(payload?.assignee);
  const label = normalizeString(payload?.label) || "Task";
  const priority = normalizeString(payload?.priority).toLowerCase() || "medium";
  const dueLabel = normalizeString(payload?.dueLabel) || "No due date";
  const errors = [];

  if (!title) {
    errors.push("Card title is required.");
  } else if (title.length < 3) {
    errors.push("Card title must be at least 3 characters long.");
  }

  if (!allowedPriorities.has(priority)) {
    errors.push("Priority must be low, medium, or high.");
  }

  if (assignee.length > 40) {
    errors.push("Assignee name must be 40 characters or less.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: {
      title,
      description: description || "No description added yet.",
      assignee,
      label,
      priority,
      dueLabel
    }
  };
}

module.exports = {
  validateCreateCardPayload
};
