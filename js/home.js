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
        status.textContent = `Logged in as ${username}.`;
        content.hidden = false;
        logoutButton.hidden = false;
    } catch {
        status.hidden = true;
        error.textContent = "Session could not be verified. Check if the backend application is running.";
        error.hidden = false;
    }
}

/*const orders_table = document.getElementById("orders-table");

try {

    const csrfResponse = await fetch("http://localhost:8080/api/auth/csrf", {
        credentials: "include"
    });

    if (!csrfResponse.ok) {
        throw new Error(`Failed to fetch the CSRF token (HTTP ${csrfResponse.status}).`);
    }

    const { token } = await csrfResponse.json();
    if (!token) {
        throw new Error("The CSRF response is missing the token field.");
    }

    //TODO Change api endpoint for orders
  const response =  fetch("http://localhost:8080/api/customers", {
        method: "GET",
        credentials: "include",
        headers: {
        "Content-Type": "application/json",
            "X-CSRF-TOKEN": token
    }
}).then((response) => {
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);

        }

      return response.json();

    }).then((customers) => {

      if (customers.length === 0) {
          const row = document.createElement("tr");
          const cell = document.createElement("td");

          cell.colSpan = 3;
          cell.textContent = "No customers found";

          row.appendChild(cell);
          customers_table.appendChild(row);
          return;
      }

        for (let i = 0; i < customers.length; i++) {

            let a = document.createElement("a");
            let tr = document.createElement("tr");

            let fullName = document.createElement("td");
            let phone = document.createElement("td");
            let email = document.createElement("td");

            a.textContent = customers[i].fullName;
            a.href = `/${customers[i].fullName}`;

            fullName.appendChild(a);

            phone.textContent = customers[i].phone;
            email.textContent = customers[i].email;

            tr.appendChild(fullName);
            tr.appendChild(phone);
            tr.appendChild(email);

            customers_table.appendChild(tr);

        }
    }).catch(error => console.error(error));
}catch (error) {
    console.error(error.message);
}*/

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
