import React, { useState, useEffect } from "react";
import TodoListPage from "./pages/TodoListPage";
import TodoDetailPage from "./pages/TodoDetailPage";

function App() {
  const [page, setPage] = useState("list");
  const [todoId, setTodoId] = useState(null);

  const navigate = (target, id = null) => {
    if (target === "detail" && id) {
      window.history.pushState({}, "", `/todo?id=${id}`);
      setTodoId(id);
      setPage("detail");
    } else {
      window.history.pushState({}, "", "/");
      setTodoId(null);
      setPage("list");
    }
  };

  useEffect(() => {
    const handlePop = () => {
      const params = new URLSearchParams(window.location.search);
      const id = params.get("id");
      if (id) {
        setTodoId(id);
        setPage("detail");
      } else {
        setTodoId(null);
        setPage("list");
      }
    };

    // Handle initial URL
    handlePop();
    window.addEventListener("popstate", handlePop);
    return () => window.removeEventListener("popstate", handlePop);
  }, []);

  if (page === "detail") {
    return <TodoDetailPage todoId={todoId} navigate={navigate} />;
  }
  return <TodoListPage navigate={navigate} />;
}

export default App;
