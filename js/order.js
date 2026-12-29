import { apiRequest } from "./api.js";

const byId = (id) => document.getElementById(id);
const uuid = new URLSearchParams(window.location.search).get("uuid");
const orderId = encodeURIComponent(uuid);
const orderPath = `/api/serviceOrder/${orderId}`;
const workPath = `/api/serviceWork/${orderId}`;
const materialsPath = `/api/usedMaterials/${orderId}`;

const orderError = byId("order-error");
const completeButton = byId("complete-order-button");
const completionMessage = byId("complete-order-message");
const descriptionFields = byId("condition-note-descriptions");

async function request(path, options) {
    const response = await apiRequest(path, {
        redirectOnUnauthorized: false,
        ...options
    });

    if (!response.ok) {
        throw new Error(`Request failed (HTTP ${response.status}): ${path}`);
    }

    return response;
}

function postJson(path, data) {
    return request(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
}

function showError(error) {
    orderError.textContent = error.message;
    orderError.hidden = false;
}

function bindAction(button, action) {
    button.addEventListener("click", async () => {
        orderError.hidden = true;
        button.disabled = true;

        try {
            await action();
        } catch (error) {
            showError(error);
        } finally {
            button.disabled = false;
        }
    });
}

function appendListItem(list, text) {
    const item = document.createElement("li");
    item.textContent = text;
    list.appendChild(item);
    return item;
}

function renderNotes(list, entries, emptyMessage) {
    list.replaceChildren();

    if (entries.length === 0) {
        appendListItem(list, emptyMessage);
        return;
    }

    for (const entry of entries) {
        const item = appendListItem(list, entry.conditionNoteStage ?? "");
        const descriptions = document.createElement("ul");

        for (const description of entry.description ?? []) {
            appendListItem(descriptions, description);
        }

        item.appendChild(descriptions);
    }
}

function renderOrderStatus(order) {
    const closed = order.orderStatus === "CLOSED";

    byId("order-status").textContent = order.orderStatus;
    byId("order-completed-at").textContent = order.completedAt ?? "—";
    completeButton.textContent = closed ? "Order Closed" : "Complete Order";
    completeButton.disabled = closed;
}

async function loadOrder() {
    const response = await request(orderPath, {
        signal: AbortSignal.timeout(10000)
    });
    const order = await response.json();

    byId("order-uuid").textContent = order.uuid;
    byId("order-vehicle-vin").textContent = order.vehicleVin;
    byId("order-received-at").textContent = order.receivedAt;
    byId("order-odometer").textContent = order.odometer;
    byId("order-created-by").textContent = order.createdByUser;

    renderOrderStatus(order);
    renderNotes(
        byId("reported-issues"),
        order.reportedIssueList ?? [],
        "No reported issues to display."
    );
    renderNotes(
        byId("condition-notes"),
        order.conditionNoteList ?? [],
        "No condition notes to display."
    );
}

async function loadCharges({ path, listId, totalId, emptyMessage, rowText, lineTotal }) {
    const response = await request(path);
    const entries = await response.json();
    const list = byId(listId);
    const total = byId(totalId);

    function updateTotal() {
        total.textContent = entries.reduce((sum, entry) => sum + lineTotal(entry), 0).toFixed(2);
    }

    list.replaceChildren();
    updateTotal();

    if (entries.length === 0) {
        appendListItem(list, emptyMessage);
        return;
    }

    for (const entry of entries) {
        const item = appendListItem(list, rowText(entry) + " ");
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";

        bindAction(deleteButton, async () => {
            await request(`${path}/${encodeURIComponent(entry.uuid)}`, {
                method: "DELETE"
            });

            const index = entries.findIndex((current) => current.uuid === entry.uuid);
            if (index !== -1) {
                entries.splice(index, 1);
            }

            item.remove();
            updateTotal();

            if (entries.length === 0) {
                appendListItem(list, emptyMessage);
            }
        });

        item.appendChild(deleteButton);
    }
}

function loadServiceWork() {
    return loadCharges({
        path: workPath,
        listId: "service-work",
        totalId: "service-work-total",
        emptyMessage: "No service work to display.",
        rowText: (work) => `${work.description} — ${Number(work.price).toFixed(2)}`,
        lineTotal: (work) => Number(work.price)
    });
}

function loadMaterials() {
    return loadCharges({
        path: materialsPath,
        listId: "used-materials",
        totalId: "used-materials-total",
        emptyMessage: "No used materials to display.",
        rowText: (material) =>
            `${material.description} — ${material.quantity} × ${Number(material.price).toFixed(2)}`,
        lineTotal: (material) => Number(material.price) * Number(material.quantity)
    });
}

byId("add-condition-description").addEventListener("click", () => {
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

if (uuid) {
    bindAction(byId("save-reported-issue"), async () => {
        const input = byId("issue-description");
        const description = input.value.trim();

        if (!description) {
            input.focus();
            return;
        }

        await postJson(`/api/reportedIssue/${orderId}`, { description });
        input.value = "";
        await loadOrder();
    });

    bindAction(byId("save-condition-note"), async () => {
        const inputs = descriptionFields.querySelectorAll("textarea");
        const description = Array.from(inputs, (input) => input.value.trim()).filter(Boolean);

        if (description.length === 0) {
            inputs[0]?.focus();
            return;
        }

        await postJson(`/api/conditionNote/${orderId}`, { description });

        for (const input of inputs) {
            input.value = "";
        }

        await loadOrder();
    });

    bindAction(byId("save-service-work"), async () => {
        const input = byId("work-description");
        const price = byId("work-price");
        const description = input.value.trim();

        if (!description) {
            input.focus();
            return;
        }

        if (!price.reportValidity()) {
            return;
        }

        await postJson(workPath, { description, price: price.valueAsNumber });
        input.value = "";
        price.value = "";
        await loadServiceWork();
    });

    bindAction(byId("save-used-material"), async () => {
        const name = byId("material-name");
        const price = byId("material-price");
        const quantity = byId("material-quantity");

        if (!name.reportValidity() || !price.reportValidity() || !quantity.reportValidity()) {
            return;
        }

        const description = name.value.trim();
        if (!description || quantity.valueAsNumber <= 0) {
            throw new Error("Enter a material name and a quantity greater than zero.");
        }

        await postJson(materialsPath, {
            description,
            price: price.valueAsNumber,
            quantity: quantity.valueAsNumber
        });

        name.value = "";
        price.value = "";
        quantity.value = "";
        await loadMaterials();
    });

    completeButton.addEventListener("click", async () => {
        completeButton.disabled = true;
        completionMessage.textContent = "Closing order…";

        try {
            const response = await apiRequest(`${orderPath}/complete`, {
                method: "PATCH",
                redirectOnUnauthorized: false,
                signal: AbortSignal.timeout(10000)
            });

            if (!response.ok) {
                completionMessage.textContent =
                    `Could not close the order (HTTP ${response.status}).`;
                completeButton.disabled = false;
                return;
            }

            byId("order-status").textContent = "CLOSED";
            completeButton.textContent = "Order Closed";
            completionMessage.textContent = "Order closed.";

            try {
                await loadOrder();
            } catch {
                completionMessage.textContent =
                    "Order closed. Reload the page to see the completion date.";
            }
        } catch (error) {
            console.error(error.message);
            completionMessage.textContent =
                "Could not confirm the result. Reload the page to check the order status.";
        }
    });

    loadOrder().catch(showError);
    loadServiceWork().catch(showError);
    loadMaterials().catch(showError);
} else {
    showError(new Error("Missing order ID."));
}