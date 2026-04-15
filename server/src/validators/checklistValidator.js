function validateCreateChecklistItemPayload(payload) {
  const text = typeof payload?.text === "string" ? payload.text.trim() : "";
  const errors = [];

  if (!text) {
    errors.push("Checklist item text is required.");
  } else if (text.length < 2) {
    errors.push("Checklist item must be at least 2 characters long.");
  } else if (text.length > 100) {
    errors.push("Checklist item must be 100 characters or less.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: {
      text
    }
  };
}

module.exports = {
  validateCreateChecklistItemPayload
};
