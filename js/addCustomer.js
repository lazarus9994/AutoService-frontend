async function sendData() {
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

        const formData = new FormData(form);
        const customer = Object.fromEntries(formData);

        const response = await fetch("http://localhost:8080/api/addCustomer", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-CSRF-TOKEN": token
            },
            body: JSON.stringify(customer)
        });

        if (!response.ok) {
            throw new Error(`Failed to add the customer (HTTP ${response.status}).`);
        }

        console.log("Customer added successfully.");
    } catch (error) {
        console.error(error.message);
    }
}

const form = document.getElementById("add_customer_form");

form.addEventListener("submit", (event) => {
    event.preventDefault();
    sendData();
});