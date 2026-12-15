// Same origin as the page: FastAPI serves the app in production, Vite proxies /api in dev
const API_URL = "/api";

// The login token is saved in the browser so you stay logged in across refreshes
export const getToken = () => localStorage.getItem("token");
export const setToken = (token) => localStorage.setItem("token", token);
export const clearToken = () => localStorage.removeItem("token");

// fetch() wrapper: adds the API base URL and the login token to every request.
// If the backend says we're not logged in (401), drop the token and reload to show the login form.
export async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
      ...options.headers,
    },
  });
  if (res.status === 401 && path !== "/login") {
    clearToken();
    location.reload();
  }
  return res;
}

// Normalize script names from `kebab-case` to `Title Case`
export function normalizeScriptName(scriptName) {
  let normalizedScriptName = "";
  for (const word of scriptName.split("-")) {
    normalizedScriptName += `${word.charAt(0).toUpperCase()}${word.slice(1)} `;
  }
  return normalizedScriptName.trim();
}
