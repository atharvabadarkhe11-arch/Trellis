const DEFAULT_BASE_URL = "http://localhost:5000/api";
const DEFAULT_SMOKE_EMAIL = "demo@trellis.com";
const DEFAULT_SMOKE_PASSWORD = "password123";
const BOARD_THEME_A = "linear-gradient(135deg, #f7b267 0%, #f4845f 100%)";
const BOARD_THEME_B = "linear-gradient(135deg, #84dcc6 0%, #4f9d9d 100%)";

function logStep(message) {
  console.log(`[smoke] ${message}`);
}

function logWarn(message) {
  console.warn(`[smoke] ${message}`);
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function buildBaseUrl() {
  const baseUrl = process.env.SMOKE_BASE_URL || DEFAULT_BASE_URL;
  return baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
}

function buildServerBaseUrl() {
  const apiBaseUrl = buildBaseUrl();
  return apiBaseUrl.endsWith("/api") ? apiBaseUrl.slice(0, -4) : apiBaseUrl;
}

function getErrorMessage(data) {
  if (typeof data === "string") {
    return data;
  }

  if (data && typeof data.message === "string") {
    return data.message;
  }

  return "Unknown smoke test failure.";
}

async function request(path, options = {}) {
  const {
    method = "GET",
    token,
    body,
    expectedStatus,
    baseUrl
  } = options;
  const targetBaseUrl = (baseUrl || buildBaseUrl()).endsWith("/")
    ? (baseUrl || buildBaseUrl()).slice(0, -1)
    : (baseUrl || buildBaseUrl());
  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  let response;

  try {
    response = await fetch(`${targetBaseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch (error) {
    throw new Error(
      `Could not reach ${targetBaseUrl}${path}. Make sure the dev server is running. ${
        error instanceof Error ? error.message : ""
      }`.trim()
    );
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (expectedStatus !== undefined && response.status !== expectedStatus) {
    throw new Error(
      `${method} ${path} returned ${response.status} instead of ${expectedStatus}: ${getErrorMessage(data)}`
    );
  }

  if (expectedStatus !== undefined) {
    return data;
  }

  if (!response.ok) {
    throw new Error(`${method} ${path} failed with ${response.status}: ${getErrorMessage(data)}`);
  }

  return data;
}

async function deleteBoardIfPresent(boardId, token) {
  if (!boardId || !token) {
    return;
  }

  try {
    await request(`/workspace/boards/${boardId}`, {
      method: "DELETE",
      token
    });
    logStep(`Cleaned up disposable board ${boardId}.`);
  } catch (error) {
    logWarn(
      `Cleanup could not delete disposable board ${boardId}: ${
        error instanceof Error ? error.message : "Unknown cleanup error."
      }`
    );
  }
}

async function assertMissingBoardRoute(path, description, token, options = {}) {
  const response = await request(path, {
    token,
    ...options,
    expectedStatus: 404
  });

  assert(
    response.message === "Board not found for this demo step.",
    `${description} did not reject a missing board as expected.`
  );
}

function findWorkspaceBoard(workspace, boardId, key = "boards") {
  return Array.isArray(workspace?.[key]) ? workspace[key].find((board) => board.id === boardId) : undefined;
}

function findBoardList(board, listId) {
  return Array.isArray(board?.lists) ? board.lists.find((list) => list.id === listId) : undefined;
}

function findBoardCard(board, cardId) {
  if (!Array.isArray(board?.lists)) {
    return undefined;
  }

  for (const list of board.lists) {
    const card = Array.isArray(list.cards) ? list.cards.find((item) => item.id === cardId) : undefined;

    if (card) {
      return {
        list,
        card
      };
    }
  }

  return undefined;
}

function assertLatestActivity(items, expectedTitle, expectedBoardId, context) {
  assert(Array.isArray(items) && items.length > 0, `${context} did not include recent activity.`);
  assert(items[0].title === expectedTitle, `${context} did not record the expected latest activity title.`);

  if (expectedBoardId) {
    assert(items[0].boardId === expectedBoardId, `${context} did not record activity for the expected board.`);
  }

  assert(items[0].timeLabel === "Just now", `${context} did not mark the latest activity as Just now.`);
}

function assertWorkspaceBoardOrder(items, context) {
  assert(Array.isArray(items), `${context} did not include workspace boards.`);

  const actualIds = items.map((board) => board.id).join("|");
  const expectedIds = [...items]
    .sort((left, right) => {
      if (left.isStarred !== right.isStarred) {
        return Number(right.isStarred) - Number(left.isStarred);
      }

      return String(left.name || "").localeCompare(String(right.name || ""));
    })
    .map((board) => board.id)
    .join("|");

  assert(
    actualIds === expectedIds,
    `${context} did not keep active workspace boards sorted with starred boards first and names alphabetized inside each star group.`
  );
}

function assertArchivedWorkspaceBoardOrder(items, context) {
  assert(Array.isArray(items), `${context} did not include archived workspace boards.`);

  const actualIds = items.map((board) => board.id).join("|");
  const expectedIds = [...items]
    .sort((left, right) => {
      return new Date(right.archivedAt || 0).getTime() - new Date(left.archivedAt || 0).getTime();
    })
    .map((board) => board.id)
    .join("|");

  assert(
    actualIds === expectedIds,
    `${context} did not keep archived workspace boards sorted from newest archive to oldest archive.`
  );
}

async function run() {
  const smokeEmail = process.env.SMOKE_EMAIL || DEFAULT_SMOKE_EMAIL;
  const smokePassword = process.env.SMOKE_PASSWORD || DEFAULT_SMOKE_PASSWORD;
  const suffix = Date.now().toString(36);
  const registeredName = `Smoke User ${suffix}`;
  const registeredEmail = `smoke.${suffix}@trellis.test`;
  const registeredPassword = `smoke-pass-${suffix}`;
  const cleanupBoardIds = new Set();
  let token = "";

  try {
    logStep("Checking backend health.");
    const health = await request("/health", { expectedStatus: 200 });
    assert(health.status === "success", "Health endpoint did not report success.");

    logStep("Checking backend root response.");
    const root = await request("/", {
      baseUrl: buildServerBaseUrl(),
      expectedStatus: 200
    });
    assert(root.status === "success", "Backend root route did not report success.");
    assert(root.message === "Trellis backend is running.", "Backend root route did not return the expected message.");
    assert(
      typeof root.healthUrl === "string" && root.healthUrl.endsWith("/api/health"),
      "Backend root route did not include a health URL."
    );

    logStep("Checking unknown API route rejection.");
    const missingApiRoute = await request("/missing_smoke_route", {
      expectedStatus: 404
    });
    assert(
      missingApiRoute.message === "API route not found: GET /api/missing_smoke_route",
      "Unknown API route did not return the expected structured 404 message."
    );

    logStep("Checking login validation rejection for an invalid email.");
    const invalidLoginValidation = await request("/auth/login", {
      method: "POST",
      body: {
        email: "not-an-email",
        password: smokePassword
      },
      expectedStatus: 400
    });
    assert(
      invalidLoginValidation.message === "Enter a valid email address.",
      "Login validation did not reject an invalid email as expected."
    );

    logStep("Checking login validation rejection for a missing email.");
    const missingEmailLoginValidation = await request("/auth/login", {
      method: "POST",
      body: {
        email: "",
        password: smokePassword
      },
      expectedStatus: 400
    });
    assert(
      missingEmailLoginValidation.message === "Email is required.",
      "Login validation did not reject a missing email as expected."
    );

    logStep("Checking login validation rejection for a missing password.");
    const missingPasswordLoginValidation = await request("/auth/login", {
      method: "POST",
      body: {
        email: smokeEmail,
        password: ""
      },
      expectedStatus: 400
    });
    assert(
      missingPasswordLoginValidation.message === "Password is required.",
      "Login validation did not reject a missing password as expected."
    );

    logStep("Checking register validation rejection for mismatched passwords.");
    const invalidRegisterValidation = await request("/auth/register", {
      method: "POST",
      body: {
        name: "Smoke Validation User",
        email: `validation.${suffix}@trellis.test`,
        password: "smoke-pass-validation",
        confirmPassword: "smoke-pass-validation-mismatch"
      },
      expectedStatus: 400
    });
    assert(
      invalidRegisterValidation.message === "Passwords do not match.",
      "Register validation did not reject mismatched passwords as expected."
    );

    logStep("Checking register validation rejection for a missing name.");
    const missingNameRegisterValidation = await request("/auth/register", {
      method: "POST",
      body: {
        name: "",
        email: `missingname.${suffix}@trellis.test`,
        password: "smoke-pass-validation",
        confirmPassword: "smoke-pass-validation"
      },
      expectedStatus: 400
    });
    assert(
      missingNameRegisterValidation.message === "Name is required.",
      "Register validation did not reject a missing name as expected."
    );

    logStep("Checking register validation rejection for a short name.");
    const shortNameRegisterValidation = await request("/auth/register", {
      method: "POST",
      body: {
        name: "A",
        email: `shortname.${suffix}@trellis.test`,
        password: "smoke-pass-validation",
        confirmPassword: "smoke-pass-validation"
      },
      expectedStatus: 400
    });
    assert(
      shortNameRegisterValidation.message === "Name must be at least 2 characters.",
      "Register validation did not reject a too-short name as expected."
    );

    logStep("Checking register validation rejection for a missing email.");
    const missingEmailRegisterValidation = await request("/auth/register", {
      method: "POST",
      body: {
        name: "Smoke Validation User",
        email: "",
        password: "smoke-pass-validation",
        confirmPassword: "smoke-pass-validation"
      },
      expectedStatus: 400
    });
    assert(
      missingEmailRegisterValidation.message === "Email is required.",
      "Register validation did not reject a missing email as expected."
    );

    logStep("Checking register validation rejection for an invalid email.");
    const invalidEmailRegisterValidation = await request("/auth/register", {
      method: "POST",
      body: {
        name: "Smoke Validation User",
        email: "not-an-email",
        password: "smoke-pass-validation",
        confirmPassword: "smoke-pass-validation"
      },
      expectedStatus: 400
    });
    assert(
      invalidEmailRegisterValidation.message === "Enter a valid email address.",
      "Register validation did not reject an invalid email as expected."
    );

    logStep("Checking register validation rejection for a short password.");
    const shortPasswordRegisterValidation = await request("/auth/register", {
      method: "POST",
      body: {
        name: "Smoke Validation User",
        email: `shortpass.${suffix}@trellis.test`,
        password: "123",
        confirmPassword: "123"
      },
      expectedStatus: 400
    });
    assert(
      shortPasswordRegisterValidation.message === "Password must be at least 6 characters.",
      "Register validation did not reject a too-short password as expected."
    );

    logStep("Checking register validation rejection for a missing password.");
    const missingPasswordRegisterValidation = await request("/auth/register", {
      method: "POST",
      body: {
        name: "Smoke Validation User",
        email: `missingpass.${suffix}@trellis.test`,
        password: "",
        confirmPassword: ""
      },
      expectedStatus: 400
    });
    assert(
      missingPasswordRegisterValidation.message === "Password is required.",
      "Register validation did not reject a missing password as expected."
    );

    logStep("Checking register validation rejection for a missing confirm password.");
    const missingConfirmRegisterValidation = await request("/auth/register", {
      method: "POST",
      body: {
        name: "Smoke Validation User",
        email: `noconfirm.${suffix}@trellis.test`,
        password: "smoke-pass-validation",
        confirmPassword: ""
      },
      expectedStatus: 400
    });
    assert(
      missingConfirmRegisterValidation.message === "Please confirm your password.",
      "Register validation did not reject a missing confirm password as expected."
    );

    logStep("Checking protected-route auth rejection without a token.");
    const unauthorizedOverview = await request("/workspace/overview", {
      expectedStatus: 401
    });
    assert(
      unauthorizedOverview.message === "Authorization token is required.",
      "Protected workspace route did not reject missing auth as expected."
    );

    logStep("Checking protected-route auth rejection with an invalid token.");
    const invalidTokenOverview = await request("/workspace/overview", {
      token: "not-a-real-token",
      expectedStatus: 401
    });
    assert(
      invalidTokenOverview.message === "Your session is invalid or has expired.",
      "Protected workspace route did not reject an invalid token as expected."
    );

    logStep("Checking auth rejection for an invalid password.");
    const invalidLogin = await request("/auth/login", {
      method: "POST",
      body: {
        email: smokeEmail,
        password: `${smokePassword}-wrong`
      },
      expectedStatus: 401
    });
    assert(
      invalidLogin.message === "Invalid email or password. Try the demo account or a registered user.",
      "Login did not reject an invalid password as expected."
    );

    logStep("Signing in with the smoke-test account.");
    const login = await request("/auth/login", {
      method: "POST",
      body: {
        email: smokeEmail,
        password: smokePassword
      },
      expectedStatus: 200
    });
    token = login.token;
    assert(token, "Login response did not include a token.");

    logStep("Registering a disposable smoke-test account.");
    const register = await request("/auth/register", {
      method: "POST",
      body: {
        name: registeredName,
        email: registeredEmail,
        password: registeredPassword,
        confirmPassword: registeredPassword
      },
      expectedStatus: 201
    });
    assert(register.token, "Register response did not include a token.");
    assert(
      register.user?.email === registeredEmail,
      "Register response did not include the expected smoke-test user."
    );

    logStep("Checking duplicate registration rejection for the smoke-test account.");
    const duplicateRegister = await request("/auth/register", {
      method: "POST",
      body: {
        name: registeredName,
        email: registeredEmail,
        password: registeredPassword,
        confirmPassword: registeredPassword
      },
      expectedStatus: 409
    });
    assert(
      duplicateRegister.message === "An account with this email already exists. Sign in instead.",
      "Register did not reject duplicate email registration as expected."
    );

    logStep("Signing in with the registered smoke-test account.");
    const registeredLogin = await request("/auth/login", {
      method: "POST",
      body: {
        email: registeredEmail,
        password: registeredPassword
      },
      expectedStatus: 200
    });
    token = registeredLogin.token;
    assert(token, "Registered login did not return a token.");
    assert(
      registeredLogin.user?.email === registeredEmail,
      "Registered login did not return the expected smoke-test account."
    );

    logStep("Loading workspace overview for the registered account.");
    const overview = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assert(Array.isArray(overview.workspace?.boards), "Workspace overview did not include boards.");
    assertWorkspaceBoardOrder(overview.workspace?.boards, "Initial workspace overview");
    assertArchivedWorkspaceBoardOrder(overview.workspace?.archivedBoards, "Initial workspace overview");
    assert(
      typeof overview.workspace?.name === "string" && overview.workspace.name.includes(registeredName),
      "Workspace overview did not reflect the registered user session."
    );
    const initialWorkspaceBoardCount = overview.workspace?.stats?.boards;
    const initialWorkspaceMemberCount = overview.workspace?.stats?.members;
    const initialWorkspaceOpenCardCount = overview.workspace?.stats?.openCards;
    assert(typeof initialWorkspaceBoardCount === "number", "Workspace overview did not include board stats.");
    assert(typeof initialWorkspaceMemberCount === "number", "Workspace overview did not include member stats.");
    assert(typeof initialWorkspaceOpenCardCount === "number", "Workspace overview did not include open-card stats.");

    logStep("Checking not-found route rejection for board details.");
    const missingBoardDetails = await request("/boards/board_missing_smoke", {
      token,
      expectedStatus: 404
    });
    assert(
      missingBoardDetails.message === "Board not found for this demo step.",
      "Board details route did not reject a missing board as expected."
    );

    logStep("Checking not-found route rejection for workspace board updates.");
    const missingWorkspaceBoardUpdate = await request("/workspace/boards/board_missing_smoke", {
      method: "PATCH",
      token,
      body: {
        name: `Missing Board ${suffix}`,
        description: `Missing board update smoke payload ${suffix}.`,
        visibility: "Private",
        theme: BOARD_THEME_A
      },
      expectedStatus: 404
    });
    assert(
      missingWorkspaceBoardUpdate.message === "Board not found for this demo step.",
      "Workspace update route did not reject a missing board as expected."
    );

    logStep("Checking not-found route rejection for workspace board archive and restore.");
    const missingWorkspaceBoardArchive = await request("/workspace/boards/board_missing_smoke/archive", {
      method: "POST",
      token,
      expectedStatus: 404
    });
    assert(
      missingWorkspaceBoardArchive.message === "Board not found for this demo step.",
      "Workspace archive route did not reject a missing board as expected."
    );

    const missingWorkspaceBoardRestore = await request("/workspace/boards/board_missing_smoke/restore", {
      method: "POST",
      token,
      expectedStatus: 404
    });
    assert(
      missingWorkspaceBoardRestore.message === "Board not found for this demo step.",
      "Workspace restore route did not reject a missing board as expected."
    );

    const missingWorkspaceBoardStar = await request("/workspace/boards/board_missing_smoke/star", {
      method: "PATCH",
      token,
      expectedStatus: 404
    });
    assert(
      missingWorkspaceBoardStar.message === "Board not found for this demo step.",
      "Workspace star route did not reject a missing board as expected."
    );

    const missingWorkspaceBoardDuplicate = await request("/workspace/boards/board_missing_smoke/duplicate", {
      method: "POST",
      token,
      expectedStatus: 404
    });
    assert(
      missingWorkspaceBoardDuplicate.message === "Board not found for this demo step.",
      "Workspace duplicate route did not reject a missing board as expected."
    );

    const missingWorkspaceBoardDelete = await request("/workspace/boards/board_missing_smoke", {
      method: "DELETE",
      token,
      expectedStatus: 404
    });
    assert(
      missingWorkspaceBoardDelete.message === "Board not found for this demo step.",
      "Workspace delete route did not reject a missing board as expected."
    );

    logStep("Checking workspace board validation rejection.");
    const invalidBoardCreate = await request("/workspace/boards", {
      method: "POST",
      token,
      body: {
        name: "",
        description: `Valid smoke description ${suffix} for board validation coverage.`,
        visibility: "Private",
        theme: BOARD_THEME_A
      },
      expectedStatus: 400
    });
    assert(
      invalidBoardCreate.message === "Board name is required.",
      "Workspace board validation did not reject an empty name as expected."
    );

    const shortBoardNameCreate = await request("/workspace/boards", {
      method: "POST",
      token,
      body: {
        name: "A",
        description: `Valid smoke description ${suffix} for board name validation coverage.`,
        visibility: "Private",
        theme: BOARD_THEME_A
      },
      expectedStatus: 400
    });
    assert(
      shortBoardNameCreate.message === "Board name must be at least 2 characters long.",
      "Workspace board validation did not reject a too-short board name as expected."
    );

    const longBoardNameCreate = await request("/workspace/boards", {
      method: "POST",
      token,
      body: {
        name: "A".repeat(51),
        description: `Valid smoke description ${suffix} for board name length validation coverage.`,
        visibility: "Private",
        theme: BOARD_THEME_A
      },
      expectedStatus: 400
    });
    assert(
      longBoardNameCreate.message === "Board name must be 50 characters or less.",
      "Workspace board validation did not reject an overlong board name as expected."
    );

    const missingBoardDescriptionCreate = await request("/workspace/boards", {
      method: "POST",
      token,
      body: {
        name: `Smoke Description Validation ${suffix}`,
        description: "",
        visibility: "Private",
        theme: BOARD_THEME_A
      },
      expectedStatus: 400
    });
    assert(
      missingBoardDescriptionCreate.message === "Board description is required.",
      "Workspace board validation did not reject a missing description as expected."
    );

    const shortBoardDescriptionCreate = await request("/workspace/boards", {
      method: "POST",
      token,
      body: {
        name: `Smoke Description Validation ${suffix}`,
        description: "Too short",
        visibility: "Private",
        theme: BOARD_THEME_A
      },
      expectedStatus: 400
    });
    assert(
      shortBoardDescriptionCreate.message === "Board description must be at least 10 characters long.",
      "Workspace board validation did not reject a too-short description as expected."
    );

    const longBoardDescriptionCreate = await request("/workspace/boards", {
      method: "POST",
      token,
      body: {
        name: `Smoke Description Validation ${suffix}`,
        description: "A".repeat(181),
        visibility: "Private",
        theme: BOARD_THEME_A
      },
      expectedStatus: 400
    });
    assert(
      longBoardDescriptionCreate.message === "Board description must be 180 characters or less.",
      "Workspace board validation did not reject an overlong description as expected."
    );

    const invalidBoardThemeCreate = await request("/workspace/boards", {
      method: "POST",
      token,
      body: {
        name: `Smoke Theme Validation ${suffix}`,
        description: `Valid smoke description ${suffix} for board theme validation coverage.`,
        visibility: "Private",
        theme: "linear-gradient(135deg, #000000 0%, #ffffff 100%)"
      },
      expectedStatus: 400
    });
    assert(
      invalidBoardThemeCreate.message === "Board theme must be one of the available presets.",
      "Workspace board validation did not reject an invalid theme as expected."
    );

    logStep("Checking nested create rejection for missing boards.");
    const missingBoardListCreate = await request("/boards/board_missing_smoke/lists", {
      method: "POST",
      token,
      body: {
        name: "Missing Board List",
        accent: "#f7b267"
      },
      expectedStatus: 404
    });
    assert(
      missingBoardListCreate.message === "Board not found for this demo step.",
      "Board list creation did not reject a missing board as expected."
    );

    const missingBoardMemberCreate = await request("/boards/board_missing_smoke/members", {
      method: "POST",
      token,
      body: {
        name: `Missing Board Member ${suffix}`
      },
      expectedStatus: 404
    });
    assert(
      missingBoardMemberCreate.message === "Board not found for this demo step.",
      "Board member creation did not reject a missing board as expected."
    );

    logStep("Checking nested action rejection for missing boards.");
    const missingBoardRouteChecks = [
      {
        path: "/boards/board_missing_smoke/members/member_missing_smoke",
        description: "Board member delete route",
        options: { method: "DELETE" }
      },
      {
        path: "/boards/board_missing_smoke/lists/list_missing_smoke",
        description: "Board list update route",
        options: {
          method: "PATCH",
          body: {
            name: `Missing Board List ${suffix}`,
            accent: "#f7b267"
          }
        }
      },
      {
        path: "/boards/board_missing_smoke/lists/list_missing_smoke/duplicate",
        description: "Board list duplicate route",
        options: { method: "POST" }
      },
      {
        path: "/boards/board_missing_smoke/lists/list_missing_smoke/archive",
        description: "Board list archive route",
        options: { method: "POST" }
      },
      {
        path: "/boards/board_missing_smoke/lists/list_missing_smoke/restore",
        description: "Board list restore route",
        options: { method: "POST" }
      },
      {
        path: "/boards/board_missing_smoke/lists/list_missing_smoke/archive",
        description: "Archived board list delete route",
        options: { method: "DELETE" }
      },
      {
        path: "/boards/board_missing_smoke/lists/list_missing_smoke/reorder",
        description: "Board list reorder route",
        options: {
          method: "PATCH",
          body: {
            direction: "right"
          }
        }
      },
      {
        path: "/boards/board_missing_smoke/lists/list_missing_smoke",
        description: "Board list delete route",
        options: { method: "DELETE" }
      },
      {
        path: "/boards/board_missing_smoke/lists/list_missing_smoke/cards",
        description: "Board card create route",
        options: {
          method: "POST",
          body: {
            title: `Missing Board Card ${suffix}`,
            description: `Missing board card payload ${suffix}.`,
            assignee: "",
            label: "Task",
            priority: "medium",
            dueLabel: "No due date"
          }
        }
      },
      {
        path: "/boards/board_missing_smoke/cards/card_missing_smoke",
        description: "Board card update route",
        options: {
          method: "PATCH",
          body: {
            title: `Missing Board Card Updated ${suffix}`,
            description: `Missing board card update payload ${suffix}.`,
            assignee: "",
            label: "Task",
            priority: "medium",
            dueLabel: "No due date"
          }
        }
      },
      {
        path: "/boards/board_missing_smoke/cards/card_missing_smoke/duplicate",
        description: "Board card duplicate route",
        options: { method: "POST" }
      },
      {
        path: "/boards/board_missing_smoke/cards/card_missing_smoke/archive",
        description: "Board card archive route",
        options: { method: "POST" }
      },
      {
        path: "/boards/board_missing_smoke/cards/card_missing_smoke/restore",
        description: "Board card restore route",
        options: { method: "POST" }
      },
      {
        path: "/boards/board_missing_smoke/cards/card_missing_smoke/archive",
        description: "Archived board card delete route",
        options: { method: "DELETE" }
      },
      {
        path: "/boards/board_missing_smoke/cards/card_missing_smoke",
        description: "Board card delete route",
        options: { method: "DELETE" }
      },
      {
        path: "/boards/board_missing_smoke/cards/card_missing_smoke/move",
        description: "Board card move route",
        options: {
          method: "PATCH",
          body: {
            targetListId: "list_target_smoke"
          }
        }
      },
      {
        path: "/boards/board_missing_smoke/cards/card_missing_smoke/reorder",
        description: "Board card reorder route",
        options: {
          method: "PATCH",
          body: {
            direction: "down"
          }
        }
      },
      {
        path: "/boards/board_missing_smoke/cards/card_missing_smoke/comments",
        description: "Board comment create route",
        options: {
          method: "POST",
          body: {
            text: `Missing board comment ${suffix}`
          }
        }
      },
      {
        path: "/boards/board_missing_smoke/cards/card_missing_smoke/comments/comment_missing_smoke",
        description: "Board comment update route",
        options: {
          method: "PATCH",
          body: {
            text: `Missing board comment update ${suffix}`
          }
        }
      },
      {
        path: "/boards/board_missing_smoke/cards/card_missing_smoke/comments/comment_missing_smoke",
        description: "Board comment delete route",
        options: { method: "DELETE" }
      },
      {
        path: "/boards/board_missing_smoke/cards/card_missing_smoke/checklist",
        description: "Board checklist create route",
        options: {
          method: "POST",
          body: {
            text: `Missing board checklist ${suffix}`
          }
        }
      },
      {
        path: "/boards/board_missing_smoke/cards/card_missing_smoke/checklist/check_missing_smoke",
        description: "Board checklist toggle route",
        options: { method: "PATCH" }
      },
      {
        path: "/boards/board_missing_smoke/cards/card_missing_smoke/checklist/check_missing_smoke/text",
        description: "Board checklist update route",
        options: {
          method: "PATCH",
          body: {
            text: `Missing board checklist update ${suffix}`
          }
        }
      },
      {
        path: "/boards/board_missing_smoke/cards/card_missing_smoke/checklist/check_missing_smoke",
        description: "Board checklist delete route",
        options: { method: "DELETE" }
      }
    ];

    for (const check of missingBoardRouteChecks) {
      await assertMissingBoardRoute(check.path, check.description, token, check.options);
    }

    const boardCreate = await request("/workspace/boards", {
      method: "POST",
      token,
      body: {
        name: `Smoke Board ${suffix}`,
        description: `Disposable smoke board ${suffix} for Trellis API verification.`,
        visibility: "Private",
        theme: BOARD_THEME_A
      },
      expectedStatus: 201
    });
    const tempBoardId = boardCreate.board?.id;
    assert(tempBoardId, "Workspace board creation did not return a board id.");
    cleanupBoardIds.add(tempBoardId);
    logStep(`Created disposable board ${tempBoardId}.`);

    const overviewAfterCreate = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assertWorkspaceBoardOrder(overviewAfterCreate.workspace?.boards, "Workspace overview after board creation");
    assertArchivedWorkspaceBoardOrder(
      overviewAfterCreate.workspace?.archivedBoards,
      "Workspace overview after board creation"
    );
    assert(
      overviewAfterCreate.workspace?.stats?.boards === initialWorkspaceBoardCount + 1,
      "Workspace overview did not increment the active board count after board creation."
    );
    assert(
      overviewAfterCreate.workspace?.stats?.members === initialWorkspaceMemberCount + 1,
      "Workspace overview did not increment the member count after creating a board with a new owner."
    );
    assert(
      overviewAfterCreate.workspace?.stats?.openCards === initialWorkspaceOpenCardCount,
      "Workspace overview incorrectly changed open-card totals after creating an empty board."
    );
    assert(
      Boolean(findWorkspaceBoard(overviewAfterCreate.workspace, tempBoardId, "boards")),
      "Workspace overview did not include the newly created board."
    );
    assert(
      !findWorkspaceBoard(overviewAfterCreate.workspace, tempBoardId, "archivedBoards"),
      "Workspace overview incorrectly listed the new board as archived."
    );
    assert(
      findWorkspaceBoard(overviewAfterCreate.workspace, tempBoardId, "boards")?.listCount === 0 &&
        findWorkspaceBoard(overviewAfterCreate.workspace, tempBoardId, "boards")?.cardCount === 0,
      "Workspace board summary did not start with zero lists and zero cards."
    );
    assertLatestActivity(
      overviewAfterCreate.workspace?.recentActivity,
      "Created a new board from the workspace.",
      tempBoardId,
      "Workspace overview after board creation"
    );

    logStep("Loading disposable board details.");
    const createdBoardDetails = await request(`/boards/${tempBoardId}`, {
      token,
      expectedStatus: 200
    });
    assert(Array.isArray(createdBoardDetails.board?.lists), "Board details did not include lists.");
    const initialMemberId = createdBoardDetails.board?.members?.[0]?.id;
    assert(initialMemberId, "Disposable board did not include its initial member.");
    assertLatestActivity(
      createdBoardDetails.board?.recentActivity,
      "Created a new board from the workspace.",
      tempBoardId,
      "Board details after board creation"
    );

    logStep("Checking workspace board update validation rejection.");
    const invalidWorkspaceBoardUpdate = await request(`/workspace/boards/${tempBoardId}`, {
      method: "PATCH",
      token,
      body: {
        name: `Smoke Workspace Update ${suffix}`,
        description: `Workspace route smoke update ${suffix} verifies board editing.`,
        visibility: "Secret",
        theme: BOARD_THEME_B
      },
      expectedStatus: 400
    });
    assert(
      invalidWorkspaceBoardUpdate.message === "Board visibility must be Private, Team, or Workspace.",
      "Workspace board update validation did not reject an invalid visibility as expected."
    );

    const workspaceUpdatedBoardName = `Smoke Workspace Update ${suffix}`;
    const finalBoardName = `Smoke Board Final ${suffix}`;

    logStep("Updating the board from the workspace API.");
    const workspaceBoardUpdate = await request(`/workspace/boards/${tempBoardId}`, {
      method: "PATCH",
      token,
      body: {
        name: workspaceUpdatedBoardName,
        description: `Workspace route smoke update ${suffix} verifies board editing.`,
        visibility: "Team",
        theme: BOARD_THEME_B
      },
      expectedStatus: 200
    });
    assert(
      workspaceBoardUpdate.board?.visibility === "Team",
      "Workspace board update did not persist the new visibility."
    );
    const overviewAfterWorkspaceUpdate = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assertWorkspaceBoardOrder(
      overviewAfterWorkspaceUpdate.workspace?.boards,
      "Workspace overview after workspace board update"
    );
    assert(
      findWorkspaceBoard(overviewAfterWorkspaceUpdate.workspace, tempBoardId, "boards")?.name === workspaceUpdatedBoardName,
      "Workspace overview did not reflect the updated board name after workspace editing."
    );
    assert(
      findWorkspaceBoard(overviewAfterWorkspaceUpdate.workspace, tempBoardId, "boards")?.visibility === "Team",
      "Workspace overview did not reflect the updated board visibility after workspace editing."
    );
    assert(
      findWorkspaceBoard(overviewAfterWorkspaceUpdate.workspace, tempBoardId, "boards")?.theme === BOARD_THEME_B,
      "Workspace overview did not reflect the updated board theme after workspace editing."
    );

    logStep("Updating the board from the board API.");
    const boardRouteUpdate = await request(`/boards/${tempBoardId}`, {
      method: "PATCH",
      token,
      body: {
        name: finalBoardName,
        description: `Board route smoke update ${suffix} verifies the board details API.`,
        visibility: "Workspace",
        theme: BOARD_THEME_A
      },
      expectedStatus: 200
    });
    assert(
      boardRouteUpdate.board?.visibility === "Workspace",
      "Board details update did not persist the new visibility."
    );
    assertLatestActivity(
      boardRouteUpdate.board?.recentActivity,
      "Updated board details.",
      tempBoardId,
      "Board details after board update"
    );
    const overviewAfterBoardUpdate = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assertWorkspaceBoardOrder(overviewAfterBoardUpdate.workspace?.boards, "Workspace overview after board-route update");
    assert(
      findWorkspaceBoard(overviewAfterBoardUpdate.workspace, tempBoardId, "boards")?.name === finalBoardName,
      "Workspace overview did not reflect the board-route name update."
    );
    assert(
      findWorkspaceBoard(overviewAfterBoardUpdate.workspace, tempBoardId, "boards")?.visibility === "Workspace",
      "Workspace overview did not reflect the board-route visibility update."
    );
    assert(
      findWorkspaceBoard(overviewAfterBoardUpdate.workspace, tempBoardId, "boards")?.theme === BOARD_THEME_A,
      "Workspace overview did not reflect the board-route theme update."
    );

    logStep("Toggling the workspace board star.");
    const starredBoard = await request(`/workspace/boards/${tempBoardId}/star`, {
      method: "PATCH",
      token,
      expectedStatus: 200
    });
    assert(starredBoard.board?.isStarred === true, "Board star toggle did not mark the board as starred.");

    const overviewAfterStar = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assertWorkspaceBoardOrder(overviewAfterStar.workspace?.boards, "Workspace overview after starring a board");
    assert(
      findWorkspaceBoard(overviewAfterStar.workspace, tempBoardId, "boards")?.isStarred === true,
      "Workspace overview did not show the board as starred after toggling the star."
    );
    assert(
      findWorkspaceBoard(overviewAfterStar.workspace, tempBoardId, "boards")?.name === finalBoardName &&
        findWorkspaceBoard(overviewAfterStar.workspace, tempBoardId, "boards")?.visibility === "Workspace" &&
        findWorkspaceBoard(overviewAfterStar.workspace, tempBoardId, "boards")?.theme === BOARD_THEME_A,
      "Workspace overview did not preserve the latest board summary fields after starring the board."
    );
    assertLatestActivity(
      overviewAfterStar.workspace?.recentActivity,
      "Starred this board from the workspace.",
      tempBoardId,
      "Workspace overview after starring a board"
    );

    logStep("Creating disposable board lists.");
    const listAResponse = await request(`/boards/${tempBoardId}/lists`, {
      method: "POST",
      token,
      body: {
        name: "Inbox",
        accent: "#f7b267"
      },
      expectedStatus: 201
    });
    const listAId = listAResponse.list?.id;
    assert(listAId, "First list creation did not return a list id.");

    logStep("Checking board list validation rejection.");
    const invalidListCreate = await request(`/boards/${tempBoardId}/lists`, {
      method: "POST",
      token,
      body: {
        name: "",
        accent: "#f7b267"
      },
      expectedStatus: 400
    });
    assert(
      invalidListCreate.message === "List name is required.",
      "Board list validation did not reject an empty list name as expected."
    );

    const shortListNameCreate = await request(`/boards/${tempBoardId}/lists`, {
      method: "POST",
      token,
      body: {
        name: "A",
        accent: "#f7b267"
      },
      expectedStatus: 400
    });
    assert(
      shortListNameCreate.message === "List name must be at least 2 characters long.",
      "Board list validation did not reject a too-short list name as expected."
    );

    const invalidListAccentCreate = await request(`/boards/${tempBoardId}/lists`, {
      method: "POST",
      token,
      body: {
        name: "Accent Check",
        accent: "orange"
      },
      expectedStatus: 400
    });
    assert(
      invalidListAccentCreate.message === "Accent color must be a valid hex color.",
      "Board list validation did not reject an invalid accent color on create as expected."
    );

    logStep("Checking list reorder validation rejection.");
    const invalidListReorder = await request(`/boards/${tempBoardId}/lists/${listAId}/reorder`, {
      method: "PATCH",
      token,
      body: {
        direction: "up"
      },
      expectedStatus: 400
    });
    assert(
      invalidListReorder.message === "Direction must be either left or right.",
      "List reorder validation did not reject an invalid direction as expected."
    );

    logStep("Checking list reorder edge rejection.");
    const leftEdgeListReorder = await request(`/boards/${tempBoardId}/lists/${listAId}/reorder`, {
      method: "PATCH",
      token,
      body: {
        direction: "left"
      },
      expectedStatus: 400
    });
    assert(
      leftEdgeListReorder.message === "List is already at the left edge.",
      "List reorder did not reject a left-edge move as expected."
    );

    logStep("Checking not-found route rejection for board list updates.");
    const missingListUpdate = await request(`/boards/${tempBoardId}/lists/list_missing_smoke`, {
      method: "PATCH",
      token,
      body: {
        name: "Missing List",
        accent: "#f7b267"
      },
      expectedStatus: 404
    });
    assert(
      missingListUpdate.message === "List not found on this board.",
      "Board list update route did not reject a missing list as expected."
    );

    const missingListDuplicate = await request(`/boards/${tempBoardId}/lists/list_missing_smoke/duplicate`, {
      method: "POST",
      token,
      expectedStatus: 404
    });
    assert(
      missingListDuplicate.message === "List not found on this board.",
      "Board list duplicate route did not reject a missing list as expected."
    );

    const missingListArchive = await request(`/boards/${tempBoardId}/lists/list_missing_smoke/archive`, {
      method: "POST",
      token,
      expectedStatus: 404
    });
    assert(
      missingListArchive.message === "List not found on this board.",
      "Board list archive route did not reject a missing list as expected."
    );

    const missingListDelete = await request(`/boards/${tempBoardId}/lists/list_missing_smoke`, {
      method: "DELETE",
      token,
      expectedStatus: 404
    });
    assert(
      missingListDelete.message === "List not found on this board.",
      "Board list delete route did not reject a missing list as expected."
    );

    const missingListReorder = await request(`/boards/${tempBoardId}/lists/list_missing_smoke/reorder`, {
      method: "PATCH",
      token,
      body: {
        direction: "right"
      },
      expectedStatus: 404
    });
    assert(
      missingListReorder.message === "List not found on this board.",
      "Board list reorder route did not reject a missing list as expected."
    );

    const listBResponse = await request(`/boards/${tempBoardId}/lists`, {
      method: "POST",
      token,
      body: {
        name: "Done",
        accent: "#4f9d9d"
      },
      expectedStatus: 201
    });
    const listBId = listBResponse.list?.id;
    assert(listBId, "Second list creation did not return a list id.");

    const listCResponse = await request(`/boards/${tempBoardId}/lists`, {
      method: "POST",
      token,
      body: {
        name: "Spare",
        accent: "#a3bffa"
      },
      expectedStatus: 201
    });
    const listCId = listCResponse.list?.id;
    assert(listCId, "Third list creation did not return a list id.");

    const listDResponse = await request(`/boards/${tempBoardId}/lists`, {
      method: "POST",
      token,
      body: {
        name: "Archive Bin",
        accent: "#f28482"
      },
      expectedStatus: 201
    });
    const listDId = listDResponse.list?.id;
    assert(listDId, "Fourth list creation did not return a list id.");
    const boardAfterListCreate = await request(`/boards/${tempBoardId}`, {
      token,
      expectedStatus: 200
    });
    assert(boardAfterListCreate.board?.lists?.length === 4, "Board details did not include all newly created lists.");
    assert(
      boardAfterListCreate.board?.lists?.map((list) => list.id).join(",") ===
        [listAId, listBId, listCId, listDId].join(","),
      "Board details did not preserve the expected initial list order."
    );
    assertLatestActivity(
      boardAfterListCreate.board?.recentActivity,
      'Created list "Archive Bin".',
      tempBoardId,
      "Board details after list creation"
    );
    const overviewAfterListCreate = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assert(
      findWorkspaceBoard(overviewAfterListCreate.workspace, tempBoardId, "boards")?.listCount === 4,
      "Workspace board summary did not reflect the created list count."
    );
    assert(
      findWorkspaceBoard(overviewAfterListCreate.workspace, tempBoardId, "boards")?.cardCount === 0,
      "Workspace board summary incorrectly changed card count after list creation."
    );

    logStep("Updating and reordering lists.");
    const invalidListUpdate = await request(`/boards/${tempBoardId}/lists/${listAId}`, {
      method: "PATCH",
      token,
      body: {
        name: "Ready Queue",
        accent: "orange"
      },
      expectedStatus: 400
    });
    assert(
      invalidListUpdate.message === "Accent color must be a valid hex color.",
      "List update validation did not reject an invalid accent color as expected."
    );

    const shortListNameUpdate = await request(`/boards/${tempBoardId}/lists/${listAId}`, {
      method: "PATCH",
      token,
      body: {
        name: "A",
        accent: "#a1c181"
      },
      expectedStatus: 400
    });
    assert(
      shortListNameUpdate.message === "List name must be at least 2 characters long.",
      "List update validation did not reject a too-short name as expected."
    );

    const updatedListA = await request(`/boards/${tempBoardId}/lists/${listAId}`, {
      method: "PATCH",
      token,
      body: {
        name: "Ready Queue",
        accent: "#a1c181"
      },
      expectedStatus: 200
    });
    assert(updatedListA.list?.name === "Ready Queue", "List update did not persist the new list name.");

    const reorderedList = await request(`/boards/${tempBoardId}/lists/${listAId}/reorder`, {
      method: "PATCH",
      token,
      body: {
        direction: "right"
      },
      expectedStatus: 200
    });
    assert(
      reorderedList.board?.lists?.[1]?.id === listAId,
      "List reorder did not move the list to the expected position."
    );
    assert(
      reorderedList.board?.lists?.[0]?.id === listBId,
      "List reorder did not leave the expected list at the front of the board."
    );

    logStep("Adding and removing a board member.");
    const invalidMemberCreate = await request(`/boards/${tempBoardId}/members`, {
      method: "POST",
      token,
      body: {
        name: "A"
      },
      expectedStatus: 400
    });
    assert(
      invalidMemberCreate.message === "Member name must be at least 2 characters long.",
      "Board member validation did not reject a too-short name as expected."
    );

    const longMemberCreate = await request(`/boards/${tempBoardId}/members`, {
      method: "POST",
      token,
      body: {
        name: "A".repeat(41)
      },
      expectedStatus: 400
    });
    assert(
      longMemberCreate.message === "Member name must be 40 characters or less.",
      "Board member validation did not reject an overlong name as expected."
    );

    const lastMemberDelete = await request(`/boards/${tempBoardId}/members/${initialMemberId}`, {
      method: "DELETE",
      token,
      expectedStatus: 400
    });
    assert(
      lastMemberDelete.message === "At least one member must stay on the board.",
      "Board member removal did not protect the last member as expected."
    );

    const duplicateMember = await request(`/boards/${tempBoardId}/members`, {
      method: "POST",
      token,
      body: {
        name: registeredName
      },
      expectedStatus: 409
    });
    assert(
      duplicateMember.message === "That member already exists on this board.",
      "Board member creation did not reject duplicate names as expected."
    );

    const newMember = await request(`/boards/${tempBoardId}/members`, {
      method: "POST",
      token,
      body: {
        name: `Smoke Member ${suffix}`
      },
      expectedStatus: 201
    });
    const memberId = newMember.member?.id;
    assert(memberId, "Board member creation did not return a member id.");
    assert(
      newMember.board?.members?.some((member) => member.id === memberId),
      "Board member creation did not include the new member in board details."
    );
    const overviewAfterMemberAdd = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assert(
      overviewAfterMemberAdd.workspace?.stats?.members === initialWorkspaceMemberCount + 2,
      "Workspace overview did not increment member totals after adding a new board member."
    );
    assert(
      findWorkspaceBoard(overviewAfterMemberAdd.workspace, tempBoardId, "boards")?.members?.length === 2,
      "Workspace board summary did not reflect the added board member."
    );

    const removedMember = await request(`/boards/${tempBoardId}/members/${memberId}`, {
      method: "DELETE",
      token,
      expectedStatus: 200
    });
    assert(
      !removedMember.board?.members?.some((member) => member.id === memberId),
      "Board member deletion did not remove the member from board details."
    );
    assertLatestActivity(
      removedMember.board?.recentActivity,
      `Removed member Smoke Member ${suffix}.`,
      tempBoardId,
      "Board details after member deletion"
    );
    const overviewAfterMemberDelete = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assert(
      overviewAfterMemberDelete.workspace?.stats?.members === initialWorkspaceMemberCount + 1,
      "Workspace overview did not restore member totals after removing the extra board member."
    );
    assert(
      findWorkspaceBoard(overviewAfterMemberDelete.workspace, tempBoardId, "boards")?.members?.length === 1,
      "Workspace board summary did not reflect the removed board member."
    );

    logStep("Checking missing-member rejection.");
    const missingMemberDelete = await request(`/boards/${tempBoardId}/members/member_missing_smoke`, {
      method: "DELETE",
      token,
      expectedStatus: 404
    });
    assert(
      missingMemberDelete.message === "Member not found on this board.",
      "Board member delete did not reject a missing member as expected."
    );

    logStep("Creating and updating a card.");
    const missingListCardCreate = await request(`/boards/${tempBoardId}/lists/list_missing_smoke/cards`, {
      method: "POST",
      token,
      body: {
        title: `Missing List Card ${suffix}`,
        description: `Missing list card payload ${suffix}.`,
        assignee: "",
        label: "Task",
        priority: "medium",
        dueLabel: "No due date"
      },
      expectedStatus: 404
    });
    assert(
      missingListCardCreate.message === "List not found on this board.",
      "Card creation did not reject a missing list as expected."
    );

    const cardCreate = await request(`/boards/${tempBoardId}/lists/${listAId}/cards`, {
      method: "POST",
      token,
      body: {
        title: `Smoke Card ${suffix}`,
        description: `Primary smoke card ${suffix} for board CRUD coverage.`,
        assignee: login.user?.name || "Demo User",
        label: "Smoke",
        priority: "high",
        dueLabel: "Due tomorrow"
      },
      expectedStatus: 201
    });
    const cardId = cardCreate.card?.id;
    assert(cardId, "Card creation did not return a card id.");
    assert(
      findBoardCard(cardCreate.board, cardId)?.list?.id === listAId,
      "Card creation did not place the new card in the expected list."
    );
    assert(cardCreate.board?.progress?.dueSoonCount === 1, "Board progress did not reflect the due-soon card.");
    assertLatestActivity(
      cardCreate.board?.recentActivity,
      `Created card "Smoke Card ${suffix}" in Ready Queue.`,
      tempBoardId,
      "Board details after card creation"
    );
    const overviewAfterCardCreate = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assert(
      overviewAfterCardCreate.workspace?.stats?.openCards === initialWorkspaceOpenCardCount + 1,
      "Workspace overview did not increment open-card totals after creating a card."
    );
    assert(
      findWorkspaceBoard(overviewAfterCardCreate.workspace, tempBoardId, "boards")?.cardCount === 1,
      "Workspace board summary did not reflect the created card count."
    );
    assert(
      findWorkspaceBoard(overviewAfterCardCreate.workspace, tempBoardId, "boards")?.progress?.dueSoonCount === 1,
      "Workspace board summary did not reflect due-soon progress after card creation."
    );

    logStep("Checking card validation rejection.");
    const invalidCardCreate = await request(`/boards/${tempBoardId}/lists/${listAId}/cards`, {
      method: "POST",
      token,
      body: {
        title: "",
        description: "Invalid card payload for smoke validation coverage.",
        assignee: "",
        label: "Task",
        priority: "medium",
        dueLabel: "No due date"
      },
      expectedStatus: 400
    });
    assert(
      invalidCardCreate.message === "Card title is required.",
      "Card validation did not reject an empty title as expected."
    );

    const shortTitleCardCreate = await request(`/boards/${tempBoardId}/lists/${listAId}/cards`, {
      method: "POST",
      token,
      body: {
        title: "Hi",
        description: "Short-title card payload for smoke validation coverage.",
        assignee: "",
        label: "Task",
        priority: "medium",
        dueLabel: "No due date"
      },
      expectedStatus: 400
    });
    assert(
      shortTitleCardCreate.message === "Card title must be at least 3 characters long.",
      "Card validation did not reject a too-short title on create as expected."
    );

    const invalidPriorityCardCreate = await request(`/boards/${tempBoardId}/lists/${listAId}/cards`, {
      method: "POST",
      token,
      body: {
        title: `Priority Check ${suffix}`,
        description: "Invalid-priority card payload for smoke validation coverage.",
        assignee: "",
        label: "Task",
        priority: "urgent",
        dueLabel: "No due date"
      },
      expectedStatus: 400
    });
    assert(
      invalidPriorityCardCreate.message === "Priority must be low, medium, or high.",
      "Card validation did not reject an invalid priority on create as expected."
    );

    const longAssigneeCardCreate = await request(`/boards/${tempBoardId}/lists/${listAId}/cards`, {
      method: "POST",
      token,
      body: {
        title: `Assignee Check ${suffix}`,
        description: "Overlong-assignee card payload for smoke validation coverage.",
        assignee: "A".repeat(41),
        label: "Task",
        priority: "medium",
        dueLabel: "No due date"
      },
      expectedStatus: 400
    });
    assert(
      longAssigneeCardCreate.message === "Assignee name must be 40 characters or less.",
      "Card validation did not reject an overlong assignee on create as expected."
    );

    logStep("Checking card reorder validation rejection.");
    const invalidCardReorder = await request(`/boards/${tempBoardId}/cards/${cardId}/reorder`, {
      method: "PATCH",
      token,
      body: {
        direction: "left"
      },
      expectedStatus: 400
    });
    assert(
      invalidCardReorder.message === "Direction must be either up or down.",
      "Card reorder validation did not reject an invalid direction as expected."
    );

    logStep("Checking card move validation rejection.");
    const invalidCardMove = await request(`/boards/${tempBoardId}/cards/${cardId}/move`, {
      method: "PATCH",
      token,
      body: {
        targetListId: ""
      },
      expectedStatus: 400
    });
    assert(
      invalidCardMove.message === "Target list is required.",
      "Card move validation did not reject an empty target list as expected."
    );

    logStep("Checking same-list card move rejection.");
    const sameListCardMove = await request(`/boards/${tempBoardId}/cards/${cardId}/move`, {
      method: "PATCH",
      token,
      body: {
        targetListId: listAId
      },
      expectedStatus: 400
    });
    assert(
      sameListCardMove.message === "Card is already in that list.",
      "Card move did not reject a same-list move as expected."
    );

    logStep("Checking missing-target-list rejection for card moves.");
    const missingTargetListMove = await request(`/boards/${tempBoardId}/cards/${cardId}/move`, {
      method: "PATCH",
      token,
      body: {
        targetListId: "list_missing_smoke"
      },
      expectedStatus: 404
    });
    assert(
      missingTargetListMove.message === "Target list not found on this board.",
      "Card move did not reject a missing target list as expected."
    );

    logStep("Checking card reorder edge rejection.");
    const topEdgeCardReorder = await request(`/boards/${tempBoardId}/cards/${cardId}/reorder`, {
      method: "PATCH",
      token,
      body: {
        direction: "up"
      },
      expectedStatus: 400
    });
    assert(
      topEdgeCardReorder.message === "Card is already at the top.",
      "Card reorder did not reject a top-edge move as expected."
    );

    logStep("Checking not-found route rejection for card updates.");
    const missingCardUpdate = await request(`/boards/${tempBoardId}/cards/card_missing_smoke`, {
      method: "PATCH",
      token,
      body: {
        title: `Missing Card ${suffix}`,
        description: `Missing card update smoke payload ${suffix}.`,
        assignee: "",
        label: "Task",
        priority: "medium",
        dueLabel: "No due date"
      },
      expectedStatus: 404
    });
    assert(
      missingCardUpdate.message === "Card not found on this board.",
      "Board card update route did not reject a missing card as expected."
    );

    const missingCardDuplicate = await request(`/boards/${tempBoardId}/cards/card_missing_smoke/duplicate`, {
      method: "POST",
      token,
      expectedStatus: 404
    });
    assert(
      missingCardDuplicate.message === "Card not found on this board.",
      "Board card duplicate route did not reject a missing card as expected."
    );

    const missingCardArchive = await request(`/boards/${tempBoardId}/cards/card_missing_smoke/archive`, {
      method: "POST",
      token,
      expectedStatus: 404
    });
    assert(
      missingCardArchive.message === "Card not found on this board.",
      "Board card archive route did not reject a missing card as expected."
    );

    const missingCardDelete = await request(`/boards/${tempBoardId}/cards/card_missing_smoke`, {
      method: "DELETE",
      token,
      expectedStatus: 404
    });
    assert(
      missingCardDelete.message === "Card not found on this board.",
      "Board card delete route did not reject a missing card as expected."
    );

    const missingCardMove = await request(`/boards/${tempBoardId}/cards/card_missing_smoke/move`, {
      method: "PATCH",
      token,
      body: {
        targetListId: listBId
      },
      expectedStatus: 404
    });
    assert(
      missingCardMove.message === "Card not found on this board.",
      "Card move route did not reject a missing card as expected."
    );

    const missingCardReorder = await request(`/boards/${tempBoardId}/cards/card_missing_smoke/reorder`, {
      method: "PATCH",
      token,
      body: {
        direction: "down"
      },
      expectedStatus: 404
    });
    assert(
      missingCardReorder.message === "Card not found on this board.",
      "Card reorder route did not reject a missing card as expected."
    );

    const invalidCardUpdate = await request(`/boards/${tempBoardId}/cards/${cardId}`, {
      method: "PATCH",
      token,
      body: {
        title: `Smoke Card Updated ${suffix}`,
        description: `Updated smoke card ${suffix} for card editing coverage.`,
        assignee: "QA",
        label: "Regression",
        priority: "urgent",
        dueLabel: "Due Friday"
      },
      expectedStatus: 400
    });
    assert(
      invalidCardUpdate.message === "Priority must be low, medium, or high.",
      "Card update validation did not reject an invalid priority as expected."
    );

    const shortTitleCardUpdate = await request(`/boards/${tempBoardId}/cards/${cardId}`, {
      method: "PATCH",
      token,
      body: {
        title: "Hi",
        description: `Updated smoke card ${suffix} for card editing coverage.`,
        assignee: "QA",
        label: "Regression",
        priority: "medium",
        dueLabel: "Due Friday"
      },
      expectedStatus: 400
    });
    assert(
      shortTitleCardUpdate.message === "Card title must be at least 3 characters long.",
      "Card update validation did not reject a too-short title as expected."
    );

    const longAssigneeCardUpdate = await request(`/boards/${tempBoardId}/cards/${cardId}`, {
      method: "PATCH",
      token,
      body: {
        title: `Smoke Card Updated ${suffix}`,
        description: `Updated smoke card ${suffix} for card editing coverage.`,
        assignee: "A".repeat(41),
        label: "Regression",
        priority: "medium",
        dueLabel: "Due Friday"
      },
      expectedStatus: 400
    });
    assert(
      longAssigneeCardUpdate.message === "Assignee name must be 40 characters or less.",
      "Card update validation did not reject an overlong assignee as expected."
    );

    const updatedCard = await request(`/boards/${tempBoardId}/cards/${cardId}`, {
      method: "PATCH",
      token,
      body: {
        title: `Smoke Card Updated ${suffix}`,
        description: `Updated smoke card ${suffix} for card editing coverage.`,
        assignee: "QA",
        label: "Regression",
        priority: "medium",
        dueLabel: "Due Friday"
      },
      expectedStatus: 200
    });
    assert(
      updatedCard.card?.title === `Smoke Card Updated ${suffix}`,
      "Card update did not persist the new title."
    );
    assert(
      findBoardCard(updatedCard.board, cardId)?.card?.title === `Smoke Card Updated ${suffix}`,
      "Board details did not reflect the updated card title."
    );

    logStep("Creating, updating, and deleting a comment.");
    const createdComment = await request(`/boards/${tempBoardId}/cards/${cardId}/comments`, {
      method: "POST",
      token,
      body: {
        text: `Smoke comment ${suffix}`
      },
      expectedStatus: 201
    });
    const commentId = createdComment.comment?.id;
    assert(commentId, "Comment creation did not return a comment id.");
    assert(
      findBoardCard(createdComment.board, cardId)?.card?.comments?.some((comment) => comment.id === commentId),
      "Comment creation did not persist the new comment in board details."
    );

    logStep("Checking comment validation rejection.");
    const invalidCommentCreate = await request(`/boards/${tempBoardId}/cards/${cardId}/comments`, {
      method: "POST",
      token,
      body: {
        text: ""
      },
      expectedStatus: 400
    });
    assert(
      invalidCommentCreate.message === "Comment text is required.",
      "Comment validation did not reject empty text as expected."
    );

    const shortCommentCreate = await request(`/boards/${tempBoardId}/cards/${cardId}/comments`, {
      method: "POST",
      token,
      body: {
        text: "A"
      },
      expectedStatus: 400
    });
    assert(
      shortCommentCreate.message === "Comment must be at least 2 characters long.",
      "Comment validation did not reject a too-short comment on create as expected."
    );

    const longCommentCreate = await request(`/boards/${tempBoardId}/cards/${cardId}/comments`, {
      method: "POST",
      token,
      body: {
        text: "A".repeat(241)
      },
      expectedStatus: 400
    });
    assert(
      longCommentCreate.message === "Comment must be 240 characters or less.",
      "Comment validation did not reject an overlong comment on create as expected."
    );

    logStep("Checking not-found route rejection for comment creation on a missing card.");
    const missingCardCommentCreate = await request(`/boards/${tempBoardId}/cards/card_missing_smoke/comments`, {
      method: "POST",
      token,
      body: {
        text: `Missing card comment ${suffix}`
      },
      expectedStatus: 404
    });
    assert(
      missingCardCommentCreate.message === "Card not found on this board.",
      "Comment creation route did not reject a missing card as expected."
    );

    logStep("Checking missing-comment rejection.");
    const missingCommentUpdate = await request(`/boards/${tempBoardId}/cards/${cardId}/comments/comment_missing_smoke`, {
      method: "PATCH",
      token,
      body: {
        text: `Missing comment update ${suffix}`
      },
      expectedStatus: 404
    });
    assert(
      missingCommentUpdate.message === "Comment not found on this card.",
      "Comment update route did not reject a missing comment as expected."
    );

    const missingCommentDelete = await request(`/boards/${tempBoardId}/cards/${cardId}/comments/comment_missing_smoke`, {
      method: "DELETE",
      token,
      expectedStatus: 404
    });
    assert(
      missingCommentDelete.message === "Comment not found on this card.",
      "Comment delete route did not reject a missing comment as expected."
    );

    const invalidCommentUpdate = await request(`/boards/${tempBoardId}/cards/${cardId}/comments/${commentId}`, {
      method: "PATCH",
      token,
      body: {
        text: "A"
      },
      expectedStatus: 400
    });
    assert(
      invalidCommentUpdate.message === "Comment must be at least 2 characters long.",
      "Comment update validation did not reject a too-short comment as expected."
    );

    const longCommentUpdate = await request(`/boards/${tempBoardId}/cards/${cardId}/comments/${commentId}`, {
      method: "PATCH",
      token,
      body: {
        text: "A".repeat(241)
      },
      expectedStatus: 400
    });
    assert(
      longCommentUpdate.message === "Comment must be 240 characters or less.",
      "Comment update validation did not reject an overlong comment as expected."
    );

    const updatedComment = await request(`/boards/${tempBoardId}/cards/${cardId}/comments/${commentId}`, {
      method: "PATCH",
      token,
      body: {
        text: `Smoke comment updated ${suffix}`
      },
      expectedStatus: 200
    });
    assert(
      findBoardCard(updatedComment.board, cardId)?.card?.comments?.some(
        (comment) => comment.id === commentId && comment.text === `Smoke comment updated ${suffix}`
      ),
      "Comment update did not persist the new comment text in board details."
    );
    assertLatestActivity(
      updatedComment.board?.recentActivity,
      `Edited a comment on "Smoke Card Updated ${suffix}".`,
      tempBoardId,
      "Board details after comment update"
    );

    const deletedComment = await request(`/boards/${tempBoardId}/cards/${cardId}/comments/${commentId}`, {
      method: "DELETE",
      token,
      expectedStatus: 200
    });
    assert(
      !findBoardCard(deletedComment.board, cardId)?.card?.comments?.some((comment) => comment.id === commentId),
      "Comment deletion did not remove the comment from board details."
    );

    logStep("Creating, toggling, editing, and deleting a checklist item.");
    const checklistCreate = await request(`/boards/${tempBoardId}/cards/${cardId}/checklist`, {
      method: "POST",
      token,
      body: {
        text: `Smoke checklist ${suffix}`
      },
      expectedStatus: 201
    });
    const checklistId = checklistCreate.checklistItem?.id;
    assert(checklistId, "Checklist creation did not return an item id.");
    assert(
      findBoardCard(checklistCreate.board, cardId)?.card?.checklist?.some((item) => item.id === checklistId),
      "Checklist creation did not persist the new item in board details."
    );

    logStep("Checking checklist validation rejection.");
    const invalidChecklistCreate = await request(`/boards/${tempBoardId}/cards/${cardId}/checklist`, {
      method: "POST",
      token,
      body: {
        text: ""
      },
      expectedStatus: 400
    });
    assert(
      invalidChecklistCreate.message === "Checklist item text is required.",
      "Checklist validation did not reject empty text as expected."
    );

    const shortChecklistCreate = await request(`/boards/${tempBoardId}/cards/${cardId}/checklist`, {
      method: "POST",
      token,
      body: {
        text: "A"
      },
      expectedStatus: 400
    });
    assert(
      shortChecklistCreate.message === "Checklist item must be at least 2 characters long.",
      "Checklist validation did not reject a too-short item on create as expected."
    );

    const longChecklistCreate = await request(`/boards/${tempBoardId}/cards/${cardId}/checklist`, {
      method: "POST",
      token,
      body: {
        text: "A".repeat(101)
      },
      expectedStatus: 400
    });
    assert(
      longChecklistCreate.message === "Checklist item must be 100 characters or less.",
      "Checklist validation did not reject an overlong item on create as expected."
    );

    const missingCardChecklistCreate = await request(`/boards/${tempBoardId}/cards/card_missing_smoke/checklist`, {
      method: "POST",
      token,
      body: {
        text: `Missing card checklist ${suffix}`
      },
      expectedStatus: 404
    });
    assert(
      missingCardChecklistCreate.message === "Card not found on this board.",
      "Checklist creation did not reject a missing card as expected."
    );

    logStep("Checking missing-checklist-item rejection.");
    const missingChecklistToggle = await request(`/boards/${tempBoardId}/cards/${cardId}/checklist/check_missing_smoke`, {
      method: "PATCH",
      token,
      expectedStatus: 404
    });
    assert(
      missingChecklistToggle.message === "Checklist item not found on this card.",
      "Checklist toggle route did not reject a missing checklist item as expected."
    );

    const missingChecklistUpdate = await request(`/boards/${tempBoardId}/cards/${cardId}/checklist/check_missing_smoke/text`, {
      method: "PATCH",
      token,
      body: {
        text: `Missing checklist update ${suffix}`
      },
      expectedStatus: 404
    });
    assert(
      missingChecklistUpdate.message === "Checklist item not found on this card.",
      "Checklist text update route did not reject a missing checklist item as expected."
    );

    const missingChecklistDelete = await request(`/boards/${tempBoardId}/cards/${cardId}/checklist/check_missing_smoke`, {
      method: "DELETE",
      token,
      expectedStatus: 404
    });
    assert(
      missingChecklistDelete.message === "Checklist item not found on this card.",
      "Checklist delete route did not reject a missing checklist item as expected."
    );

    const invalidChecklistUpdate = await request(`/boards/${tempBoardId}/cards/${cardId}/checklist/${checklistId}/text`, {
      method: "PATCH",
      token,
      body: {
        text: "A"
      },
      expectedStatus: 400
    });
    assert(
      invalidChecklistUpdate.message === "Checklist item must be at least 2 characters long.",
      "Checklist update validation did not reject a too-short item as expected."
    );

    const longChecklistUpdate = await request(`/boards/${tempBoardId}/cards/${cardId}/checklist/${checklistId}/text`, {
      method: "PATCH",
      token,
      body: {
        text: "A".repeat(101)
      },
      expectedStatus: 400
    });
    assert(
      longChecklistUpdate.message === "Checklist item must be 100 characters or less.",
      "Checklist update validation did not reject an overlong item as expected."
    );

    const toggledChecklist = await request(`/boards/${tempBoardId}/cards/${cardId}/checklist/${checklistId}`, {
      method: "PATCH",
      token,
      expectedStatus: 200
    });
    assert(
      findBoardCard(toggledChecklist.board, cardId)?.card?.checklist?.some(
        (item) => item.id === checklistId && item.completed === true
      ),
      "Checklist toggle did not mark the item as completed in board details."
    );

    const updatedChecklist = await request(`/boards/${tempBoardId}/cards/${cardId}/checklist/${checklistId}/text`, {
      method: "PATCH",
      token,
      body: {
        text: `Smoke checklist updated ${suffix}`
      },
      expectedStatus: 200
    });
    assert(
      findBoardCard(updatedChecklist.board, cardId)?.card?.checklist?.some(
        (item) => item.id === checklistId && item.text === `Smoke checklist updated ${suffix}`
      ),
      "Checklist text update did not persist the new text in board details."
    );

    const deletedChecklist = await request(`/boards/${tempBoardId}/cards/${cardId}/checklist/${checklistId}`, {
      method: "DELETE",
      token,
      expectedStatus: 200
    });
    assert(
      !findBoardCard(deletedChecklist.board, cardId)?.card?.checklist?.some((item) => item.id === checklistId),
      "Checklist deletion did not remove the item from board details."
    );
    assertLatestActivity(
      deletedChecklist.board?.recentActivity,
      `Removed a checklist item from "Smoke Card Updated ${suffix}".`,
      tempBoardId,
      "Board details after checklist deletion"
    );

    logStep("Duplicating, reordering, moving, archiving, restoring, and deleting cards.");
    const duplicatedCard = await request(`/boards/${tempBoardId}/cards/${cardId}/duplicate`, {
      method: "POST",
      token,
      expectedStatus: 201
    });
    const duplicatedCardId = duplicatedCard.card?.id;
    assert(duplicatedCardId, "Card duplication did not return the duplicated card id.");

    const reorderedCard = await request(`/boards/${tempBoardId}/cards/${duplicatedCardId}/reorder`, {
      method: "PATCH",
      token,
      body: {
        direction: "up"
      },
      expectedStatus: 200
    });
    assert(
      findBoardList(reorderedCard.board, listAId)?.cards?.[0]?.id === duplicatedCardId,
      "Card reorder did not move the duplicated card to the expected top position."
    );

    const archivedCardSeed = await request(`/boards/${tempBoardId}/lists/${listAId}/cards`, {
      method: "POST",
      token,
      body: {
        title: `Smoke Archived Card ${suffix}`,
        description: `Disposable archived card ${suffix} for archive deletion coverage.`,
        assignee: "",
        label: "Cleanup",
        priority: "low",
        dueLabel: "No due date"
      },
      expectedStatus: 201
    });
    const archivedCardSeedId = archivedCardSeed.card?.id;
    assert(archivedCardSeedId, "Archived-card seed did not return a card id.");

    const archivedCardSeedResult = await request(`/boards/${tempBoardId}/cards/${archivedCardSeedId}/archive`, {
      method: "POST",
      token,
      expectedStatus: 200
    });
    assert(
      archivedCardSeedResult.board?.archivedCards?.some((card) => card.id === archivedCardSeedId),
      "Card archive did not move the archived seed card into archived cards."
    );

    const deletedArchivedCardSeed = await request(`/boards/${tempBoardId}/cards/${archivedCardSeedId}/archive`, {
      method: "DELETE",
      token,
      expectedStatus: 200
    });
    assert(
      !deletedArchivedCardSeed.board?.archivedCards?.some((card) => card.id === archivedCardSeedId),
      "Archived card deletion did not remove the seed card from archived cards."
    );

    const movedCard = await request(`/boards/${tempBoardId}/cards/${cardId}/move`, {
      method: "PATCH",
      token,
      body: {
        targetListId: listBId
      },
      expectedStatus: 200
    });
    assert(
      findBoardCard(movedCard.board, cardId)?.list?.id === listBId,
      "Card move did not place the card in the target list."
    );
    assert(movedCard.board?.progress?.doneCount === 1, "Board progress did not count the moved card as done.");
    assert(
      movedCard.board?.progress?.dueSoonCount === 0,
      "Board progress did not clear due-soon totals after the moved card entered the done list."
    );
    assert(
      movedCard.board?.progress?.completedCards === 50,
      "Board progress did not recalculate completion percentage after moving a card into the done list."
    );
    const overviewAfterCardMove = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assert(
      findWorkspaceBoard(overviewAfterCardMove.workspace, tempBoardId, "boards")?.progress?.doneCount === 1,
      "Workspace board summary did not count the moved card as done."
    );
    assert(
      findWorkspaceBoard(overviewAfterCardMove.workspace, tempBoardId, "boards")?.progress?.dueSoonCount === 0,
      "Workspace board summary did not clear due-soon totals after the moved card entered the done list."
    );
    assert(
      findWorkspaceBoard(overviewAfterCardMove.workspace, tempBoardId, "boards")?.progress?.completedCards === 50,
      "Workspace board summary did not recalculate completion percentage after moving a card into the done list."
    );

    const archivedDuplicatedCard = await request(`/boards/${tempBoardId}/cards/${duplicatedCardId}/archive`, {
      method: "POST",
      token,
      expectedStatus: 200
    });
    assert(
      archivedDuplicatedCard.board?.archivedCards?.some((card) => card.id === duplicatedCardId) &&
        !findBoardCard(archivedDuplicatedCard.board, duplicatedCardId),
      "Card archive did not remove the duplicated card from active lists and add it to archived cards."
    );

    const restoredDuplicatedCard = await request(`/boards/${tempBoardId}/cards/${duplicatedCardId}/restore`, {
      method: "POST",
      token,
      expectedStatus: 200
    });
    assert(
      !restoredDuplicatedCard.board?.archivedCards?.some((card) => card.id === duplicatedCardId) &&
        Boolean(findBoardCard(restoredDuplicatedCard.board, duplicatedCardId)),
      "Card restore did not move the duplicated card back into active board lists."
    );

    const deletedDuplicatedCard = await request(`/boards/${tempBoardId}/cards/${duplicatedCardId}`, {
      method: "DELETE",
      token,
      expectedStatus: 200
    });
    assert(
      !findBoardCard(deletedDuplicatedCard.board, duplicatedCardId),
      "Card deletion did not remove the duplicated card from board details."
    );
    assert(
      deletedDuplicatedCard.board?.progress?.doneCount === 1,
      "Board progress did not preserve the done-card count after duplicate-card cleanup."
    );
    assert(
      deletedDuplicatedCard.board?.progress?.dueSoonCount === 0,
      "Board progress did not preserve the cleared due-soon count after duplicate-card cleanup."
    );
    assert(
      deletedDuplicatedCard.board?.progress?.completedCards === 100,
      "Board progress did not reach full completion after only the done card remained."
    );
    const overviewAfterDuplicatedCardDelete = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assert(
      overviewAfterDuplicatedCardDelete.workspace?.stats?.openCards === initialWorkspaceOpenCardCount + 1,
      "Workspace overview did not return open-card totals to the expected value after duplicate-card cleanup."
    );
    assert(
      findWorkspaceBoard(overviewAfterDuplicatedCardDelete.workspace, tempBoardId, "boards")?.cardCount === 1,
      "Workspace board summary did not return card totals after duplicate-card cleanup."
    );
    assert(
      findWorkspaceBoard(overviewAfterDuplicatedCardDelete.workspace, tempBoardId, "boards")?.progress?.doneCount === 1,
      "Workspace board summary did not preserve the done-card count after duplicate-card cleanup."
    );
    assert(
      findWorkspaceBoard(overviewAfterDuplicatedCardDelete.workspace, tempBoardId, "boards")?.progress?.dueSoonCount === 0,
      "Workspace board summary did not preserve the cleared due-soon count after duplicate-card cleanup."
    );
    assert(
      findWorkspaceBoard(overviewAfterDuplicatedCardDelete.workspace, tempBoardId, "boards")?.progress
        ?.completedCards === 100,
      "Workspace board summary did not reach full completion after duplicate-card cleanup."
    );

    logStep("Duplicating, archiving, restoring, and deleting lists.");
    const duplicatedList = await request(`/boards/${tempBoardId}/lists/${listAId}/duplicate`, {
      method: "POST",
      token,
      expectedStatus: 201
    });
    const duplicatedListId = duplicatedList.list?.id;
    assert(duplicatedListId, "List duplication did not return the duplicated list id.");
    assert(
      Boolean(findBoardList(duplicatedList.board, duplicatedListId)),
      "List duplication did not add the duplicated list to board details."
    );

    const archivedDuplicatedList = await request(`/boards/${tempBoardId}/lists/${duplicatedListId}/archive`, {
      method: "POST",
      token,
      expectedStatus: 200
    });
    assert(
      archivedDuplicatedList.board?.archivedLists?.some((list) => list.id === duplicatedListId) &&
        !findBoardList(archivedDuplicatedList.board, duplicatedListId),
      "List archive did not move the duplicated list into archived lists."
    );

    const restoredDuplicatedList = await request(`/boards/${tempBoardId}/lists/${duplicatedListId}/restore`, {
      method: "POST",
      token,
      expectedStatus: 200
    });
    assert(
      !restoredDuplicatedList.board?.archivedLists?.some((list) => list.id === duplicatedListId) &&
        Boolean(findBoardList(restoredDuplicatedList.board, duplicatedListId)),
      "List restore did not return the duplicated list to active board lists."
    );

    const deletedDuplicatedList = await request(`/boards/${tempBoardId}/lists/${duplicatedListId}`, {
      method: "DELETE",
      token,
      expectedStatus: 200
    });
    assert(
      !findBoardList(deletedDuplicatedList.board, duplicatedListId),
      "List deletion did not remove the duplicated list from board details."
    );

    const deletedListC = await request(`/boards/${tempBoardId}/lists/${listCId}`, {
      method: "DELETE",
      token,
      expectedStatus: 200
    });
    assert(!findBoardList(deletedListC.board, listCId), "List deletion did not remove the third list from board details.");

    const archivedListD = await request(`/boards/${tempBoardId}/lists/${listDId}/archive`, {
      method: "POST",
      token,
      expectedStatus: 200
    });
    assert(
      archivedListD.board?.archivedLists?.some((list) => list.id === listDId),
      "List archive did not move the fourth list into archived lists."
    );

    const deletedArchivedListD = await request(`/boards/${tempBoardId}/lists/${listDId}/archive`, {
      method: "DELETE",
      token,
      expectedStatus: 200
    });
    assert(
      !deletedArchivedListD.board?.archivedLists?.some((list) => list.id === listDId),
      "Archived list deletion did not remove the fourth list from archived lists."
    );

    logStep("Checking archived-list not-found rejection.");
    const missingArchivedListRestore = await request(`/boards/${tempBoardId}/lists/list_missing_archived/restore`, {
      method: "POST",
      token,
      expectedStatus: 404
    });
    assert(
      missingArchivedListRestore.message === "Archived list not found on this board.",
      "Archived list restore did not reject a missing archived list as expected."
    );

    const missingArchivedListDelete = await request(`/boards/${tempBoardId}/lists/list_missing_archived/archive`, {
      method: "DELETE",
      token,
      expectedStatus: 404
    });
    assert(
      missingArchivedListDelete.message === "Archived list not found on this board.",
      "Archived list delete did not reject a missing archived list as expected."
    );

    logStep("Checking archived-card not-found rejection.");
    const missingArchivedCardRestore = await request(`/boards/${tempBoardId}/cards/card_missing_archived/restore`, {
      method: "POST",
      token,
      expectedStatus: 404
    });
    assert(
      missingArchivedCardRestore.message === "Archived card not found on this board.",
      "Archived card restore did not reject a missing archived card as expected."
    );

    const missingArchivedCardDelete = await request(`/boards/${tempBoardId}/cards/card_missing_archived/archive`, {
      method: "DELETE",
      token,
      expectedStatus: 404
    });
    assert(
      missingArchivedCardDelete.message === "Archived card not found on this board.",
      "Archived card delete did not reject a missing archived card as expected."
    );

    logStep("Checking archived-card restore guard when no lists exist.");
    const restoreGuardList = await request(`/boards/${tempBoardId}/lists`, {
      method: "POST",
      token,
      body: {
        name: "Restore Guard",
        accent: "#6b7fd7"
      },
      expectedStatus: 201
    });
    const restoreGuardListId = restoreGuardList.list?.id;
    assert(restoreGuardListId, "Restore-guard list creation did not return a list id.");

    const restoreGuardCard = await request(`/boards/${tempBoardId}/lists/${restoreGuardListId}/cards`, {
      method: "POST",
      token,
      body: {
        title: `Restore Guard Card ${suffix}`,
        description: `Archived-card restore guard payload ${suffix}.`,
        assignee: "",
        label: "Guard",
        priority: "low",
        dueLabel: "No due date"
      },
      expectedStatus: 201
    });
    const restoreGuardCardId = restoreGuardCard.card?.id;
    assert(restoreGuardCardId, "Restore-guard card creation did not return a card id.");

    await request(`/boards/${tempBoardId}/cards/${restoreGuardCardId}/archive`, {
      method: "POST",
      token,
      expectedStatus: 200
    });

    const currentBoardForCleanup = await request(`/boards/${tempBoardId}`, {
      token,
      expectedStatus: 200
    });
    const remainingListIds = currentBoardForCleanup.board?.lists?.map((list) => list.id) || [];

    for (const listId of remainingListIds) {
      await request(`/boards/${tempBoardId}/lists/${listId}`, {
        method: "DELETE",
        token,
        expectedStatus: 200
      });
    }

    const noListArchivedCardRestore = await request(`/boards/${tempBoardId}/cards/${restoreGuardCardId}/restore`, {
      method: "POST",
      token,
      expectedStatus: 400
    });
    assert(
      noListArchivedCardRestore.message === "Create at least one list before restoring an archived card.",
      "Archived card restore did not reject list-less boards as expected."
    );

    logStep("Duplicating, archiving, restoring, and deleting boards.");
    const duplicatedBoard = await request(`/workspace/boards/${tempBoardId}/duplicate`, {
      method: "POST",
      token,
      expectedStatus: 201
    });
    const duplicatedBoardId = duplicatedBoard.board?.id;
    assert(duplicatedBoardId, "Board duplication did not return a duplicated board id.");
    cleanupBoardIds.add(duplicatedBoardId);

    const overviewAfterDuplicate = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assertWorkspaceBoardOrder(overviewAfterDuplicate.workspace?.boards, "Workspace overview after board duplication");
    const duplicatedBoardSummary = findWorkspaceBoard(overviewAfterDuplicate.workspace, duplicatedBoardId, "boards");
    assert(
      overviewAfterDuplicate.workspace?.stats?.boards === initialWorkspaceBoardCount + 2,
      "Workspace overview did not increment the active board count after board duplication."
    );
    assert(
      Boolean(duplicatedBoardSummary),
      "Workspace overview did not include the duplicated board."
    );
    assert(
      duplicatedBoardSummary?.name === `${finalBoardName} (Copy)`,
      "Workspace overview did not assign the expected copied board name."
    );
    assert(
      duplicatedBoardSummary?.isStarred === false,
      "Workspace overview did not reset the duplicated board star state."
    );
    assert(
      duplicatedBoardSummary?.visibility === "Workspace" && duplicatedBoardSummary?.theme === BOARD_THEME_A,
      "Workspace overview did not preserve the duplicated board summary fields."
    );

    await request(`/workspace/boards/${duplicatedBoardId}/archive`, {
      method: "POST",
      token,
      expectedStatus: 200
    });

    const overviewAfterDuplicateArchive = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assertWorkspaceBoardOrder(
      overviewAfterDuplicateArchive.workspace?.boards,
      "Workspace overview after archiving the duplicate board"
    );
    assertArchivedWorkspaceBoardOrder(
      overviewAfterDuplicateArchive.workspace?.archivedBoards,
      "Workspace overview after archiving the duplicate board"
    );
    const archivedDuplicatedBoardSummary = findWorkspaceBoard(
      overviewAfterDuplicateArchive.workspace,
      duplicatedBoardId,
      "archivedBoards"
    );
    assert(
      !findWorkspaceBoard(overviewAfterDuplicateArchive.workspace, duplicatedBoardId, "boards"),
      "Workspace overview still listed the duplicated board as active after archiving it."
    );
    assert(
      Boolean(archivedDuplicatedBoardSummary),
      "Workspace overview did not move the duplicated board into archived boards after archiving it."
    );
    assert(
      archivedDuplicatedBoardSummary?.name === duplicatedBoardSummary?.name &&
        archivedDuplicatedBoardSummary?.description === duplicatedBoardSummary?.description &&
        archivedDuplicatedBoardSummary?.visibility === duplicatedBoardSummary?.visibility &&
        archivedDuplicatedBoardSummary?.theme === duplicatedBoardSummary?.theme &&
        archivedDuplicatedBoardSummary?.isStarred === duplicatedBoardSummary?.isStarred &&
        archivedDuplicatedBoardSummary?.isArchived === true,
      "Workspace archived duplicate summary did not preserve the copied board fields after archiving it."
    );
    assert(
      archivedDuplicatedBoardSummary?.listCount === duplicatedBoardSummary?.listCount &&
        archivedDuplicatedBoardSummary?.cardCount === duplicatedBoardSummary?.cardCount &&
        archivedDuplicatedBoardSummary?.progress?.doneCount === duplicatedBoardSummary?.progress?.doneCount &&
        archivedDuplicatedBoardSummary?.progress?.dueSoonCount === duplicatedBoardSummary?.progress?.dueSoonCount &&
        archivedDuplicatedBoardSummary?.progress?.completedCards === duplicatedBoardSummary?.progress?.completedCards,
      "Workspace archived duplicate summary did not preserve the copied board counts and progress after archiving it."
    );
    assert(
      Array.isArray(archivedDuplicatedBoardSummary?.members) &&
        archivedDuplicatedBoardSummary.members.map((member) => member.name).join("|") ===
          duplicatedBoardSummary?.members?.map((member) => member.name).join("|"),
      "Workspace archived duplicate summary did not preserve the copied board members after archiving it."
    );
    const archivedDuplicatedBoardDetails = await request(`/boards/${duplicatedBoardId}`, {
      token,
      expectedStatus: 404
    });
    assert(
      archivedDuplicatedBoardDetails.message === "Board not found for this demo step.",
      "Board details route did not hide the archived duplicate board."
    );

    await request(`/workspace/boards/${duplicatedBoardId}`, {
      method: "DELETE",
      token,
      expectedStatus: 200
    });
    cleanupBoardIds.delete(duplicatedBoardId);

    const overviewAfterDuplicateDelete = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assertWorkspaceBoardOrder(
      overviewAfterDuplicateDelete.workspace?.boards,
      "Workspace overview after deleting the archived duplicate"
    );
    assertArchivedWorkspaceBoardOrder(
      overviewAfterDuplicateDelete.workspace?.archivedBoards,
      "Workspace overview after deleting the archived duplicate"
    );
    assert(
      overviewAfterDuplicateDelete.workspace?.stats?.boards === initialWorkspaceBoardCount + 1,
      "Workspace overview did not decrement the active board count after deleting the archived duplicate."
    );
    assert(
      !findWorkspaceBoard(overviewAfterDuplicateDelete.workspace, duplicatedBoardId, "boards") &&
        !findWorkspaceBoard(overviewAfterDuplicateDelete.workspace, duplicatedBoardId, "archivedBoards"),
      "Workspace overview still included the deleted duplicate board."
    );

    await request(`/workspace/boards/${tempBoardId}/archive`, {
      method: "POST",
      token,
      expectedStatus: 200
    });

    const overviewAfterArchive = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assertWorkspaceBoardOrder(
      overviewAfterArchive.workspace?.boards,
      "Workspace overview after archiving the disposable board"
    );
    assertArchivedWorkspaceBoardOrder(
      overviewAfterArchive.workspace?.archivedBoards,
      "Workspace overview after archiving the disposable board"
    );
    assert(
      overviewAfterArchive.workspace?.stats?.boards === initialWorkspaceBoardCount,
      "Workspace overview did not decrement the active board count after archiving the disposable board."
    );
    assert(
      overviewAfterArchive.workspace?.stats?.members === initialWorkspaceMemberCount,
      "Workspace overview did not remove the archived board owner from active member totals."
    );
    assert(
      overviewAfterArchive.workspace?.stats?.openCards === initialWorkspaceOpenCardCount,
      "Workspace overview did not remove archived-board cards from open-card totals."
    );
    assert(
      !findWorkspaceBoard(overviewAfterArchive.workspace, tempBoardId, "boards"),
      "Workspace overview still listed the disposable board as active after archiving it."
    );
    assert(
      Boolean(findWorkspaceBoard(overviewAfterArchive.workspace, tempBoardId, "archivedBoards")),
      "Workspace overview did not list the disposable board in archived boards after archiving it."
    );
    assert(
      findWorkspaceBoard(overviewAfterArchive.workspace, tempBoardId, "archivedBoards")?.isArchived === true,
      "Workspace overview did not mark the archived board summary as archived."
    );
    assert(
      findWorkspaceBoard(overviewAfterArchive.workspace, tempBoardId, "archivedBoards")?.name === finalBoardName &&
        findWorkspaceBoard(overviewAfterArchive.workspace, tempBoardId, "archivedBoards")?.visibility === "Workspace" &&
        findWorkspaceBoard(overviewAfterArchive.workspace, tempBoardId, "archivedBoards")?.theme === BOARD_THEME_A &&
        findWorkspaceBoard(overviewAfterArchive.workspace, tempBoardId, "archivedBoards")?.isStarred === true,
      "Workspace archived-board summary did not preserve the latest board fields."
    );
    assertLatestActivity(
      overviewAfterArchive.workspace?.recentActivity,
      "Archived this board from the workspace.",
      tempBoardId,
      "Workspace overview after archiving the disposable board"
    );
    const archivedBoardDetails = await request(`/boards/${tempBoardId}`, {
      token,
      expectedStatus: 404
    });
    assert(
      archivedBoardDetails.message === "Board not found for this demo step.",
      "Board details route did not hide the archived disposable board."
    );

    await request(`/workspace/boards/${tempBoardId}/restore`, {
      method: "POST",
      token,
      expectedStatus: 200
    });

    const overviewAfterRestore = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assertWorkspaceBoardOrder(
      overviewAfterRestore.workspace?.boards,
      "Workspace overview after restoring the disposable board"
    );
    assertArchivedWorkspaceBoardOrder(
      overviewAfterRestore.workspace?.archivedBoards,
      "Workspace overview after restoring the disposable board"
    );
    assert(
      overviewAfterRestore.workspace?.stats?.boards === initialWorkspaceBoardCount + 1,
      "Workspace overview did not restore the active board count after restoring the disposable board."
    );
    assert(
      overviewAfterRestore.workspace?.stats?.members === initialWorkspaceMemberCount + 1,
      "Workspace overview did not restore member totals after restoring the disposable board."
    );
    assert(
      overviewAfterRestore.workspace?.stats?.openCards === initialWorkspaceOpenCardCount,
      "Workspace overview did not restore open-card totals after restoring the disposable board with no active lists."
    );
    assert(
      Boolean(findWorkspaceBoard(overviewAfterRestore.workspace, tempBoardId, "boards")),
      "Workspace overview did not move the disposable board back into active boards after restore."
    );
    assert(
      !findWorkspaceBoard(overviewAfterRestore.workspace, tempBoardId, "archivedBoards"),
      "Workspace overview still listed the restored board as archived."
    );
    assert(
      findWorkspaceBoard(overviewAfterRestore.workspace, tempBoardId, "boards")?.cardCount === 0,
      "Workspace board summary did not reflect that the restored disposable board no longer had active cards."
    );
    assert(
      findWorkspaceBoard(overviewAfterRestore.workspace, tempBoardId, "boards")?.name === finalBoardName &&
        findWorkspaceBoard(overviewAfterRestore.workspace, tempBoardId, "boards")?.visibility === "Workspace" &&
        findWorkspaceBoard(overviewAfterRestore.workspace, tempBoardId, "boards")?.theme === BOARD_THEME_A &&
        findWorkspaceBoard(overviewAfterRestore.workspace, tempBoardId, "boards")?.isStarred === true,
      "Workspace active-board summary did not preserve the latest board fields after restore."
    );
    assertLatestActivity(
      overviewAfterRestore.workspace?.recentActivity,
      "Restored this board to the workspace.",
      tempBoardId,
      "Workspace overview after restoring the disposable board"
    );

    const finalBoardDetails = await request(`/boards/${tempBoardId}`, {
      token,
      expectedStatus: 200
    });
    assert(finalBoardDetails.board?.id === tempBoardId, "Final board reload did not return the expected board.");
    assertLatestActivity(
      finalBoardDetails.board?.recentActivity,
      "Restored this board to the workspace.",
      tempBoardId,
      "Board details after restoring the disposable board"
    );

    await request(`/workspace/boards/${tempBoardId}`, {
      method: "DELETE",
      token,
      expectedStatus: 200
    });
    cleanupBoardIds.delete(tempBoardId);

    const overviewAfterDelete = await request("/workspace/overview", {
      token,
      expectedStatus: 200
    });
    assertWorkspaceBoardOrder(overviewAfterDelete.workspace?.boards, "Workspace overview after deleting the board");
    assertArchivedWorkspaceBoardOrder(
      overviewAfterDelete.workspace?.archivedBoards,
      "Workspace overview after deleting the board"
    );
    assert(
      overviewAfterDelete.workspace?.stats?.boards === initialWorkspaceBoardCount,
      "Workspace overview did not return the active board count to its starting value after cleanup."
    );
    assert(
      overviewAfterDelete.workspace?.stats?.members === initialWorkspaceMemberCount,
      "Workspace overview did not return member totals to their starting value after cleanup."
    );
    assert(
      overviewAfterDelete.workspace?.stats?.openCards === initialWorkspaceOpenCardCount,
      "Workspace overview did not return open-card totals to their starting value after cleanup."
    );
    assert(
      !findWorkspaceBoard(overviewAfterDelete.workspace, tempBoardId, "boards") &&
        !findWorkspaceBoard(overviewAfterDelete.workspace, tempBoardId, "archivedBoards"),
      "Workspace overview still included the deleted disposable board after cleanup."
    );
    assertLatestActivity(
      overviewAfterDelete.workspace?.recentActivity,
      "Deleted this board from the workspace.",
      tempBoardId,
      "Workspace overview after deleting the disposable board"
    );

    logStep("Smoke test passed. Core auth, workspace, and board flows are healthy.");
  } finally {
    for (const boardId of cleanupBoardIds) {
      await deleteBoardIfPresent(boardId, token);
    }
  }
}

run().catch((error) => {
  console.error(
    `[smoke] Smoke test failed: ${error instanceof Error ? error.message : "Unknown smoke test error."}`
  );
  process.exitCode = 1;
});
