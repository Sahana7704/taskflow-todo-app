import React, { useState, useEffect } from "react";
import { fetchTodo, updateTodo, toggleTodo, deleteTodo } from "../api";
import Toast from "../components/Toast";

const PRIORITIES = ["low", "medium", "high"];

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}

function getDueStatus(dueDate, completed) {
  if (!dueDate) return null;
  const due = new Date(dueDate);
  const now = new Date();
  const diff = (due - now) / (1000 * 60 * 60 * 24);
  if (completed) return { label: "Completed on time", cls: "badge-completed" };
  if (diff < 0) return { label: `Overdue by ${Math.ceil(-diff)} day(s)`, cls: "badge-high" };
  if (diff < 2) return { label: `Due in ${Math.ceil(diff)} day(s)`, cls: "badge-medium" };
  return { label: `Due ${due.toLocaleDateString()}`, cls: "badge-active" };
}

export default function TodoDetailPage({ todoId, navigate }) {
  const [todo, setTodo] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);

  // Edit state
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editPriority, setEditPriority] = useState("medium");
  const [editDue, setEditDue] = useState("");
  const [editTags, setEditTags] = useState("");

  const showToast = (message, type = "success") => setToast({ message, type });

  useEffect(() => {
    if (!todoId) return;
    setLoading(true);
    fetchTodo(todoId)
      .then(data => {
        setTodo(data);
        setEditTitle(data.title);
        setEditDesc(data.description || "");
        setEditPriority(data.priority);
        setEditDue(data.dueDate ? data.dueDate.slice(0, 10) : "");
        setEditTags(data.tags?.join(", ") || "");
      })
      .catch(() => showToast("Todo not found", "error"))
      .finally(() => setLoading(false));
  }, [todoId]);

  const handleSave = async () => {
    if (!editTitle.trim()) return;
    setSaving(true);
    try {
      const tagArr = editTags.split(",").map(t => t.trim()).filter(Boolean);
      const updated = await updateTodo(todo.id, {
        title: editTitle,
        description: editDesc,
        priority: editPriority,
        dueDate: editDue || null,
        tags: tagArr,
      });
      setTodo(updated);
      setEditing(false);
      showToast("Task updated!");
    } catch (e) {
      showToast("Failed to save", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async () => {
    const updated = await toggleTodo(todo.id);
    setTodo(updated);
    showToast(updated.completed ? "Marked complete!" : "Marked active");
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this task?")) return;
    await deleteTodo(todo.id);
    navigate("list");
  };

  if (loading) {
    return (
      <div className="page">
        <button className="back-btn" onClick={() => navigate("list")}>← Back</button>
        <div className="empty"><p style={{ color: "var(--text-muted)" }}>Loading…</p></div>
      </div>
    );
  }

  if (!todo) {
    return (
      <div className="page">
        <button className="back-btn" onClick={() => navigate("list")}>← Back</button>
        <div className="empty">
          <div className="empty-icon">🔍</div>
          <h3>Task not found</h3>
          <p>This task may have been deleted.</p>
        </div>
      </div>
    );
  }

  const dueStatus = getDueStatus(todo.dueDate, todo.completed);

  return (
    <div className="page">
      <button className="back-btn" onClick={() => navigate("list")}>← All Tasks</button>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 8 }}>
        <h1 className="detail-title" style={{ textDecoration: todo.completed ? "line-through" : "none", opacity: todo.completed ? 0.7 : 1 }}>
          {todo.title}
        </h1>
        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
          {!editing && (
            <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>Edit</button>
          )}
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>
        </div>
      </div>

      {/* Meta row */}
      <div className="detail-meta">
        <span className={`badge badge-${todo.priority}`}>{todo.priority}</span>
        <span className={`badge ${todo.completed ? "badge-completed" : "badge-active"}`}>
          {todo.completed ? "Completed" : "Active"}
        </span>
        {dueStatus && <span className={`badge ${dueStatus.cls}`}>{dueStatus.label}</span>}
        {todo.tags?.map(t => <span key={t} className="tag">{t}</span>)}
      </div>

      <div className="divider" />

      {/* Edit mode */}
      {editing ? (
        <div className="edit-form">
          <div className="field">
            <label>Title *</label>
            <input autoFocus value={editTitle} onChange={e => setEditTitle(e.target.value)} />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} rows={4} />
          </div>
          <div className="form-row">
            <div className="field">
              <label>Priority</label>
              <select value={editPriority} onChange={e => setEditPriority(e.target.value)}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Due Date</label>
              <input type="date" value={editDue} onChange={e => setEditDue(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label>Tags (comma-separated)</label>
            <input value={editTags} onChange={e => setEditTags(e.target.value)} placeholder="work, personal" />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" onClick={handleSave} disabled={!editTitle.trim() || saving}>
              {saving ? "Saving…" : "Save Changes"}
            </button>
            <button className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <>
          {/* View mode */}
          <div className="detail-section">
            <label>Description</label>
            <p style={{ color: todo.description ? "var(--text)" : "var(--text-dim)" }}>
              {todo.description || "No description added."}
            </p>
          </div>

          <div className="form-row" style={{ marginTop: 20 }}>
            <div className="detail-section">
              <label>Created</label>
              <p style={{ fontSize: 14, fontFamily: "var(--mono)", color: "var(--text-muted)" }}>{formatDate(todo.createdAt)}</p>
            </div>
            <div className="detail-section">
              <label>Last Updated</label>
              <p style={{ fontSize: 14, fontFamily: "var(--mono)", color: "var(--text-muted)" }}>{formatDate(todo.updatedAt)}</p>
            </div>
          </div>

          {todo.dueDate && (
            <div className="detail-section">
              <label>Due Date</label>
              <p style={{ fontSize: 14, fontFamily: "var(--mono)", color: "var(--text-muted)" }}>
                {new Date(todo.dueDate).toLocaleDateString([], { dateStyle: "long" })}
              </p>
            </div>
          )}

          {todo.completedAt && (
            <div className="detail-section">
              <label>Completed At</label>
              <p style={{ fontSize: 14, fontFamily: "var(--mono)", color: "var(--green)" }}>{formatDate(todo.completedAt)}</p>
            </div>
          )}

          {/* ID (for debugging / query param display) */}
          <div className="detail-section">
            <label>Task ID</label>
            <p style={{ fontSize: 12, fontFamily: "var(--mono)", color: "var(--text-dim)", wordBreak: "break-all" }}>{todo.id}</p>
          </div>

          <div className="divider" />

          <button
            className={`btn ${todo.completed ? "btn-ghost" : "btn-primary"}`}
            onClick={handleToggle}
            style={{ marginTop: 4 }}
          >
            {todo.completed ? "↩ Mark as Active" : "✓ Mark as Complete"}
          </button>
        </>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
