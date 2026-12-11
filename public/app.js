const taskList = document.querySelector("#tasks");
const form = document.querySelector("#task-form");
const message = document.querySelector("#message");
const health = document.querySelector("#health");

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { "content-type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}

function safeText(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

async function loadTasks() {
  taskList.replaceChildren(safeText("p", "Loading tasks…"));
  try {
    const tasks = await api("/api/tasks");
    taskList.replaceChildren();
    if (!tasks.length) {
      taskList.append(safeText("p", "No tasks yet. Add your first task above."));
      return;
    }
    for (const task of tasks) {
      const card = document.createElement("article");
      card.className = "task";
      const top = document.createElement("div");
      top.className = "task-top";
      const title = safeText("h3", task.title);
      const status = safeText("span", task.status.replace("-", " "), "status");
      top.append(title, status);
      card.append(top);
      if (task.description) card.append(safeText("p", task.description));

      const actions = document.createElement("div");
      actions.className = "task-actions";
      const nextStatus = task.status === "todo" ? "in-progress" : task.status === "in-progress" ? "done" : "todo";
      const update = safeText("button", `Move to ${nextStatus.replace("-", " ")}`);
      update.type = "button";
      update.addEventListener("click", async () => {
        try {
          await api(`/api/tasks/${task.id}`, {
            method: "PATCH",
            body: JSON.stringify({ title: task.title, description: task.description, status: nextStatus })
          });
          await loadTasks();
        } catch (error) { message.textContent = error.message; }
      });
      const remove = safeText("button", "Delete", "delete");
      remove.type = "button";
      remove.addEventListener("click", async () => {
        if (!confirm(`Delete "${task.title}"?`)) return;
        try {
          await api(`/api/tasks/${task.id}`, { method: "DELETE" });
          await loadTasks();
        } catch (error) { message.textContent = error.message; }
      });
      actions.append(update, remove);
      card.append(actions);
      taskList.append(card);
    }
  } catch (error) {
    taskList.replaceChildren(safeText("p", `Could not load tasks: ${error.message}`));
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  const payload = {
    title: document.querySelector("#title").value,
    description: document.querySelector("#description").value,
    status: document.querySelector("#status").value
  };
  try {
    await api("/api/tasks", { method: "POST", body: JSON.stringify(payload) });
    form.reset();
    message.style.color = "#14723d";
    message.textContent = "Task created.";
    await loadTasks();
  } catch (error) {
    message.style.color = "#b42318";
    message.textContent = error.message;
  }
});

document.querySelector("#refresh").addEventListener("click", loadTasks);

api("/api/health")
  .then(() => { health.textContent = "API online"; })
  .catch(() => { health.textContent = "API unavailable"; health.style.background = "#fff0ef"; health.style.color = "#b42318"; });

loadTasks();
