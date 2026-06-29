# Taskflow — Todo Application

A full-stack todo application built with **React** (frontend) and **Node.js + Express** (backend), with persistent JSON file storage.

## Tech Stack

| Layer    | Technology                  |
|----------|-----------------------------|
| Frontend | React 18, custom CSS        |
| Backend  | Node.js, Express.js         |
| Storage  | JSON file (`todos.json`)    |
| IDs      | UUID v4                     |

---

## Project Structure

```
todo-app/
├── backend/
│   ├── src/
│   │   ├── index.js          # Express server entry point
│   │   ├── store.js          # File-based data persistence layer
│   │   └── routes/
│   │       └── todos.js      # CRUD route handlers
│   ├── data/
│   │   └── todos.json        # Auto-created data file
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js            # Client-side router
│   │   ├── index.js          # React entry point
│   │   ├── api.js            # API helper functions
│   │   ├── styles/
│   │   │   └── global.css    # Design system & global styles
│   │   ├── pages/
│   │   │   ├── TodoListPage.js    # Page 1: All todos
│   │   │   └── TodoDetailPage.js  # Page 2: Single todo (receives ?id=)
│   │   └── components/
│   │       └── Toast.js      # Toast notification component
│   └── package.json
├── docs/
│   ├── API.md                # Full REST API documentation
│   └── FEATURES.md           # Feature list and UI guide
└── README.md                 # ← You are here
```

---

## Getting Started

### Prerequisites
- Node.js v16+
- npm

### 1. Start the Backend

```bash
cd backend
npm install
npm start
# Server runs on http://localhost:5000
```

### 2. Start the Frontend

```bash
cd frontend
npm install
npm start
# App opens at http://localhost:3000
```

The frontend proxies API calls to `localhost:5000` via CRA's proxy setting.

---

## Pages

### Page 1 — Todo List (`/`)
The main page. Displays all tasks with filters, search, and a form to add new ones.

### Page 2 — Todo Detail (`/todo?id=<uuid>`)
Single-task view. Receives the todo's UUID as a query parameter and displays full details, edit form, and toggle/delete controls.

---

## Documentation

- [API Reference →](./docs/API.md)
- [Features & UI Guide →](./docs/FEATURES.md)
