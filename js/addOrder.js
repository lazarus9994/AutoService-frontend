const conditionNotes = document.getElementById("condition-notes");
const addNoteButton = document.getElementById("add-condition-note-button");
const addOrderFrom = document.getElementById("add_order_form");

const vin = new URLSearchParams(window.location.search).get("vin");
document.getElementById("order-vin").value = vin ?? "";

addNoteButton.addEventListener("click", () => {
    const field = document.createElement("div");
    field.className = "field";

    const note = document.createElement("textarea");
    note.id = `condition-note-${conditionNotes.children.length + 1}`;
    note.name = "conditionNotes";
    note.rows = 3;

    const label = document.createElement("label");
    label.htmlFor = note.id;
    label.textContent = `Condition Note ${conditionNotes.children.length + 1}`;

    field.append(label, note);
    conditionNotes.appendChild(field);
    note.focus();
});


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

        const formData = new FormData(addOrderFrom);
        const order = Object.fromEntries(formData);
        order.conditionNotes = formData.getAll("conditionNotes");

        const response = await fetch("http://localhost:8080/api/serviceOrder/addOrder", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-CSRF-TOKEN": token
            },
            body: JSON.stringify(order)
        });

        if (!response.ok) {
            throw new Error(`Failed to add order (HTTP ${response.status}).`);
        }

        console.log("Order added successfully.");
        window.location.href = "./orders.html";
    } catch (error) {
        console.error(error.message);
    }
}

addOrderFrom.addEventListener("submit", (event) => {
    event.preventDefault();
    sendData();
});
