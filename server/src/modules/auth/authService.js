const demoUser = {
  id: "user_demo_001",
  name: "Demo User",
  email: "demo@trellis.com",
  password: "password123"
};

const usersByEmail = new Map([[demoUser.email, demoUser]]);
let nextUserNumber = 2;

function createAuthToken(user) {
  return Buffer.from(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      issuedAt: Date.now()
    })
  ).toString("base64url");
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email
  };
}

function createSession(user) {
  return {
    token: createAuthToken(user),
    user: sanitizeUser(user),
    loggedInAt: new Date().toISOString()
  };
}

function loginWithCredentials(email, password) {
  const user = usersByEmail.get(email);

  if (!user || user.password !== password) {
    return null;
  }

  return createSession(user);
}

function registerWithCredentials(name, email, password) {
  if (usersByEmail.has(email)) {
    return {
      error: "An account with this email already exists. Sign in instead."
    };
  }

  const user = {
    id: `user_custom_${String(nextUserNumber).padStart(3, "0")}`,
    name,
    email,
    password
  };

  nextUserNumber += 1;
  usersByEmail.set(email, user);

  return {
    session: createSession(user)
  };
}

function verifyAuthToken(token) {
  try {
    const decoded = JSON.parse(Buffer.from(token, "base64url").toString("utf8"));
    const user = usersByEmail.get(decoded.email);

    if (!user || decoded.sub !== user.id) {
      return null;
    }

    return sanitizeUser(user);
  } catch {
    return null;
  }
}

module.exports = {
  loginWithCredentials,
  registerWithCredentials,
  verifyAuthToken
};
