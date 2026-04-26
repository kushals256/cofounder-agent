import { useEffect, useState } from "react";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: string | null;
  createdAt: string;
}

const COLUMNS = [
  { id: "todo", label: "To Do", color: "#52525b" },
  { id: "in_progress", label: "In Progress", color: "#f59e0b" },
  { id: "blocked", label: "Blocked", color: "#ef4444" },
  { id: "done", label: "Done", color: "#22c55e" },
];

const PRIORITY_COLORS: Record<string, string> = {
  low: "#52525b",
  medium: "#a1a1aa",
  high: "#f59e0b",
  critical: "#ef4444",
};

export default function Roadmap() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [newTask, setNewTask] = useState({ title: "", priority: "medium", status: "todo" });

  const load = async () => {
    const rows = await fetch("/api/tasks").then((r) => r.json());
    setTasks(rows);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const addTask = async () => {
    if (!newTask.title.trim()) return;
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newTask),
    });
    setNewTask({ title: "", priority: "medium", status: "todo" });
    setAdding(false);
    load();
  };

  const updateStatus = async (id: number, status: string) => {
    await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const deleteTask = async (id: number) => {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  if (loading) {
    return <div style={{ padding: 40, color: "#52525b", fontSize: 13 }}>Loading...</div>;
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        style={{
          padding: "18px 28px",
          borderBottom: "1px solid #1c1c1f",
          background: "#0d0d0f",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 18, fontWeight: 700, margin: 0, color: "#fafafa" }}>
            Roadmap
          </h1>
          <div style={{ fontSize: 12, color: "#52525b", marginTop: 2 }}>
            {tasks.filter((t) => t.status !== "done").length} open · {tasks.filter((t) => t.status === "done").length} done
          </div>
        </div>
        <button
          onClick={() => setAdding(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "#e4ff4b",
            border: "none",
            borderRadius: 6,
            padding: "8px 14px",
            fontSize: 13,
            fontWeight: 600,
            color: "#0a0a0b",
            cursor: "pointer",
            fontFamily: "DM Sans, sans-serif",
          }}
        >
          <Plus size={14} /> Add Task
        </button>
      </div>

      {/* Add Task Form */}
      {adding && (
        <div
          style={{
            padding: "16px 28px",
            borderBottom: "1px solid #1c1c1f",
            background: "#111113",
            display: "flex",
            gap: 10,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <input
            autoFocus
            value={newTask.title}
            onChange={(e) => setNewTask((p) => ({ ...p, title: e.target.value }))}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
            placeholder="Task title..."
            style={{
              flex: 1,
              minWidth: 200,
              background: "#18181b",
              border: "1px solid #27272a",
              borderRadius: 6,
              padding: "8px 12px",
              fontSize: 13,
              color: "#fafafa",
              fontFamily: "DM Sans, sans-serif",
              outline: "none",
            }}
          />
          <select
            value={newTask.priority}
            onChange={(e) => setNewTask((p) => ({ ...p, priority: e.target.value }))}
            style={{
              background: "#18181b",
              border: "1px solid #27272a",
              borderRadius: 6,
              padding: "8px 10px",
              fontSize: 12,
              color: "#a1a1aa",
              fontFamily: "DM Sans, sans-serif",
              outline: "none",
            }}
          >
            {["low", "medium", "high", "critical"].map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <select
            value={newTask.status}
            onChange={(e) => setNewTask((p) => ({ ...p, status: e.target.value }))}
            style={{
              background: "#18181b",
              border: "1px solid #27272a",
              borderRadius: 6,
              padding: "8px 10px",
              fontSize: 12,
              color: "#a1a1aa",
              fontFamily: "DM Sans, sans-serif",
              outline: "none",
            }}
          >
            {COLUMNS.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
          <button
            onClick={addTask}
            style={{
              background: "#e4ff4b",
              border: "none",
              borderRadius: 6,
              padding: "8px 14px",
              fontSize: 13,
              fontWeight: 600,
              color: "#0a0a0b",
              cursor: "pointer",
              fontFamily: "DM Sans, sans-serif",
            }}
          >
            Add
          </button>
          <button
            onClick={() => setAdding(false)}
            style={{
              background: "transparent",
              border: "1px solid #27272a",
              borderRadius: 6,
              padding: "8px 12px",
              fontSize: 13,
              color: "#a1a1aa",
              cursor: "pointer",
              fontFamily: "DM Sans, sans-serif",
            }}
          >
            Cancel
          </button>
        </div>
      )}

      {/* Kanban Board */}
      <div
        className="flex-1 overflow-x-auto overflow-y-hidden"
        style={{ padding: 24 }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(240px, 1fr))",
            gap: 16,
            height: "100%",
            minWidth: 900,
          }}
        >
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.id);
            return (
              <div key={col.id} style={{ display: "flex", flexDirection: "column" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 12,
                    padding: "0 4px",
                  }}
                >
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: col.color }} />
                  <span style={{ fontSize: 11, fontWeight: 600, color: "#a1a1aa", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    {col.label}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      color: "#52525b",
                      background: "#18181b",
                      borderRadius: 4,
                      padding: "1px 6px",
                      fontFamily: "JetBrains Mono, monospace",
                    }}
                  >
                    {colTasks.length}
                  </span>
                </div>

                <div
                  style={{
                    flex: 1,
                    background: "#0d0d0f",
                    border: "1px solid #1c1c1f",
                    borderRadius: 8,
                    padding: 10,
                    overflowY: "auto",
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                  }}
                >
                  {colTasks.map((task) => (
                    <div
                      key={task.id}
                      style={{
                        background: "#111113",
                        border: "1px solid #1c1c1f",
                        borderRadius: 6,
                        padding: "12px 12px 10px",
                        position: "relative",
                      }}
                    >
                      <div className="flex items-start justify-between gap-2" style={{ marginBottom: 8 }}>
                        <span style={{ fontSize: 13, color: "#fafafa", lineHeight: 1.4, flex: 1 }}>
                          {task.title}
                        </span>
                        <button
                          onClick={() => deleteTask(task.id)}
                          style={{
                            background: "transparent",
                            border: "none",
                            color: "#3f3f46",
                            cursor: "pointer",
                            padding: 2,
                            flexShrink: 0,
                          }}
                          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "#ef4444")}
                          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "#3f3f46")}
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <span
                          style={{
                            fontSize: 10,
                            color: PRIORITY_COLORS[task.priority],
                            textTransform: "uppercase",
                            letterSpacing: "0.06em",
                            fontFamily: "JetBrains Mono, monospace",
                          }}
                        >
                          {task.priority}
                        </span>
                        <select
                          value={task.status}
                          onChange={(e) => updateStatus(task.id, e.target.value)}
                          style={{
                            background: "#18181b",
                            border: "1px solid #27272a",
                            borderRadius: 4,
                            padding: "2px 6px",
                            fontSize: 10,
                            color: "#a1a1aa",
                            fontFamily: "DM Sans, sans-serif",
                            cursor: "pointer",
                            outline: "none",
                          }}
                        >
                          {COLUMNS.map((c) => (
                            <option key={c.id} value={c.id}>{c.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}

                  {colTasks.length === 0 && (
                    <div
                      style={{
                        textAlign: "center",
                        color: "#3f3f46",
                        fontSize: 12,
                        padding: "24px 0",
                      }}
                    >
                      Empty
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
