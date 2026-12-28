const vin = new URLSearchParams(window.location.search).get("vin");
const vehicle_orders = document.getElementById("vehicle-orders");

const addOrderLink = document.getElementById("add-order-button");

if (vin) {
    addOrderLink.href = `./addOrder.html?vin=${encodeURIComponent(vin)}`;
}


const registration_number = document.getElementById("vehicle-registration-number");
const vehicle_vin = document.getElementById("vehicle-vin");
const vehicle_make = document.getElementById("vehicle-make");
const vehicle_model = document.getElementById("vehicle-model");
const vehicle_manufacture_date = document.getElementById("vehicle-manufacture-date");
const vehicle_owner = document.getElementById("vehicle-owner");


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

    const response =  fetch(`http://localhost:8080/api/vehicles/${encodeURIComponent(vin)}`, {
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

    }).then((vehicle) => {

        registration_number.textContent = vehicle.registrationNumber;
        vehicle_vin.textContent = vehicle.vin;
        vehicle_make.textContent = vehicle.make;
        vehicle_model.textContent = vehicle.model;
        vehicle_manufacture_date.textContent = vehicle.manufactureYear;
        vehicle_owner.textContent = vehicle.customerFullName;


        return fetch(`http://localhost:8080/api/serviceOrder/${encodeURIComponent(vin)}/orders`, {
            method: "GET",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-CSRF-TOKEN": token
            }
        }).then((response) => {
            if (!response.ok) {
                throw new Error(`Failed to load orders (HTTP ${response.status}).`);
            }

            return response.json();
        }).then(orders => {
            if (orders.length === 0) {
                return;
            }

            vehicle_orders.replaceChildren();

            for(let i = 0; i < orders.length; i++) {
                let a = document.createElement("a");
                let tr = document.createElement("tr");

                let orderStatus = document.createElement("td");
                let vehicleVin = document.createElement("td");
                let createdByUser = document.createElement("td");
                let receivedAt = document.createElement("td");
                let odometer = document.createElement("td");
                let status = document.createElement("td");
                let completedAt = document.createElement("td");

                a.textContent = orders[i].uuid;
                a.href = `./order.html?uuid=${encodeURIComponent(orders[i].uuid)}`;
                orderStatus.appendChild(a);

                vehicleVin.textContent = orders[i].vehicleVin;
                createdByUser.textContent = orders[i].createdByUser;
                receivedAt.textContent = orders[i].receivedAt;
                odometer.textContent = orders[i].odometer;
                status.textContent = orders[i].orderStatus;

                completedAt.textContent = orders[i].completedAt;

                tr.appendChild(orderStatus);
                tr.appendChild(vehicleVin);
                tr.appendChild(createdByUser);
                tr.appendChild(receivedAt);
                tr.appendChild(odometer);
                tr.appendChild(status);
                tr.appendChild(completedAt);

                vehicle_orders.appendChild(tr);
            }
        })



    }).catch(error => console.error(error));
}catch (error) {
    console.error(error.message);
}
