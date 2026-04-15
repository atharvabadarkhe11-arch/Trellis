function validateCreateListPayload(payload) {
  const name = typeof payload?.name === "string" ? payload.name.trim() : "";
  const accent = typeof payload?.accent === "string" ? payload.accent.trim() : "#f7b267";
  const errors = [];

  if (!name) {
    errors.push("List name is required.");
  } else if (name.length < 2) {
    errors.push("List name must be at least 2 characters long.");
  }

  if (!/^#[0-9a-fA-F]{6}$/.test(accent)) {
    errors.push("Accent color must be a valid hex color.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: {
      name,
      accent
    }
  };
}

module.exports = {
  validateCreateListPayload
};
