import React, { useState, useEffect, useCallback } from "react";
import { fetchTodos, createTodo, toggleTodo, deleteTodo, clearCompleted } from "../api";
import Toast from "../components/Toast";

const PRIORITIES = ["low", "medium", "high"];

function formatDue(dueDate) {
  if (!dueDate) return null;
  const due = new Date(dueDate);
  const now = new Date();
  const diff = (due - now) / (1000 * 60 * 60 * 24);
  if (diff < 0) return { label: "Overdue", cls: "overdue" };
  if (diff < 2) return { label: "Due soon", cls: "due-soon" };
  return { label: due.toLocaleDateString(), cls: "" };
}

function AddTodoForm({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!title.trim()) return;
    setLoading(true);
    try {
      const tagArr = tags.split(",").map(t => t.trim()).filter(Boolean);
      await onAdd({ title, description, priority, dueDate: dueDate || null, tags: tagArr });
      setTitle(""); setDescription(""); setPriority("medium"); setDueDate(""); setTags("");
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } };

  if (!open) {
    return (
      <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center", marginBottom: 20 }} onClick={() => setOpen(true)}>
        + New Task
      </button>
    );
  }

  return (
    <div className="card" style={{ marginBottom: 20 }}>
      <div className="edit-form">
        <div className="field">
          <label>Title *</label>
          <input autoFocus value={title} onChange={e => setTitle(e.target.value)} onKeyDown={handleKey} placeholder="What needs to be done?" />
        </div>
        <div className="field">
          <label>Description</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Add more context..." />
        </div>
        <div className="form-row">
          <div className="field">
            <label>Priority</label>
            <select value={priority} onChange={e => setPriority(e.target.value)}>
              {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Due Date</label>
            <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label>Tags (comma-separated)</label>
          <input value={tags} onChange={e => setTags(e.target.value)} placeholder="work, personal, urgent" />
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-primary" onClick={submit} disabled={!title.trim() || loading}>
            {loading ? "Adding..." : "Add Task"}
          </button>
          <button className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

function TodoItem({ todo, onToggle, onDelete, onNavigate }) {
  const due = formatDue(todo.dueDate);
  return (
    <div className={`todo-item ${todo.completed ? "completed" : ""}`}>
      <div className={`checkbox ${todo.completed ? "checked" : ""}`} onClick={() => onToggle(todo.id)} title="Toggle complete">
        {todo.completed && <svg width="11" height="9" viewBox="0 0 11 9" fill="none"><path d="M1 4L4 7.5L10 1" stroke="#fff" strokeWidth="2" strokeLinecap="round"/></svg>}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4, cursor: "pointer" }}
          onClick={() => onNavigate("detail", todo.id)}
        >
          <span style={{ fontWeight: 600, fontSize: 15, textDecoration: todo.completed ? "line-through" : "none", wordBreak: "break-word" }}>
            {todo.title}
          </span>
          <span className={`badge badge-${todo.priority}`}>{todo.priority}</span>
        </div>
        {todo.description && (
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 6, wordBreak: "break-word" }}>{todo.description.slice(0, 120)}{todo.description.length > 120 ? "…" : ""}</p>
        )}
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          {todo.tags?.map(t => <span key={t} className="tag">{t}</span>)}
          {due && <span style={{ fontSize: 12, fontFamily: "var(--mono)" }} className={due.cls}>{due.label}</span>}
          <span style={{ fontSize: 12, color: "var(--text-dim)", fontFamily: "var(--mono)", marginLeft: "auto" }}>
            {new Date(todo.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>
      <div style={{ display: "flex", gap: 4 }}>
        <button className="btn-icon" title="View details" onClick={() => onNavigate("detail", todo.id)}>
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 7.5C1 7.5 3.5 3 7.5 3s6.5 4.5 6.5 4.5S11.5 12 7.5 12 1 7.5 1 7.5Z"/><circle cx="7.5" cy="7.5" r="2"/></svg>
        </button>
        <button className="btn-icon" title="Delete" style={{ color: "var(--red)" }} onClick={() => onDelete(todo.id)}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 3.5h10M5.5 3.5V2.5a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5v1M3.5 3.5l.5 8h6l.5-8"/></svg>
        </button>
      </div>
    </div>
  );
}

export default function TodoListPage({ navigate }) {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => setToast({ message, type });

  const load = useCallback(async () => {
    try {
      const data = await fetchTodos({ status, priority, search });
      setTodos(data);
    } catch (e) {
      showToast("Failed to load todos", "error");
    } finally {
      setLoading(false);
    }
  }, [status, priority, search]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async (data) => {
    await createTodo(data);
    showToast("Task added!");
    load();
  };

  const handleToggle = async (id) => {
    await toggleTodo(id);
    load();
  };

  const handleDelete = async (id) => {
    await deleteTodo(id);
    showToast("Task deleted");
    load();
  };

  const handleClearCompleted = async () => {
    await clearCompleted();
    showToast("Cleared completed tasks");
    load();
  };

  const allTodos = todos;
  const completedCount = allTodos.filter(t => t.completed).length;
  const total = allTodos.length;
  const progress = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  return (
    <div className="page">
      <div className="header">
        <div className="logo">Task<span>flow</span></div>
        <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
          {completedCount}/{total} done
        </div>
      </div>

      {total > 0 && (
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      )}

      <AddTodoForm onAdd={handleAdd} />

      {/* Search */}
      <div className="search-wrap">
        <span className="search-icon">🔍</span>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search tasks..."
        />
      </div>

      {/* Filters */}
      <div className="filter-bar">
        {["all", "active", "completed"].map(s => (
          <button key={s} className={`filter-btn ${status === s ? "active" : ""}`} onClick={() => setStatus(s)}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
        <div style={{ width: 1, background: "var(--border)", margin: "0 4px" }} />
        {["", "high", "medium", "low"].map(p => (
          <button key={p} className={`filter-btn ${priority === p ? "active" : ""}`} onClick={() => setPriority(p)}>
            {p === "" ? "All Priority" : p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>

      {/* Stats */}
      {total > 0 && (
        <div className="stats">
          <span><strong>{total - completedCount}</strong> remaining</span>
          <span><strong>{completedCount}</strong> completed</span>
          <span><strong>{progress}%</strong> progress</span>
          {completedCount > 0 && (
            <button className="btn btn-ghost btn-sm" style={{ marginLeft: "auto" }} onClick={handleClearCompleted}>
              Clear completed
            </button>
          )}
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="empty"><p style={{ color: "var(--text-muted)" }}>Loading…</p></div>
      ) : todos.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">📋</div>
          <h3>{search ? "No tasks match your search" : "No tasks yet"}</h3>
          <p>{search ? "Try different keywords." : "Add your first task above to get started."}</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {todos.map(todo => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onNavigate={navigate}
            />
          ))}
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
