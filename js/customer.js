const fullName = new URLSearchParams(window.location.search).get("fullName");
const customer_vehicles = document.getElementById("customer-vehicles");

const name = document.getElementById("customer-name");
const email = document.getElementById("customer-email");
const phone = document.getElementById("customer-phone");

const addVehicleLink = document.getElementById("add-vehicle-button");

if (fullName) {
    addVehicleLink.href = `./addVehicle.html?fullName=${encodeURIComponent(fullName)}`;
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

    const response =  fetch(`http://localhost:8080/api/customers/${encodeURIComponent(fullName)}`, {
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

    }).then((customer) => {

        name.textContent = customer.fullName;
        email.textContent = customer.email;
        phone.textContent = customer.phone;

        for (let i = 0; i < customer.vehicleList.length; i++) {
            let a = document.createElement("a");
            let tr = document.createElement("tr");

            let registrationNumber = document.createElement("td");
            let vin = document.createElement("td");
            let make = document.createElement("td");
            let model = document.createElement("td");
            let manufactureYear = document.createElement("td");

            a.textContent = customer.vehicleList[i].registrationNumber;
            a.href = `./vehicle.html?vin=${encodeURIComponent(customer.vehicleList[i].vin)}`;
            registrationNumber.appendChild(a);

            vin.textContent = customer.vehicleList[i].vin;
            make.textContent = customer.vehicleList[i].make;
            model.textContent = customer.vehicleList[i].model;
            manufactureYear.textContent = customer.vehicleList[i].manufactureYear;

            registrationNumber.appendChild(a);

            tr.appendChild(registrationNumber);
            tr.appendChild(vin);
            tr.appendChild(make);
            tr.appendChild(model);
            tr.appendChild(manufactureYear);

            customer_vehicles.appendChild(tr);
        }

    }).catch(error => console.error(error));
}catch (error) {
    console.error(error.message);
}