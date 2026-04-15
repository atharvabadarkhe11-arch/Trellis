import { apiUrl } from "./baseUrl";

const apiFetch = (input, init) => fetch(apiUrl(input), init);

async function readWorkspaceResponse(response, fallbackMessage) {
  const contentType = response.headers.get("content-type") || "";
  let data;

  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    const text = await response.text();
    const staleServerMessage =
      response.status === 404 || response.status === 405 || text.includes("<!DOCTYPE")
        ? "The workspace API route is not available in the current backend process. Restart `npm run dev` and try again."
        : "";

    data = {
      message: staleServerMessage || text || fallbackMessage
    };
  }

  if (!response.ok) {
    throw new Error(data.message || fallbackMessage);
  }

  return data;
}

export async function getWorkspaceOverview(token) {
  const response = await apiFetch("/api/workspace/overview", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readWorkspaceResponse(response, "Could not load workspace data.");
}

export async function createWorkspaceBoard(payload, token) {
  const response = await apiFetch("/api/workspace/boards", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return readWorkspaceResponse(response, "Could not create the board.");
}

export async function updateWorkspaceBoard(boardId, payload, token) {
  const response = await apiFetch(`/api/workspace/boards/${boardId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return readWorkspaceResponse(response, "Could not update the board.");
}

export async function toggleWorkspaceBoardStar(boardId, token) {
  const response = await apiFetch(`/api/workspace/boards/${boardId}/star`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readWorkspaceResponse(response, "Could not update the board star.");
}

export async function archiveWorkspaceBoard(boardId, token) {
  const response = await apiFetch(`/api/workspace/boards/${boardId}/archive`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readWorkspaceResponse(response, "Could not archive the board.");
}

export async function restoreWorkspaceBoard(boardId, token) {
  const response = await apiFetch(`/api/workspace/boards/${boardId}/restore`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readWorkspaceResponse(response, "Could not restore the board.");
}

export async function duplicateWorkspaceBoard(boardId, token) {
  const response = await apiFetch(`/api/workspace/boards/${boardId}/duplicate`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readWorkspaceResponse(response, "Could not duplicate the board.");
}

export async function deleteWorkspaceBoard(boardId, token) {
  const response = await apiFetch(`/api/workspace/boards/${boardId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readWorkspaceResponse(response, "Could not delete the board.");
}
