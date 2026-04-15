import { apiUrl } from "./baseUrl";

const apiFetch = (input, init) => fetch(apiUrl(input), init);

async function readAuthResponse(response, fallbackMessage) {
  const contentType = response.headers.get("content-type") || "";
  let data;

  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = {
      message: text
    };
  }

  if (!response.ok) {
    const notFoundMessage =
      response.status === 404
        ? "The auth endpoint is not available yet. Restart the dev server and try again."
        : "";

    throw new Error(data.message || notFoundMessage || fallbackMessage);
  }

  return data;
}

export async function loginUser(credentials) {
  const response = await apiFetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(credentials)
  });

  return readAuthResponse(response, "Login failed.");
}

export async function registerUser(payload) {
  const response = await apiFetch("/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  return readAuthResponse(response, "Registration failed.");
}
