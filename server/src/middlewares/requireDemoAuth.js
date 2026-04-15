const { verifyAuthToken } = require("../modules/auth/authService");

function requireDemoAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      status: "error",
      message: "Authorization token is required."
    });
  }

  const user = verifyAuthToken(token);

  if (!user) {
    return res.status(401).json({
      status: "error",
      message: "Your session is invalid or has expired."
    });
  }

  req.user = user;
  next();
}

module.exports = {
  requireDemoAuth
};
