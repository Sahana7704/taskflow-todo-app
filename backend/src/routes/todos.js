const express = require("express");
const { v4: uuidv4 } = require("uuid");
const { readTodos, writeTodos } = require("../store");

const router = express.Router();

// GET /api/todos - List all todos (with optional filter/search)
router.get("/", (req, res) => {
  try {
    let todos = readTodos();
    const { status, priority, search, tag } = req.query;

    if (status && status !== "all") {
      if (status === "completed") todos = todos.filter((t) => t.completed);
      else if (status === "active") todos = todos.filter((t) => !t.completed);
    }

    if (priority) {
      todos = todos.filter((t) => t.priority === priority);
    }

    if (tag) {
      todos = todos.filter((t) => t.tags && t.tags.includes(tag));
    }

    if (search) {
      const q = search.toLowerCase();
      todos = todos.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q))
      );
    }

    res.json({ success: true, data: todos, total: todos.length });
  } catch (err) {
    res.status(500).json({ success: false, error: "Failed to fetch todos" });
  }
});

// GET /api/todos/:id - Get single todo
router.get("/:id", (req, res) => {
  try {
    const todos = readTodos();
    const todo = todos.find((t) => t.id === req.params.id);
    if (!todo) {
      return res.status(404).json({ success: false, error: "Todo not found" });
    }
    res.json({ success: true, data: todo });
  } catch (err) {
    res.status(500).json({ success: false, error: "Failed to fetch todo" });
  }
});

// POST /api/todos - Create todo
router.post("/", (req, res) => {
  try {
    const { title, description, priority, dueDate, tags } = req.body;

    if (!title || title.trim() === "") {
      return res
        .status(400)
        .json({ success: false, error: "Title is required" });
    }

    const todos = readTodos();
    const newTodo = {
      id: uuidv4(),
      title: title.trim(),
      description: description ? description.trim() : "",
      completed: false,
      priority: priority || "medium", // low | medium | high
      dueDate: dueDate || null,
      tags: tags || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: null,
    };

    todos.unshift(newTodo);
    writeTodos(todos);

    res.status(201).json({ success: true, data: newTodo });
  } catch (err) {
    res.status(500).json({ success: false, error: "Failed to create todo" });
  }
});

// PUT /api/todos/:id - Full update
router.put("/:id", (req, res) => {
  try {
    const todos = readTodos();
    const idx = todos.findIndex((t) => t.id === req.params.id);

    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Todo not found" });
    }

    const { title, description, completed, priority, dueDate, tags } = req.body;

    if (title !== undefined && title.trim() === "") {
      return res
        .status(400)
        .json({ success: false, error: "Title cannot be empty" });
    }

    const updated = {
      ...todos[idx],
      ...(title !== undefined && { title: title.trim() }),
      ...(description !== undefined && { description: description.trim() }),
      ...(completed !== undefined && { completed }),
      ...(priority !== undefined && { priority }),
      ...(dueDate !== undefined && { dueDate }),
      ...(tags !== undefined && { tags }),
      updatedAt: new Date().toISOString(),
      completedAt:
        completed === true && !todos[idx].completed
          ? new Date().toISOString()
          : completed === false
          ? null
          : todos[idx].completedAt,
    };

    todos[idx] = updated;
    writeTodos(todos);

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: "Failed to update todo" });
  }
});

// PATCH /api/todos/:id/toggle - Toggle completion
router.patch("/:id/toggle", (req, res) => {
  try {
    const todos = readTodos();
    const idx = todos.findIndex((t) => t.id === req.params.id);

    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Todo not found" });
    }

    todos[idx].completed = !todos[idx].completed;
    todos[idx].completedAt = todos[idx].completed
      ? new Date().toISOString()
      : null;
    todos[idx].updatedAt = new Date().toISOString();

    writeTodos(todos);
    res.json({ success: true, data: todos[idx] });
  } catch (err) {
    res.status(500).json({ success: false, error: "Failed to toggle todo" });
  }
});

// DELETE /api/todos/:id - Delete todo
router.delete("/:id", (req, res) => {
  try {
    const todos = readTodos();
    const idx = todos.findIndex((t) => t.id === req.params.id);

    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Todo not found" });
    }

    const deleted = todos.splice(idx, 1)[0];
    writeTodos(todos);

    res.json({ success: true, data: deleted });
  } catch (err) {
    res.status(500).json({ success: false, error: "Failed to delete todo" });
  }
});

// DELETE /api/todos - Delete all completed todos
router.delete("/", (req, res) => {
  try {
    if (req.query.completed !== "true") {
      return res
        .status(400)
        .json({
          success: false,
          error: "Pass ?completed=true to clear completed todos",
        });
    }
    let todos = readTodos();
    const before = todos.length;
    todos = todos.filter((t) => !t.completed);
    writeTodos(todos);
    res.json({
      success: true,
      message: `Deleted ${before - todos.length} completed todos`,
    });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, error: "Failed to delete completed todos" });
  }
});

module.exports = router;
