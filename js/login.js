import { apiRequest } from "./api.js";

const form = document.querySelector("#login-form");
const error = document.querySelector("#login-error");
const submitButton = form.querySelector("button");

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.hidden = true;
    submitButton.disabled = true;

    try {
        const response = await apiRequest("/api/auth/login", {
            method: "POST",
            body: new URLSearchParams(new FormData(form)),
            redirectOnUnauthorized: false,
        });

        if (response.ok) {
            window.location.replace("./index.html");
            return;
        }

        error.textContent = response.status === 401
            ? "Грешно потребителско име или парола."
            : "Входът не беше успешен. Опитай отново.";
    } catch {
        error.textContent = "Няма връзка с API. Провери дали backend приложението е стартирано.";
    } finally {
        submitButton.disabled = false;
    }

    error.hidden = false;
});
