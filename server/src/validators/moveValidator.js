function validateMoveCardPayload(payload) {
  const targetListId = typeof payload?.targetListId === "string" ? payload.targetListId.trim() : "";
  const errors = [];

  if (!targetListId) {
    errors.push("Target list is required.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: {
      targetListId
    }
  };
}

module.exports = {
  validateMoveCardPayload
};
