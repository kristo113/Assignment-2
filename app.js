import axios from "axios";

/* =========================
   CONFIG
========================= */
const API_BASE = "https://veff-2026-quotes.netlify.app/api/v1";
const API_LOCAL = "http://localhost:3000/api/v1"

/* =========================
   QUOTE FEATURE
========================= */

const loadQuote = async (category = "general") => {
  try {
    const response = await axios.get(`${API_BASE}/quotes`, {params: {category}});
    const element = document.getElementById("quote-text");
    const author = document.getElementById("quote-author");
    console.log(response.data);
    element.textContent = `"${response.data.quote}"`;
    author.textContent = `${response.data.author}`;
  } catch (error) {
    console.error(error);
  }
};

/* =========================
   TODAYS TASKS
========================= */

// Fetch tasks from backend and render them as checkboxes
async function loadTasks() {
  const res = await fetch(`${API_LOCAL}/tasks`);
  const data = await res.json();

  const taskList = document.querySelector(".task-list");
  taskList.innerHTML = "";

  data.forEach(task => {
    const li = document.createElement("li");
    li.innerHTML = `
      <label>
        <input type="checkbox" data-id="${task.id}" ${task.finished ? "checked" : ""}>
        ${task.task}
      </label>
    `;
    taskList.appendChild(li);
  });

  // Update finished status when checkbox is clicked
  taskList.addEventListener("change", async (e) => {
    if (e.target.type === "checkbox") {
      const id = e.target.dataset.id;
      const finished = e.target.checked ? 1 : 0;

      await fetch(`${API_LOCAL}/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ finished })
      });
    }
  });
}
loadTasks();

// Post a new task to the backend and refresh the list
async function addTask(taskText) {
  const res = await fetch(`${API_LOCAL}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ task: taskText })
  });

  if (res.ok) {
    await loadTasks();
  }
}

/* =========================
   QUICK NOTES
========================= */

// Append notes as list items without clearing existing ones
function renderNotes(notesText) {
  let notesList = document.querySelector(".notes-list");

  // Create the list dynamically if it doesn't exist in the HTML
  if (!notesList) {
    notesList = document.createElement("ul");
    notesList.classList.add("notes-list");
    document.getElementById("notes-text").parentNode.appendChild(notesList);
  }

  // Each line in the textarea becomes a new list item added to the list
  notesText.split("\n").forEach(line => {
    if (line.trim()) {
      const li = document.createElement("li");
      li.textContent = line.trim();
      notesList.appendChild(li);
    }
  });
}

// Fetch existing notes from backend and display them
async function loadNotes() {
  const res = await fetch(`${API_LOCAL}/notes`);
  const data = await res.json();
  document.getElementById("notes-text").value = data.notes;
  renderNotes(data.notes);
}

// Save notes to the backend
async function saveNotes(notesText) {
  const res = await fetch(`${API_LOCAL}/notes`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ notes: notesText })
  });

  if (res.ok) {
    console.log("Notes saved!");
  }
}

/* =========================
   EVENT WIRING
========================= */

const wireQuoteEvents = () => {
  const button = document.getElementById("new-quote-btn");
  if (button) {
    button.addEventListener("click", () => {
      const select = document.getElementById("quote-category-select");
      const category = select?.value || "general";
      loadQuote(category);
    });
  }

  const select = document.getElementById("quote-category-select");
  if (select) {
    select.addEventListener("change", () => {
      loadQuote(select.value || "general");
    });
  }
};

const wireTaskEvents = () => {
  const button = document.getElementById("add-task-btn");
  if (button) {
    button.addEventListener("click", () => {
      const input = document.getElementById("new-task");
      const taskText = input.value.trim();
      if (taskText) {
        addTask(taskText);
        input.value = "";
      }
    });
  }
};

const wireNotesEvents = () => {
  const button = document.getElementById("save-notes-btn");
  const textarea = document.getElementById("notes-text");

  // Enable save button when user types
  textarea.addEventListener("input", () => {
    button.disabled = false;
  });

  if (button) {
    button.addEventListener("click", () => {
      const notesText = textarea.value.trim();
      if (notesText) {
        saveNotes(notesText);
        renderNotes(notesText); // append new notes to the list
        textarea.value = "";    // clear textarea after saving
        button.disabled = true;
      }
    });
  }
};

/* =========================
   INIT
========================= */

const init = async () => {
  wireQuoteEvents();
  wireTaskEvents();
  wireNotesEvents();
  loadNotes();

  const select = document.getElementById("quote-category-select");
  const category = select?.value || "general";
  await loadQuote(category);
};

/* =========================
   EXPORT (DO NOT REMOVE)
========================= */

export { init, loadQuote, wireQuoteEvents };

init();