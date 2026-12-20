import { apiRequest } from "./api.js";

const status = document.querySelector("#session-status");
const content = document.querySelector("#home-content");
const error = document.querySelector("#home-error");
const logoutButton = document.querySelector("#logout");

async function loadSession() {
    try {
        const response = await apiRequest("/api/auth/me");
        if (response.status === 401) {
            return;
        }
        if (!response.ok) {
            throw new Error("Could not check the session");
        }

        const { username } = await response.json();
        status.textContent = `Влезли сте като ${username}.`;
        content.hidden = false;
        logoutButton.hidden = false;
    } catch {
        status.hidden = true;
        error.textContent = "Сесията не може да бъде проверена. Провери дали backend приложението е стартирано.";
        error.hidden = false;
    }
}

logoutButton.addEventListener("click", async () => {
    error.hidden = true;
    logoutButton.disabled = true;

    try {
        const response = await apiRequest("/api/auth/logout", { method: "POST" });
        if (response.ok) {
            window.location.replace("./login.html");
        } else if (response.status !== 401) {
            throw new Error("Could not sign out");
        }
    } catch {
        error.textContent = "Изходът не беше успешен. Опитай отново.";
        error.hidden = false;
    } finally {
        logoutButton.disabled = false;
    }
});

loadSession();
