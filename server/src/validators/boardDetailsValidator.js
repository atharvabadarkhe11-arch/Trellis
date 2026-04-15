const allowedVisibilities = new Set(["Private", "Team", "Workspace"]);
const allowedThemes = new Set([
  "linear-gradient(135deg, #f7b267 0%, #f4845f 100%)",
  "linear-gradient(135deg, #84dcc6 0%, #4f9d9d 100%)",
  "linear-gradient(135deg, #a3bffa 0%, #6b7fd7 100%)",
  "linear-gradient(135deg, #a1c181 0%, #4f772d 100%)",
  "linear-gradient(135deg, #f28482 0%, #f6bd60 100%)"
]);

function validateUpdateBoardPayload(payload) {
  const name = typeof payload?.name === "string" ? payload.name.trim() : "";
  const description = typeof payload?.description === "string" ? payload.description.trim() : "";
  const visibility = typeof payload?.visibility === "string" ? payload.visibility.trim() : "";
  const theme = typeof payload?.theme === "string" ? payload.theme.trim() : "";
  const errors = [];

  if (!name) {
    errors.push("Board name is required.");
  } else if (name.length < 2) {
    errors.push("Board name must be at least 2 characters long.");
  } else if (name.length > 50) {
    errors.push("Board name must be 50 characters or less.");
  }

  if (!description) {
    errors.push("Board description is required.");
  } else if (description.length < 10) {
    errors.push("Board description must be at least 10 characters long.");
  } else if (description.length > 180) {
    errors.push("Board description must be 180 characters or less.");
  }

  if (!allowedVisibilities.has(visibility)) {
    errors.push("Board visibility must be Private, Team, or Workspace.");
  }

  if (!allowedThemes.has(theme)) {
    errors.push("Board theme must be one of the available presets.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: {
      name,
      description,
      visibility,
      theme
    }
  };
}

module.exports = {
  validateUpdateBoardPayload
};
