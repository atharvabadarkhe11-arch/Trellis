import { apiUrl } from "./baseUrl";

const apiFetch = (input, init) => fetch(apiUrl(input), init);

async function readBoardResponse(response, fallbackMessage) {
  const contentType = response.headers.get("content-type") || "";
  let data;

  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    const text = await response.text();
    const staleServerMessage =
      response.status === 404 || response.status === 405 || text.includes("<!DOCTYPE")
        ? "The board API route is not available in the current backend process. Restart `npm run dev` and try again."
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

export async function getBoardDetails(boardId, token) {
  const response = await apiFetch(`/api/boards/${boardId}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readBoardResponse(response, "Could not load board details.");
}

export async function updateBoardDetails(boardId, payload, token) {
  const response = await apiFetch(`/api/boards/${boardId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return readBoardResponse(response, "Could not update the board.");
}

export async function createBoardMember(boardId, payload, token) {
  const response = await apiFetch(`/api/boards/${boardId}/members`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return readBoardResponse(response, "Could not add the member.");
}

export async function deleteBoardMember(boardId, memberId, token) {
  const response = await apiFetch(`/api/boards/${boardId}/members/${memberId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readBoardResponse(response, "Could not remove the member.");
}

export async function createBoardCard(boardId, listId, payload, token) {
  const response = await apiFetch(`/api/boards/${boardId}/lists/${listId}/cards`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return readBoardResponse(response, "Could not create the card.");
}

export async function createBoardList(boardId, payload, token) {
  const response = await apiFetch(`/api/boards/${boardId}/lists`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return readBoardResponse(response, "Could not create the list.");
}

export async function updateBoardList(boardId, listId, payload, token) {
  const response = await apiFetch(`/api/boards/${boardId}/lists/${listId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return readBoardResponse(response, "Could not update the list.");
}

export async function deleteBoardList(boardId, listId, token) {
  const response = await apiFetch(`/api/boards/${boardId}/lists/${listId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readBoardResponse(response, "Could not delete the list.");
}

export async function duplicateBoardList(boardId, listId, token) {
  const response = await apiFetch(`/api/boards/${boardId}/lists/${listId}/duplicate`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readBoardResponse(response, "Could not duplicate the list.");
}

export async function archiveBoardList(boardId, listId, token) {
  const response = await apiFetch(`/api/boards/${boardId}/lists/${listId}/archive`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readBoardResponse(response, "Could not archive the list.");
}

export async function deleteArchivedBoardList(boardId, listId, token) {
  const response = await apiFetch(`/api/boards/${boardId}/lists/${listId}/archive`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readBoardResponse(response, "Could not delete the archived list.");
}

export async function restoreBoardList(boardId, listId, token) {
  const response = await apiFetch(`/api/boards/${boardId}/lists/${listId}/restore`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readBoardResponse(response, "Could not restore the list.");
}

export async function reorderBoardList(boardId, listId, payload, token) {
  const response = await apiFetch(`/api/boards/${boardId}/lists/${listId}/reorder`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return readBoardResponse(response, "Could not reorder the list.");
}

export async function reorderBoardCard(boardId, cardId, payload, token) {
  const response = await apiFetch(`/api/boards/${boardId}/cards/${cardId}/reorder`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return readBoardResponse(response, "Could not reorder the card.");
}

export async function moveBoardCard(boardId, cardId, payload, token) {
  const response = await apiFetch(`/api/boards/${boardId}/cards/${cardId}/move`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return readBoardResponse(response, "Could not move the card.");
}

export async function updateBoardCard(boardId, cardId, payload, token) {
  const response = await apiFetch(`/api/boards/${boardId}/cards/${cardId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return readBoardResponse(response, "Could not update the card.");
}

export async function createBoardComment(boardId, cardId, payload, token) {
  const response = await apiFetch(`/api/boards/${boardId}/cards/${cardId}/comments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return readBoardResponse(response, "Could not add the comment.");
}

export async function updateBoardComment(boardId, cardId, commentId, payload, token) {
  const response = await apiFetch(`/api/boards/${boardId}/cards/${cardId}/comments/${commentId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return readBoardResponse(response, "Could not update the comment.");
}

export async function deleteBoardComment(boardId, cardId, commentId, token) {
  const response = await apiFetch(`/api/boards/${boardId}/cards/${cardId}/comments/${commentId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readBoardResponse(response, "Could not remove the comment.");
}

export async function createBoardChecklistItem(boardId, cardId, payload, token) {
  const response = await apiFetch(`/api/boards/${boardId}/cards/${cardId}/checklist`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return readBoardResponse(response, "Could not add the checklist item.");
}

export async function toggleBoardChecklistItem(boardId, cardId, itemId, token) {
  const response = await apiFetch(`/api/boards/${boardId}/cards/${cardId}/checklist/${itemId}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readBoardResponse(response, "Could not update the checklist item.");
}

export async function updateBoardChecklistItem(boardId, cardId, itemId, payload, token) {
  const response = await apiFetch(`/api/boards/${boardId}/cards/${cardId}/checklist/${itemId}/text`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return readBoardResponse(response, "Could not update the checklist item.");
}

export async function deleteBoardChecklistItem(boardId, cardId, itemId, token) {
  const response = await apiFetch(`/api/boards/${boardId}/cards/${cardId}/checklist/${itemId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readBoardResponse(response, "Could not remove the checklist item.");
}

export async function duplicateBoardCard(boardId, cardId, token) {
  const response = await apiFetch(`/api/boards/${boardId}/cards/${cardId}/duplicate`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readBoardResponse(response, "Could not duplicate the card.");
}

export async function archiveBoardCard(boardId, cardId, token) {
  const response = await apiFetch(`/api/boards/${boardId}/cards/${cardId}/archive`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readBoardResponse(response, "Could not archive the card.");
}

export async function deleteArchivedBoardCard(boardId, cardId, token) {
  const response = await apiFetch(`/api/boards/${boardId}/cards/${cardId}/archive`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readBoardResponse(response, "Could not delete the archived card.");
}

export async function restoreBoardCard(boardId, cardId, token) {
  const response = await apiFetch(`/api/boards/${boardId}/cards/${cardId}/restore`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readBoardResponse(response, "Could not restore the card.");
}

export async function deleteBoardCard(boardId, cardId, token) {
  const response = await apiFetch(`/api/boards/${boardId}/cards/${cardId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return readBoardResponse(response, "Could not delete the card.");
}
