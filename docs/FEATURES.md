# Features & UI Guide

## Overview

Taskflow is a two-page todo application. All features are documented below. Undocumented features are not claimed.

---

## Page 1: Todo List (`/`)

### Core Features

#### ✅ Create a Task
Click **"+ New Task"** to expand an inline creation form. Fields:
- **Title** *(required)* — The task name. Press Enter to submit.
- **Description** *(optional)* — Longer context for the task.
- **Priority** — `Low`, `Medium` (default), or `High`. Displayed as a color-coded badge.
- **Due Date** *(optional)* — A date picker. Overdue and due-soon tasks are highlighted.
- **Tags** *(optional)* — Comma-separated list (e.g. `work, urgent`). Displayed as pills.

#### ✅ View All Tasks
Tasks are listed in reverse-chronological order (newest first). Each item shows:
- Checkbox, title, priority badge
- Description preview (truncated at 120 chars)
- Tags
- Due date status (overdue / due soon / date)
- Creation date

#### ✅ Toggle Completion
Click the **checkbox** on any task to toggle it between active and completed. Completed tasks are visually dimmed and struck through.

#### ✅ Delete a Task
Click the **trash icon** on any task row to delete it immediately.

#### ✅ Navigate to Detail
Click the **eye icon** or the **task title** to navigate to the task's detail page.

---

### Filter & Search

#### ✅ Status Filter
Three pills: **All**, **Active**, **Completed**. Filters are applied server-side.

#### ✅ Priority Filter
Pills: **All Priority**, **High**, **Medium**, **Low**. Combined with status filter.

#### ✅ Search
Type in the search bar to filter tasks by title or description. Search is performed server-side and is case-insensitive.

---

### Bulk Actions

#### ✅ Clear Completed
A **"Clear completed"** button appears when at least one task is done. Clicking it bulk-deletes all completed tasks via `DELETE /api/todos?completed=true`.

---

### Progress Tracking

#### ✅ Progress Bar
A thin progress bar at the top fills proportionally to the ratio of completed tasks to total tasks.

#### ✅ Stats Row
Below the filter bar: shows **X remaining**, **Y completed**, and **Z% progress**.

---

## Page 2: Todo Detail (`/todo?id=<uuid>`)

Accessed via the list page. The page reads the `id` query parameter from the URL and fetches that specific todo.

### Features

#### ✅ View Full Details
Displays:
- Full title
- Priority badge, status badge (Active / Completed), due date status badge
- Tags
- Full description
- Created timestamp
- Last updated timestamp
- Due date (long format)
- Completed at timestamp (if completed)
- Task UUID (for reference)

#### ✅ Edit Task (Inline Edit Form)
Click **"Edit"** to switch to an edit form. Fields mirror the create form. Click **"Save Changes"** to persist, or **"Cancel"** to discard.

Saving triggers a `PUT /api/todos/:id` call and re-renders the view with updated data.

#### ✅ Toggle Completion from Detail Page
The **"Mark as Complete"** / **"Mark as Active"** button toggles status and updates timestamps live.

#### ✅ Delete from Detail Page
**"Delete"** button triggers a confirmation dialog and then navigates back to the list.

#### ✅ Back Navigation
**"← All Tasks"** button uses `window.history.pushState` to navigate back to `/` without a full page reload.

---

## Data Persistence

Todos are stored in `backend/data/todos.json`. The file is auto-created on first run. Data survives server restarts.

Each todo is stored with full metadata: `id`, `title`, `description`, `completed`, `priority`, `dueDate`, `tags`, `createdAt`, `updatedAt`, `completedAt`.

---

## Multi-Page Architecture

The app uses **client-side URL routing** via `window.history.pushState` — no React Router library is required. This satisfies the "multiple page" requirement:

- `/` → `TodoListPage` component
- `/todo?id=<uuid>` → `TodoDetailPage` component (receives `id` as query param)

Browser back/forward buttons work correctly via the `popstate` event listener.

---

## UI / UX Details

| Feature | Detail |
|---------|--------|
| Toast notifications | Success/error toasts auto-dismiss after 3 seconds |
| Due date warnings | Overdue tasks show red "Overdue", near-due tasks show yellow "Due soon" |
| Empty state | Friendly empty state with contextual message |
| Responsive | Works on mobile viewports (form collapses to single column) |
| Keyboard | Press Enter in the title field to submit the add-task form |
| Design | Dark theme, Space Grotesk + DM Mono typefaces, purple accent |
