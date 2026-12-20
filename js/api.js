import { API_BASE_URL } from "./config.js";

const READ_METHODS = ["GET", "HEAD", "OPTIONS"];

export async function apiRequest(path, options = {}) {
    const {
        method = "GET",
        headers: initialHeaders,
        redirectOnUnauthorized = true,
        ...fetchOptions
    } = options;
    const headers = new Headers(initialHeaders);


    if (!READ_METHODS.includes(method.toUpperCase())) {
        // The API issues a new CSRF token after login and logout.
        const tokenResponse = await fetch(`${API_BASE_URL}/api/auth/csrf`, {
            credentials: "include",
        });
        if (!tokenResponse.ok) {
            throw new Error("Could not load the CSRF token");
        }
        const { headerName, token } = await tokenResponse.json();
        headers.set(headerName, token);
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...fetchOptions,
        method,
        headers,
        credentials: "include",
    });

    if (response.status === 401 && redirectOnUnauthorized) {
        window.location.replace("./login.html");
    }

    return response;
}
