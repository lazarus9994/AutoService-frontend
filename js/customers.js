import { setupSearch } from "./search.js";

const customers_table = document.getElementById("customers_table");

async function loadCustomers(search = "") {
    const url = new URL("http://localhost:8080/api/customers");

    if (search) {
        url.searchParams.set("search", search);
    }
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

    await fetch(url, {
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

      customers_table.replaceChildren();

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
            a.href = `./customer.html?fullName=${encodeURIComponent(customers[i].fullName)}`;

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
}
}

setupSearch(loadCustomers);
loadCustomers();
