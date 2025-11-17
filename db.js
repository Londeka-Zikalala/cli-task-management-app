// db.js - SQLite database for tasks
// ==================================
// This file connects to a local SQLite database using better-sqlite3.
// The pattern is:
// 1. Open / create the database file
// 2. Create the table if it does not exist
// 3. Export simple functions that run SQL (INSERT, SELECT, UPDATE, DELETE)

import Database from "better-sqlite3";

// This will create a file called "tasks.db" in your project folder.
const db = new Database("tasks.db");

// TODO 0: Create the tasks table
// ------------------------------
// Write a CREATE TABLE statement so that the table "tasks" has:
//   - id: INTEGER PRIMARY KEY AUTOINCREMENT
//   - title: TEXT NOT NULL
//   - is_done: INTEGER NOT NULL DEFAULT 0
//
// Example pattern (DO NOT paste this for them in the starter):
//   CREATE TABLE IF NOT EXISTS tasks ( ... )
//
// Put your SQL inside the template string below.

db.prepare(`
  -- TODO: WRITE YOUR CREATE TABLE STATEMENT HERE
`).run();

// EXAMPLE: Add a new task with status TODO (is_done = 0)
export function addTask(title) {
  db.prepare("INSERT INTO tasks (title, is_done) VALUES (?, 0)").run(title);
}

// EXAMPLE: Get all tasks
export function getAllTasks() {
  return db.prepare("SELECT * FROM tasks ORDER BY id DESC").all();
}

// TODO A: Mark a task as done (is_done = 1)
// ----------------------------------------
// 1. Write an UPDATE query that sets is_done = 1 for the given id
//    Hint: UPDATE tasks SET is_done = 1 WHERE id = ?
// 2. Run the query with the id
// 3. Return info.changes (0 or 1)

export function markTaskDone(id) {
  const info = db
    .prepare(
      "" // TODO: write your UPDATE SQL here
    )
    .run(id);

  // info.changes tells us how many rows were changed (0 or 1)
  return info.changes;
}

// TODO B: Delete a task
// ---------------------
// 1. Write a DELETE query that removes the row with the given id
//    Hint: DELETE FROM tasks WHERE id = ?
// 2. Run the query with the id
// 3. Return info.changes (0 or 1)

export function deleteTask(id) {
  const info = db
    .prepare(
      "" // TODO: write your DELETE SQL here
    )
    .run(id);

  return info.changes;
}
