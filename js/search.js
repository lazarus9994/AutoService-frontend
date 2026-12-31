export function setupSearch(loadResults) {
    const input = document.getElementById("search_input");
    const button = document.getElementById("search_button");

    button.addEventListener("click", async () => {
        button.disabled = true;

        try {
            await loadResults(input.value.trim());
        } finally {
            button.disabled = false;
        }
    });
}