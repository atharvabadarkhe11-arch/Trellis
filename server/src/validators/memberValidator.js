function validateCreateMemberPayload(payload) {
  const name = typeof payload?.name === "string" ? payload.name.trim() : "";
  const errors = [];

  if (!name) {
    errors.push("Member name is required.");
  } else if (name.length < 2) {
    errors.push("Member name must be at least 2 characters long.");
  } else if (name.length > 40) {
    errors.push("Member name must be 40 characters or less.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: {
      name
    }
  };
}

module.exports = {
  validateCreateMemberPayload
};
