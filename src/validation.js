export function validateTask(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description =
    typeof input.description === "string" ? input.description.trim() : "";
  const allowedStatuses = ["todo", "in-progress", "done"];
  const status = input.status ?? "todo";

  if (!title) return { ok: false, error: "Task title is required." };
  if (title.length > 100) {
    return { ok: false, error: "Title must be 100 characters or fewer." };
  }
  if (description.length > 500) {
    return { ok: false, error: "Description must be 500 characters or fewer." };
  }
  if (!allowedStatuses.includes(status)) {
    return { ok: false, error: "Status must be todo, in-progress, or done." };
  }

  return { ok: true, value: { title, description, status } };
}
