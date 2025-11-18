# Module 1 Summative – Task Manager CLI

## 1. Goal

You will finish a **small Task Manager CLI app** that:

- Runs in the **terminal** with `node index.js ...`
- Uses **Commander** for commands
- Uses **SQLite** (via `better-sqlite3`) to save tasks
- Uses **colors** to make messages clear
- Has a simple **GitHub Actions** test workflow

---

## 2. How to run the starter

1. Clone to your local machine and complete setup.

---

## 3. What the app should do

Your Task Manager CLI will be able to:

- **Add** a task with a title
- **List** all tasks
- Mark a task as **done**
- **Delete** a task

All of this is saved in a small SQLite file, so tasks stay after you close the terminal.

---

## 4. What you must add

### 4.1 Database functions (db.js)

`db.js` Already:

- Has `addTask(title)`
- Has `getAllTasks()`

Using these as examples, you will:

- Creates a `tasks` table
- Create `markTaskDone(id)`
- Create `deleteTask(id)`

### 4.2 CLI commands (index.js)

`index.js` already has:

- `add <title>` – adds a new task
- `list` – shows all tasks
- `done <id>` – marks a task as done
- `delete <id>` – deletes a task

- You must complete the functionalities.

### 4.3 Colors for better UX

We use **chalk** to color messages, for example:

- Green for **success**
- Yellow for **warnings**
- Cyan for **headings**

Keep it simple and consistent. You can adjust colors if you like, but do not remove them.

### 4.4 GitHub Actions (cli-tests.yml)

Open `.github/workflows/cli-tests.yml` and:

- Make sure `npm test` does **not fail**
- Check the **CLI smoke tests** section and see how it runs your CLI

Push to GitHub and check that the workflow passes.

---

## 5. Marking Rubric

Your work will be marked using the rubric below.

| Area                                | What we look for                                                                 | Marks |
|-------------------------------------|----------------------------------------------------------------------------------|-------|
| **CLI Commands (index.js)**         | `add`, `list`, `done`, `delete` all work without crashing.                       | 5     |
|                                     | Correct arguments and behaviour (right command calls the right function).        | 10    |
|                                     | Clear messages in the terminal (before/after actions).                           | 5     |
| **Database & Persistence (db.js)**  | Tasks are really saved in SQLite and loaded again (not just printed).           | 10    |
|                                     | `markTaskDone` correctly updates the task status.                                | 10    |
|                                     | `deleteTask` correctly removes the task.                                         | 10    |
| **UX & Colors**                     | Uses chalk for success / warning / heading messages.                             | 5     |
|                                     | Output is easy to read (statuses, IDs visible, no confusing text).              | 10    |
| **GitHub Actions & Project Setup**  | `npm test` runs without failing.                                                | 5     |
|                                     | Workflow file is correctly updated and CLI smoke tests run.                      | 10    |
|                                     | Project structure is clean (no random files, can be cloned and run easily).      | 10    |

**Total: 100 marks**

---

# 6. Competency 

Although your project is scored out of **100 marks**, the official QCTO outcome recorded in your PoE is:

-  **Competent (C)**
-  **Not Yet Competent (NYC)**

This decision is based on **60% per criterion** and **60% overall**.

---

## 6.1 Competency Per Criterion:

You are **Competent** for a rubric row if you score **60% or more** of its marks.

| Criterion                                           | Marks | Competent If You Score |
|-----------------------------------------------------|--------|--------------------------|
| CLI commands run without crashing                   | 5      | 3–5                      |
| Correct command behaviour                           | 10     | 6–10                     |
| Clear terminal messages                             | 5      | 3–5                      |
| SQLite saves and loads tasks                        | 10     | 6–10                     |
| `markTaskDone` works                                | 10     | 6–10                     |
| `deleteTask` works                                  | 10     | 6–10                     |
| Chalk is used correctly                             | 5      | 3–5                      |
| Output is readable                                  | 10     | 6–10                     |
| `npm test` passes                                   | 5      | 3–5                      |
| GitHub Actions workflow runs successfully           | 10     | 6–10                     |
| Clean project structure                             | 10     | 6–10                     |

---

## 6.2 Overall Competency Decision (C / NYC)

### Competent (C)
You will be declared **Competent** if:

- Your total score is **60% or higher**, **AND**
- Your CLI app works correctly and demonstrates workplace-ready skills, **AND**
- You are Competent in most of the key criteria (commands, database, workflow)

### Not Yet Competent (NYC)
You will be declared **Not Yet Competent** if:

- You score **below 60%**, **OR**
- Key features do not work (database, commands, workflow), **OR**
- You cannot demonstrate the required competence

You may be asked to improve and resubmit.

---

## 6.3 Why Marks and Competency Are Both Used

- The **percentage** gives detailed feedback and shows your progress  
- The **C/NYC** decision is required for the QCTO qualification  
- This helps you prepare for the **EISA (External Integrated Summative Assessment)**  
