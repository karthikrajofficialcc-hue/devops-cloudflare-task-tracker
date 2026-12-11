import { validateTask } from "./validation.js";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({ status: "ok", service: "devops-task-tracker", timestamp: new Date().toISOString() });
    }

    if (url.pathname === "/api/tasks" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT id, title, description, status, created_at, updated_at FROM tasks ORDER BY id DESC"
      ).all();
      return json(results);
    }

    if (url.pathname === "/api/tasks" && request.method === "POST") {
      const body = await readJson(request);
      const checked = validateTask(body);
      if (!checked.ok) return json({ error: checked.error }, 400);

      const { title, description, status } = checked.value;
      const result = await env.DB.prepare(
        "INSERT INTO tasks (title, description, status) VALUES (?, ?, ?)"
      ).bind(title, description, status).run();

      const task = await env.DB.prepare(
        "SELECT id, title, description, status, created_at, updated_at FROM tasks WHERE id = ?"
      ).bind(result.meta.last_row_id).first();

      return json(task, 201);
    }

    const match = url.pathname.match(/^\/api\/tasks\/(\d+)$/);
    if (match) {
      const id = Number(match[1]);

      if (request.method === "PATCH") {
        const body = await readJson(request);
        const checked = validateTask(body);
        if (!checked.ok) return json({ error: checked.error }, 400);

        const { title, description, status } = checked.value;
        const result = await env.DB.prepare(
          "UPDATE tasks SET title = ?, description = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
        ).bind(title, description, status, id).run();

        if (result.meta.changes === 0) return json({ error: "Task not found." }, 404);
        const task = await env.DB.prepare(
          "SELECT id, title, description, status, created_at, updated_at FROM tasks WHERE id = ?"
        ).bind(id).first();
        return json(task);
      }

      if (request.method === "DELETE") {
        const result = await env.DB.prepare("DELETE FROM tasks WHERE id = ?").bind(id).run();
        if (result.meta.changes === 0) return json({ error: "Task not found." }, 404);
        return json({ message: "Task deleted." });
      }
    }

    if (url.pathname.startsWith("/api/")) {
      return json({ error: "API route not found." }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
