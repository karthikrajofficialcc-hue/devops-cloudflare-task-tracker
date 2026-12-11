import test from "node:test";
import assert from "node:assert/strict";
import { validateTask } from "../src/validation.js";

test("accepts a valid task and trims whitespace", () => {
  const result = validateTask({ title: "  Learn Git  ", description: " basics " });
  assert.equal(result.ok, true);
  assert.equal(result.value.title, "Learn Git");
  assert.equal(result.value.description, "basics");
  assert.equal(result.value.status, "todo");
});

test("rejects an empty title", () => {
  assert.equal(validateTask({ title: " " }).ok, false);
});

test("rejects an unsupported status", () => {
  assert.equal(validateTask({ title: "Task", status: "blocked" }).ok, false);
});

test("rejects a title longer than 100 characters", () => {
  assert.equal(validateTask({ title: "x".repeat(101) }).ok, false);
});
