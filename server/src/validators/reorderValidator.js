function validateReorderCardPayload(payload) {
  const direction = typeof payload?.direction === "string" ? payload.direction.trim().toLowerCase() : "";
  const errors = [];

  if (!direction) {
    errors.push("Direction is required.");
  } else if (!["up", "down"].includes(direction)) {
    errors.push("Direction must be either up or down.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: {
      direction
    }
  };
}

function validateReorderListPayload(payload) {
  const direction = typeof payload?.direction === "string" ? payload.direction.trim().toLowerCase() : "";
  const errors = [];

  if (!direction) {
    errors.push("Direction is required.");
  } else if (!["left", "right"].includes(direction)) {
    errors.push("Direction must be either left or right.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: {
      direction
    }
  };
}

module.exports = {
  validateReorderCardPayload,
  validateReorderListPayload
};
