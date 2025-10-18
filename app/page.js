"use client";

import { useEffect, useMemo, useState } from "react";

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

const STORAGE_KEY = "agentic_todos_v1";

export default function Page() {
  const [todos, setTodos] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [filter, setFilter] = useState("all"); // all | active | completed

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setTodos(parsed);
      }
    } catch {}
  }, []);

  // Persist on change (debounced via microtask)
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {}
  }, [todos]);

  const remainingCount = useMemo(
    () => todos.filter((t) => !t.completed).length,
    [todos]
  );

  const visibleTodos = useMemo(() => {
    if (filter === "active") return todos.filter((t) => !t.completed);
    if (filter === "completed") return todos.filter((t) => t.completed);
    return todos;
  }, [todos, filter]);

  function addTodo() {
    const title = newTitle.trim();
    if (!title) return;
    setTodos((prev) => [
      { id: generateId(), title, completed: false },
      ...prev,
    ]);
    setNewTitle("");
  }

  function toggleTodo(id) {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }

  function removeTodo(id) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  function clearCompleted() {
    setTodos((prev) => prev.filter((t) => !t.completed));
  }

  function editTitle(id, title) {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, title } : t)));
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") addTodo();
  }

  return (
    <main className="container">
      <section className="card">
        <h1>Agentic Todos</h1>

        <div className="addRow">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="What needs doing?"
            aria-label="New todo"
          />
          <button className="primary" onClick={addTodo} aria-label="Add todo">
            Add
          </button>
        </div>

        <div className="filters">
          <span>{remainingCount} left</span>
          <div className="segmented">
            <button
              className={filter === "all" ? "active" : ""}
              onClick={() => setFilter("all")}
            >
              All
            </button>
            <button
              className={filter === "active" ? "active" : ""}
              onClick={() => setFilter("active")}
            >
              Active
            </button>
            <button
              className={filter === "completed" ? "active" : ""}
              onClick={() => setFilter("completed")}
            >
              Completed
            </button>
          </div>
          <button className="link" onClick={clearCompleted}>
            Clear completed
          </button>
        </div>

        <ul className="list" aria-label="Todo list">
          {visibleTodos.map((t) => (
            <li key={t.id} className={t.completed ? "done" : ""}>
              <label className="todoRow">
                <input
                  type="checkbox"
                  checked={t.completed}
                  onChange={() => toggleTodo(t.id)}
                  aria-label={t.completed ? "Mark active" : "Mark completed"}
                />
                <input
                  className="title"
                  value={t.title}
                  onChange={(e) => editTitle(t.id, e.target.value)}
                  aria-label="Edit title"
                />
              </label>
              <button className="danger" onClick={() => removeTodo(t.id)} aria-label="Delete todo">
                Delete
              </button>
            </li>
          ))}
        </ul>

        {todos.length === 0 && (
          <p className="empty">No todos yet. Add one above.</p>
        )}
      </section>

      <footer className="footer">Built with Next.js</footer>
    </main>
  );
}
