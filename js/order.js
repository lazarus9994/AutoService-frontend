import { apiRequest } from "./api.js";
import { API_BASE_URL } from "./config.js";

const uuid = new URLSearchParams(window.location.search).get("uuid");
const orderId = encodeURIComponent(uuid);
const orderPath = `/api/serviceOrder/${orderId}`;
const workPath = `/api/serviceWork/${orderId}`;
const materialsPath = `/api/usedMaterials/${orderId}`;

const orderError = document.getElementById("order-error");
const reportedIssues = document.getElementById("reported-issues");
const conditionNotes = document.getElementById("condition-notes");
const descriptionFields = document.getElementById("condition-note-descriptions");
const completeButton = document.getElementById("complete-order-button");

let orderClosed = true;

function showError(error) {
    orderError.textContent = error.message;
    orderError.hidden = false;
}

async function loadOrder() {
    const response = await fetch(API_BASE_URL + orderPath, {
        method: "GET",
        credentials: "include",
        signal: AbortSignal.timeout(10000)
    });

    if (response.status === 401) {
        window.location.replace("./login.html");
        throw new Error("Session expired.");
    }

    if (!response.ok) {
        throw new Error(`Could not load order (HTTP ${response.status}).`);
    }

    const order = await response.json();

    document.getElementById("order-uuid").textContent = order.uuid;
    document.getElementById("order-vehicle-vin").textContent = order.vehicleVin;
    document.getElementById("order-status").textContent = order.orderStatus;
    document.getElementById("order-received-at").textContent = order.receivedAt;
    document.getElementById("order-odometer").textContent = order.odometer;
    document.getElementById("order-created-by").textContent = order.createdByUser;
    document.getElementById("order-completed-at").textContent = order.completedAt ?? "-";

    orderClosed = order.orderStatus === "CLOSED";
    completeButton.disabled = orderClosed;
    completeButton.textContent = orderClosed ? "Order Closed" : "Complete Order";
    completeButton.classList.toggle("order-closed", orderClosed);

    for (const controls of document.querySelectorAll(".order-edit-controls")) {
        controls.hidden = orderClosed;
    }

    for (const button of document.querySelectorAll(".order-delete-button")) {
        button.hidden = orderClosed;
    }

    const issues = order.reportedIssueList ?? [];
    const notes = order.conditionNoteList ?? [];

    if (issues.length > 0) {
        reportedIssues.replaceChildren();

        for (const issue of issues) {
            const item = document.createElement("li");
            item.textContent = (issue.description ?? []).join(", ");
            reportedIssues.appendChild(item);
        }
    }

    if (notes.length > 0) {
        conditionNotes.replaceChildren();

        for (const note of notes) {
            const item = document.createElement("li");
            const descriptions = (note.description ?? []).join(", ");

            item.textContent = `${note.conditionNoteStage}: ${descriptions}`;
            conditionNotes.appendChild(item);
        }
    }
}

const saveIssueButton = document.getElementById("save-reported-issue");

saveIssueButton.addEventListener("click", async () => {
    if (!uuid) return;

    const field = document.getElementById("issue-description");
    const description = field.value.trim();

    if (!description) {
        field.focus();
        return;
    }

    orderError.hidden = true;
    saveIssueButton.disabled = true;

    try {
        const response = await apiRequest(`/api/reportedIssue/${orderId}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ description })
        });

        if (!response.ok) {
            throw new Error(`Could not save issue (HTTP ${response.status}).`);
        }

        field.value = "";
        await loadOrder();
    } catch (error) {
        showError(error);
    } finally {
        saveIssueButton.disabled = false;
    }
});

const addDescriptionButton = document.getElementById("add-condition-description");

addDescriptionButton.addEventListener("click", () => {
    const number = descriptionFields.querySelectorAll("textarea").length + 1;
    const field = document.createElement("div");
    const label = document.createElement("label");
    const textarea = document.createElement("textarea");

    field.className = "field";
    textarea.id = `condition-description-${number}`;
    textarea.name = "conditionDescriptions";
    textarea.rows = 3;

    label.htmlFor = textarea.id;
    label.textContent = `Description ${number}`;

    field.append(label, textarea);
    descriptionFields.appendChild(field);
    textarea.focus();
});

const saveNoteButton = document.getElementById("save-condition-note");

saveNoteButton.addEventListener("click", async () => {
    if (!uuid) return;

    const fields = descriptionFields.querySelectorAll("textarea");
    const description = [];

    for (const field of fields) {
        const text = field.value.trim();

        if (text) {
            description.push(text);
        }
    }

    if (description.length === 0) {
        fields[0]?.focus();
        return;
    }

    orderError.hidden = true;
    saveNoteButton.disabled = true;

    try {
        const response = await apiRequest(`/api/conditionNote/${orderId}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ description })
        });

        if (!response.ok) {
            throw new Error(`Could not save condition note (HTTP ${response.status}).`);
        }

        for (const field of fields) {
            field.value = "";
        }

        await loadOrder();
    } catch (error) {
        showError(error);
    } finally {
        saveNoteButton.disabled = false;
    }
});

async function loadServiceWork() {
    const response = await fetch(API_BASE_URL + workPath, {
        method: "GET",
        credentials: "include"
    });

    if (response.status === 401) {
        window.location.replace("./login.html");
        throw new Error("Session expired.");
    }

    if (!response.ok) {
        throw new Error(`Could not load service work (HTTP ${response.status}).`);
    }

    const serviceWork = await response.json();
    const list = document.getElementById("service-work");
    let total = 0;

    list.replaceChildren();

    for (const work of serviceWork) {
        const price = Number(work.price);
        total += price;

        const item = document.createElement("li");
        item.textContent = `${work.description} - ${price.toFixed(2)} `;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.classList.add("order-delete-button");
        deleteButton.hidden = orderClosed;
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async () => {
            orderError.hidden = true;
            deleteButton.disabled = true;

            try {
                const response = await apiRequest(
                    `${workPath}/${encodeURIComponent(work.uuid)}`,
                    { method: "DELETE" }
                );

                if (!response.ok) {
                    throw new Error(`Could not delete service work (HTTP ${response.status}).`);
                }

                await loadServiceWork();
            } catch (error) {
                showError(error);
            } finally {
                deleteButton.disabled = false;
            }
        });

        item.appendChild(deleteButton);
        list.appendChild(item);
    }

    if (serviceWork.length === 0) {
        const item = document.createElement("li");
        item.textContent = "No service work to display.";
        list.appendChild(item);
    }

    document.getElementById("service-work-total").textContent = total.toFixed(2);
}

const saveWorkButton = document.getElementById("save-service-work");

saveWorkButton.addEventListener("click", async () => {
    if (!uuid) return;

    const field = document.getElementById("work-description");
    const price = document.getElementById("work-price");
    const description = field.value.trim();

    if (!description) {
        field.focus();
        return;
    }

    if (!price.reportValidity()) return;

    orderError.hidden = true;
    saveWorkButton.disabled = true;

    try {
        const response = await apiRequest(workPath, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ description, price: price.valueAsNumber })
        });

        if (!response.ok) {
            throw new Error(`Could not save service work (HTTP ${response.status}).`);
        }

        field.value = "";
        price.value = "";
        await loadServiceWork();
    } catch (error) {
        showError(error);
    } finally {
        saveWorkButton.disabled = false;
    }
});

async function loadMaterials() {
    const response = await fetch(API_BASE_URL + materialsPath, {
        method: "GET",
        credentials: "include"
    });

    if (response.status === 401) {
        window.location.replace("./login.html");
        throw new Error("Session expired.");
    }

    if (!response.ok) {
        throw new Error(`Could not load materials (HTTP ${response.status}).`);
    }

    const materials = await response.json();
    const list = document.getElementById("used-materials");
    let total = 0;

    list.replaceChildren();

    for (const material of materials) {
        const price = Number(material.price);
        const lineTotal = price * Number(material.quantity);
        total += lineTotal;

        const item = document.createElement("li");
        item.textContent =
            `${material.description} - ${material.quantity} x ${price.toFixed(2)} = ${lineTotal.toFixed(2)} `;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.classList.add("order-delete-button");
        deleteButton.hidden = orderClosed;
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async () => {
            orderError.hidden = true;
            deleteButton.disabled = true;

            try {
                const response = await apiRequest(
                    `${materialsPath}/${encodeURIComponent(material.uuid)}`,
                    { method: "DELETE" }
                );

                if (!response.ok) {
                    throw new Error(`Could not delete material (HTTP ${response.status}).`);
                }

                await loadMaterials();
            } catch (error) {
                showError(error);
            } finally {
                deleteButton.disabled = false;
            }
        });

        item.appendChild(deleteButton);
        list.appendChild(item);
    }

    if (materials.length === 0) {
        const item = document.createElement("li");
        item.textContent = "No used materials to display.";
        list.appendChild(item);
    }

    document.getElementById("used-materials-total").textContent = total.toFixed(2);
}

const saveMaterialButton = document.getElementById("save-used-material");

saveMaterialButton.addEventListener("click", async () => {
    if (!uuid) return;

    const name = document.getElementById("material-name");
    const price = document.getElementById("material-price");
    const quantity = document.getElementById("material-quantity");
    const description = name.value.trim();

    if (!description) {
        name.focus();
        return;
    }

    if (!price.reportValidity() || !quantity.reportValidity()) return;

    if (!Number.isFinite(quantity.valueAsNumber) || quantity.valueAsNumber <= 0) {
        showError(new Error("Enter a quantity greater than zero."));
        quantity.focus();
        return;
    }

    orderError.hidden = true;
    saveMaterialButton.disabled = true;

    try {
        const response = await apiRequest(materialsPath, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                description,
                price: price.valueAsNumber,
                quantity: quantity.valueAsNumber
            })
        });

        if (!response.ok) {
            throw new Error(`Could not save material (HTTP ${response.status}).`);
        }

        name.value = "";
        price.value = "";
        quantity.value = "";
        await loadMaterials();
    } catch (error) {
        showError(error);
    } finally {
        saveMaterialButton.disabled = false;
    }
});

const completeOrderDialog = document.getElementById("complete-order-dialog");
const cancelCompleteOrder = document.getElementById("order-form-close-cancel");
const closeOrderForm = document.getElementById("order-form-close");

completeButton.addEventListener("click", () => {
    completeOrderDialog.showModal();
});

cancelCompleteOrder.addEventListener("click", () => {
    completeOrderDialog.close();
});

closeOrderForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const noteField = document.getElementById("handover-note");
    const submitButton = document.getElementById("order-form-close-button");
    const errorMessage = document.getElementById("handover-note-error");
    const handoverNote = noteField.value.trim();

    if (!uuid) return;

    errorMessage.textContent = "";

    if (!handoverNote) {
        errorMessage.textContent = "Enter a handover note.";
        noteField.focus();
        return;
    }

    submitButton.disabled = true;

    try {
        const response = await apiRequest(`${orderPath}/complete`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ handoverNote })
        });

        if (!response.ok) {
            throw new Error(`Could not complete order (HTTP ${response.status}).`);
        }

        closeOrderForm.reset();
        completeOrderDialog.close();
        await loadOrder().catch(showError);
    } catch (error) {
        errorMessage.textContent = error.message;
    } finally {
        submitButton.disabled = false;
    }
});

if (uuid) {
    loadOrder().catch(showError);
    loadServiceWork().catch(showError);
    loadMaterials().catch(showError);
} else {
    showError(new Error("Missing order ID."));
}