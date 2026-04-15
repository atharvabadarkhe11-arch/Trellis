function validateCreateCommentPayload(payload) {
  const text = typeof payload?.text === "string" ? payload.text.trim() : "";
  const errors = [];

  if (!text) {
    errors.push("Comment text is required.");
  } else if (text.length < 2) {
    errors.push("Comment must be at least 2 characters long.");
  } else if (text.length > 240) {
    errors.push("Comment must be 240 characters or less.");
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
  validateCreateCommentPayload
};
