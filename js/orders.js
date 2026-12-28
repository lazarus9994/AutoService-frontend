const orders_table = document.getElementById("orders_table");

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

    const response =  fetch("http://localhost:8080/api/serviceOrders", {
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

    }).then((orders) => {

        if (orders.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 7;
            cell.textContent = "No orders found";

            row.appendChild(cell);
            orders_table.appendChild(row);
            return;
        }

        for (let i = 0; i < orders.length; i++) {

            let a = document.createElement("a");
            let tr = document.createElement("tr");

            let uuid = document.createElement("td");
            let vehicleVin = document.createElement("td");
            let createdByUser = document.createElement("td");
            let receivedAt = document.createElement("td");
            let odometer = document.createElement("td");
            let orderStatus = document.createElement("td");
            let completedAt = document.createElement("td");

            a.textContent = orders[i].uuid;
            a.href = `./order.html?uuid=${encodeURIComponent(orders[i].uuid)}`;


            uuid.appendChild(a);

            vehicleVin.textContent = orders[i].vehicleVin
            createdByUser.textContent = orders[i].createdByUser;
            receivedAt.textContent = orders[i].receivedAt;
            odometer.textContent = orders[i].odometer;
            orderStatus.textContent = orders[i].orderStatus;
            if (orders[i].orderStatus === "COMPLETED") {

                completedAt.textContent = orders[i].completedAt;
            }

            tr.appendChild(uuid);
            tr.appendChild(vehicleVin);
            tr.appendChild(createdByUser);
            tr.appendChild(receivedAt);
            tr.appendChild(odometer);
            tr.appendChild(orderStatus);
            tr.appendChild(completedAt);

            orders_table.appendChild(tr);

        }
    }).catch(error => console.error(error));
}catch (error) {
    console.error(error.message);
}