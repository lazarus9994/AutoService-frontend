const conditionNotes = document.getElementById("condition-notes");
const addNoteButton = document.getElementById("add-condition-note-button");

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