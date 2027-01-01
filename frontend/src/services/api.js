const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export function apiAssetUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const apiOrigin = new URL(API_BASE_URL, window.location.origin).origin;
  return `${apiOrigin}${path.startsWith("/") ? path : `/${path}`}`;
}
const TOKEN_KEY = "ats_token";

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// AuthContext registers a function here that logs the user out locally
let unauthorizedHandler = null;
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

export class ApiError extends Error {
  constructor(message, status = 0, code, data) {
    super(message);
    this.name = "ApiError";
    this.status = status; // HTTP status, 0 if the server could not be reached
    this.code = code;
    this.data = data;
  }
}

/**
 * apiRequest('/auth/login', { method: 'POST', body: { identifier, password } })
 * - adds the JWT automatically
 * - sends JSON, or a file upload if body is FormData (bulk import)
 * - returns the parsed JSON, or throws ApiError with a readable message
 */
export async function apiRequest(
  path,
  { method = "GET", body, headers = {} } = {}
) {
  const token = getAuthToken();
  const isFormData = body instanceof FormData;

  const finalHeaders = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...headers,
  };
  if (token) finalHeaders.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: finalHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      "Cannot reach the server. Check your connection and try again."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (
      response.status === 401 &&
      token &&
      path !== "/auth/login" &&
      unauthorizedHandler
    ) {
      unauthorizedHandler();
    }

    throw new ApiError(
      data.error || data.message || "Request failed.",
      response.status,
      data.code,
      data
    );
  }

  return data;
}
