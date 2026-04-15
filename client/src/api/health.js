import { apiUrl } from "./baseUrl";

const apiFetch = (input, init) => fetch(apiUrl(input), init);

export async function getHealthStatus() {
  const response = await apiFetch("/api/health");

  if (!response.ok) {
    throw new Error("Backend health check failed.");
  }

  return response.json();
}
