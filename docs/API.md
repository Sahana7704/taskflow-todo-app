# API Reference

Base URL: `http://localhost:5000/api`

All responses follow the format:
```json
{ "success": true, "data": <payload> }
// or on error:
{ "success": false, "error": "Error message" }
```

---

## Todo Object Schema

| Field         | Type            | Description                              |
|---------------|-----------------|------------------------------------------|
| `id`          | string (UUID)   | Unique identifier                        |
| `title`       | string          | Task title (required)                    |
| `description` | string          | Optional longer description              |
| `completed`   | boolean         | Whether the task is done                 |
| `priority`    | `low` \| `medium` \| `high` | Task priority         |
| `dueDate`     | string (ISO date) \| null | Optional due date               |
| `tags`        | string[]        | Array of tag strings                     |
| `createdAt`   | string (ISO 8601) | Creation timestamp                     |
| `updatedAt`   | string (ISO 8601) | Last update timestamp                  |
| `completedAt` | string (ISO 8601) \| null | When task was completed        |

---

## Endpoints

### GET `/api/todos`
List all todos. Supports optional query filters.

**Query Parameters:**

| Param      | Values                        | Description              |
|------------|-------------------------------|--------------------------|
| `status`   | `all` \| `active` \| `completed` | Filter by completion  |
| `priority` | `low` \| `medium` \| `high`   | Filter by priority       |
| `search`   | string                        | Search title + description |
| `tag`      | string                        | Filter by a specific tag |

**Example:**
```
GET /api/todos?status=active&priority=high
GET /api/todos?search=meeting
```

**Response:**
```json
{
  "success": true,
  "data": [ ...todos ],
  "total": 3
}
```

---

### GET `/api/todos/:id`
Get a single todo by UUID.

**Response:**
```json
{
  "success": true,
  "data": { ...todo }
}
```

**Errors:**
- `404` — Todo not found

---

### POST `/api/todos`
Create a new todo.

**Request Body:**
```json
{
  "title": "Buy groceries",       // required
  "description": "Milk, eggs",    // optional
  "priority": "medium",           // optional, default: "medium"
  "dueDate": "2025-07-01",        // optional, ISO date string
  "tags": ["personal", "errands"] // optional
}
```

**Response:** `201 Created`
```json
{ "success": true, "data": { ...newTodo } }
```

**Errors:**
- `400` — Title is required

---

### PUT `/api/todos/:id`
Full update of a todo. All fields are optional (only provided fields are updated).

**Request Body:** Same shape as POST, all fields optional.

**Response:**
```json
{ "success": true, "data": { ...updatedTodo } }
```

**Notes:**
- Setting `completed: true` auto-sets `completedAt` to current timestamp.
- Setting `completed: false` clears `completedAt`.

**Errors:**
- `404` — Todo not found
- `400` — Title cannot be empty (if title is provided but blank)

---

### PATCH `/api/todos/:id/toggle`
Toggle the `completed` status of a todo (no body required).

**Response:**
```json
{ "success": true, "data": { ...updatedTodo } }
```

**Errors:**
- `404` — Todo not found

---

### DELETE `/api/todos/:id`
Delete a specific todo by UUID.

**Response:**
```json
{ "success": true, "data": { ...deletedTodo } }
```

**Errors:**
- `404` — Todo not found

---

### DELETE `/api/todos?completed=true`
Bulk-delete all completed todos.

**Query Param:** Must pass `?completed=true` to confirm intent.

**Response:**
```json
{ "success": true, "message": "Deleted 3 completed todos" }
```

---

### GET `/api/health`
Health check endpoint.

**Response:**
```json
{ "status": "ok", "timestamp": "2025-06-29T10:00:00.000Z" }
```
