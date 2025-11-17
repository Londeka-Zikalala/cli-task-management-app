#!/usr/bin/env node
// index.js - Starter Task Manager CLI
// ===================================
// This file is already started for you.
// Your job is to read the comments and see how the app works.
//
// Follow the patterns that are already here.

import { program } from "commander";
import chalk from "chalk";
import {
  addTask,
  getAllTasks,
  markTaskDone,
  deleteTask,
} from "./db.js";

// Basic CLI info
program
  .name("tasks-cli")
  .description("A simple Task Manager CLI using SQLite")
  .version("1.0.0");

// EXAMPLE COMMAND (already finished for you)
// -----------------------------------------
// Command: add <title>
// Example:
//   node index.js add "Study Git"
// This will insert a new task into the database.
program
  .command("add <title>")
  .description("Add a new task with a title")
  .action((title) => {
    addTask(title);
    console.log(chalk.green(`Added task: "${title}"`));
  });

// TODO 1: Command: list
// ----------------------
// You must complete this command.
// Example (once finished):
//   node index.js list
// It should show all tasks with their id, title and status.
// Use getAllTasks() from db.js and follow the style below.

program
  .command("list")
  .description("List all tasks")
  .action(() => {
    // 1. Get all tasks from the database
    const tasks = getAllTasks();

    // 2. If there are no tasks, show a yellow message and return
    if (tasks.length === 0) {
      console.log(chalk.yellow("No tasks yet. Use 'add' to create one."));
      return;
    }

    // 3. Otherwise, print a heading and then each task on its own line
    console.log(chalk.cyan("Your tasks:"));
    tasks.forEach((task) => {
      const statusLabel = task.is_done ? chalk.green("[DONE]") : chalk.yellow("[TODO]");
      console.log(`${task.id}: ${statusLabel} ${task.title}`);
    });
  });

// TODO 2: Command: done <id>
// --------------------------
// You must complete this command.
// Example (once finished):
//   node index.js done 1
// It should mark task with id 1 as done.
// Use markTaskDone(id) from db.js.
// If markTaskDone returns 0, show a yellow warning.
// If it returns 1, show a green success message.

program
  .command("done <id>")
  .description("Mark a task as done")
  .action((id) => {
    const changed = markTaskDone(Number(id));

    if (changed === 0) {
      console.log(chalk.yellow(`No task found with id ${id}.`));
    } else {
      console.log(chalk.green(`Marked task ${id} as done.`));
    }
  });

// TODO 3: Command: delete <id>
// ----------------------------
// You must complete this command.
// Example (once finished):
//   node index.js delete 1
// It should delete task with id 1.
// Use deleteTask(id) from db.js.
// If deleteTask returns 0, show a yellow warning.
// If it returns 1, show a green success message.

program
  .command("delete <id>")
  .description("Delete a task")
  .action((id) => {
    const deleted = deleteTask(Number(id));

    if (deleted === 0) {
      console.log(chalk.yellow(`No task found with id ${id}.`));
    } else {
      console.log(chalk.green(`Deleted task ${id}.`));
    }
  });

// This line activates commander and reads the arguments from the terminal.
program.parse(process.argv);
