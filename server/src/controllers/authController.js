const { loginWithCredentials, registerWithCredentials } = require("../modules/auth/authService");
const { validateLoginPayload, validateRegisterPayload } = require("../validators/authValidator");

function login(req, res) {
  const validation = validateLoginPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const session = loginWithCredentials(validation.value.email, validation.value.password);

  if (!session) {
    return res.status(401).json({
      status: "error",
      message: "Invalid email or password. Try the demo account or a registered user."
    });
  }

  return res.status(200).json({
    status: "success",
    message: "Login successful. Your session has been created.",
    ...session
  });
}

function register(req, res) {
  const validation = validateRegisterPayload(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      status: "error",
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const result = registerWithCredentials(
    validation.value.name,
    validation.value.email,
    validation.value.password
  );

  if (result.error) {
    return res.status(409).json({
      status: "error",
      message: result.error
    });
  }

  return res.status(201).json({
    status: "success",
    message: "Account created successfully. Your session is ready.",
    ...result.session
  });
}

module.exports = {
  login,
  register
};
