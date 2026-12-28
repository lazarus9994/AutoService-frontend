const uuid = new URLSearchParams(window.location.search).get("uuid");

const reported_issues = document.getElementById("reported-issues");
const condition_notes = document.getElementById("condition-notes");

const save_reported_issues = document.getElementById("save-reported-issue");

const order_uuid = document.getElementById("order-uuid");
const order_vehicle_vin = document.getElementById("order-vehicle-vin");
const order_status = document.getElementById("order-status");
const order_received_at = document.getElementById("order-received-at");
const order_odometer = document.getElementById("order-odometer");
const order_created_by = document.getElementById("order-created-by");
const order_completed_at = document.getElementById("order-completed-at");

const complete_order_button = document.getElementById("complete-order-button");


try{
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

    const response = await fetch(`http://localhost:8080/api/serviceOrder/${encodeURIComponent(uuid)}`, {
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
    }).then((order) => {
        order_uuid.textContent = order.uuid;
        order_vehicle_vin.textContent = order.vehicleVin;
        order_status.textContent = order.orderStatus;
        order_received_at.textContent = order.receivedAt;
        order_odometer.textContent = order.odometer;
        order_created_by.textContent = order.createdByUser;
        if (order.orderStatus === "COMPLETED") {
            order_completed_at.textContent = order.completedAt;
        }

        const issues = order.reportedIssueList ?? [];
        const notes = order.conditionNoteList ?? [];

        if (issues.length > 0) {
            reported_issues.replaceChildren();

            for (const issue of issues) {
                const issueItem = document.createElement("li");
                const descriptions = document.createElement("ul");

                for (const description of issue.description ?? []) {
                    const item = document.createElement("li");
                    item.textContent = description;
                    descriptions.appendChild(item);
                }

                issueItem.appendChild(descriptions);
                reported_issues.appendChild(issueItem);
            }
        }

        if (notes.length > 0) {
            condition_notes.replaceChildren();

            for (const note of notes) {
                const noteItem = document.createElement("li");
                const stage = document.createElement("strong");
                const descriptions = document.createElement("ul");

                stage.textContent = note.conditionNoteStage;

                for (const description of note.description ?? []) {
                    const item = document.createElement("li");
                    item.textContent = description;
                    descriptions.appendChild(item);
                }

                noteItem.append(stage, descriptions);
                condition_notes.appendChild(noteItem);


            }
        }

    });
}catch (error) {
    console.error(error);
}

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

        const description = document.getElementById("issue-description").value.trim();

        const response = await fetch(`http://localhost:8080/api/reportedIssue/${encodeURIComponent(uuid)}`, {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-CSRF-TOKEN": token
            },
            body: JSON.stringify({ description })
        });

        if (!response.ok) {
            throw new Error(`Failed to add order (HTTP ${response.status}).`);
        }

        console.log("Order added successfully.");
    } catch (error) {
        console.error(error.message);
    }
}

save_reported_issues.addEventListener("click", sendData);


const descriptionFields = document.getElementById("condition-note-descriptions");
const addDescriptionButton = document.getElementById("add-condition-description");

addDescriptionButton.addEventListener("click", () => {
    const number = descriptionFields.querySelectorAll("textarea").length + 1;
    const label = document.createElement("label");
    const textarea = document.createElement("textarea");

    textarea.id = `condition-description-${number}`;
    textarea.name = "conditionDescriptions";
    textarea.rows = 3;

    label.htmlFor = textarea.id;
    label.textContent = `Description ${number}`;

    const field = document.createElement("div");
    field.className = "field";
    field.append(label, textarea);
    descriptionFields.appendChild(field);
    textarea.focus();
});