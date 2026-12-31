import { apiRequest } from "./api.js";

const status = document.getElementById("session-status");
const content = document.getElementById("home-content");
const error = document.getElementById("home-error");
const logoutButton = document.getElementById("logout");
const ordersTable = document.getElementById("orders-table");

async function loadLastOrders() {
    try {
        const response = await apiRequest("/api/serviceOrders");

        if (response.status === 401) {
            return;
        }

        if (!response.ok) {
            throw new Error(`Could not load orders (HTTP ${response.status}).`);
        }

        const orders = await response.json();

        // Start with the newest order, then take up to five.
        orders.sort((first, second) =>
            new Date(second.receivedAt) - new Date(first.receivedAt)
        );
        const lastOrders = orders.slice(0, 5);

        ordersTable.replaceChildren();

        const header = ordersTable.createTHead().insertRow();
        for (const title of [
            "Order ID", "VIN", "Created By", "Received At",
            "Odometer", "Status", "Completed At"
        ]) {
            const cell = document.createElement("th");
            cell.scope = "col";
            cell.textContent = title;
            header.appendChild(cell);
        }

        const tableBody = ordersTable.createTBody();

        if (lastOrders.length === 0) {
            const cell = tableBody.insertRow().insertCell();
            cell.colSpan = 7;
            cell.textContent = "No orders found.";
            return;
        }

        for (const order of lastOrders) {
            const row = tableBody.insertRow();
            const link = document.createElement("a");

            link.textContent = order.uuid;
            link.href = `./order.html?uuid=${encodeURIComponent(order.uuid)}`;
            row.insertCell().appendChild(link);

            row.insertCell().textContent = order.vehicleVin;
            row.insertCell().textContent = order.createdByUser;
            row.insertCell().textContent = order.receivedAt;
            row.insertCell().textContent = order.odometer;
            row.insertCell().textContent = order.orderStatus;
            row.insertCell().textContent = order.completedAt ?? "—";
        }
    } catch (requestError) {
        error.textContent = requestError.message;
        error.hidden = false;
    }
}

async function loadSession() {
    try {
        const response = await apiRequest("/api/auth/me");

        if (response.status === 401) {
            return;
        }

        if (!response.ok) {
            throw new Error("Could not check the session.");
        }

        const { username } = await response.json();

        status.textContent = `Logged in as ${username}.`;
        content.hidden = false;
        logoutButton.hidden = false;

        await loadLastOrders();
    } catch {
        status.hidden = true;
        error.textContent = "Session could not be verified. Check if the backend is running.";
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
            throw new Error("Could not sign out.");
        }
    } catch {
        error.textContent = "Logout unsuccessful. Try again.";
        error.hidden = false;
    } finally {
        logoutButton.disabled = false;
    }
});

loadSession();