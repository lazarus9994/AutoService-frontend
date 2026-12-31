import { setupSearch } from "./search.js";

const vehicles_table = document.getElementById("vehicles_table");

async function loadVehicles(search = "") {
    const url = new URL("http://localhost:8080/api/vehicles");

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

        const {token} = await csrfResponse.json();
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

        }).then((vehicles) => {
            vehicles_table.replaceChildren();

            if (vehicles.length === 0) {
                const row = document.createElement("tr");
                const cell = document.createElement("td");

                cell.colSpan = 6;
                cell.textContent = "No vehicles found";

                row.appendChild(cell);
                vehicles_table.appendChild(row);
                return;
            }

            for (let i = 0; i < vehicles.length; i++) {

                let a = document.createElement("a");
                let tr = document.createElement("tr");

                let customerFullName = document.createElement("td");
                let registrationNumber = document.createElement("td");
                let vin = document.createElement("td");
                let make = document.createElement("td");
                let model = document.createElement("td");
                let manufactureYear = document.createElement("td");

                a.textContent = vehicles[i].vin;
                a.href = `./vehicle.html?vin=${encodeURIComponent(vehicles[i].vin)}`;


                vin.appendChild(a);

                customerFullName.textContent = vehicles[i].customerFullName;
                registrationNumber.textContent = vehicles[i].registrationNumber
                make.textContent = vehicles[i].make;
                model.textContent = vehicles[i].model;
                manufactureYear.textContent = vehicles[i].manufactureYear;

                tr.appendChild(vin);
                tr.appendChild(customerFullName);
                tr.appendChild(registrationNumber);
                tr.appendChild(make);
                tr.appendChild(model);
                tr.appendChild(manufactureYear);

                vehicles_table.appendChild(tr);

            }
        }).catch(error => console.error(error));
    } catch (error) {
        console.error(error.message);
    }
}
setupSearch(loadVehicles);
loadVehicles();

