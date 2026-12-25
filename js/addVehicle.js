const customerFullName = new URLSearchParams(window.location.search).get("fullName");
const form = document.getElementById("add_vehicle_form");


async function sendData() {

    if (!customerFullName) {
        console.error("Missing customer name.");
        return;
    }

    const formData = new FormData(form);
    const vehicle = Object.fromEntries(formData);

    if (!vehicle.manufactureDate) {
        console.error("Select a manufacture date.");
        return;
    }

    vehicle.manufactureYear = `${vehicle.manufactureDate}T00:00:00`;
    delete vehicle.manufactureDate;
    vehicle.customerFullName = customerFullName;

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

        const response = await fetch("http://localhost:8080/api/vehicles/addVehicle", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-CSRF-TOKEN": token
            },
            body: JSON.stringify(vehicle)
        });

        if (!response.ok) {
            throw new Error(`Failed to add the vehicle (HTTP ${response.status}).`);
        }

        console.log("Vehicle added successfully.");
    } catch (error) {
        console.error(error.message);
    }
}


form.addEventListener("submit", (event) => {
    event.preventDefault();
    sendData();
});