function validateLoginPayload(payload) {
  const email = typeof payload?.email === "string" ? payload.email.trim().toLowerCase() : "";
  const password = typeof payload?.password === "string" ? payload.password : "";
  const errors = [];

  if (!email) {
    errors.push("Email is required.");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("Enter a valid email address.");
  }

  if (!password) {
    errors.push("Password is required.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: {
      email,
      password
    }
  };
}

function validateRegisterPayload(payload) {
  const name = typeof payload?.name === "string" ? payload.name.trim() : "";
  const email = typeof payload?.email === "string" ? payload.email.trim().toLowerCase() : "";
  const password = typeof payload?.password === "string" ? payload.password : "";
  const confirmPassword =
    typeof payload?.confirmPassword === "string" ? payload.confirmPassword : "";
  const errors = [];

  if (!name) {
    errors.push("Name is required.");
  } else if (name.length < 2) {
    errors.push("Name must be at least 2 characters.");
  }

  if (!email) {
    errors.push("Email is required.");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("Enter a valid email address.");
  }

  if (!password) {
    errors.push("Password is required.");
  } else if (password.length < 6) {
    errors.push("Password must be at least 6 characters.");
  }

  if (!confirmPassword) {
    errors.push("Please confirm your password.");
  } else if (confirmPassword !== password) {
    errors.push("Passwords do not match.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: {
      name,
      email,
      password
    }
  };
}

module.exports = {
  validateLoginPayload,
  validateRegisterPayload
};
