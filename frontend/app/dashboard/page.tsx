"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";

type Task = {
  id: string | number;
  title: string;
  status?: "todo" | "in_progress" | "done";
  priority?: "low" | "medium" | "high";
  due_date?: string;
};

const STATUS_LABELS: Record<string, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
};

const PRIORITY_COLORS: Record<string, string> = {
  low: "#4ade80",
  medium: "#facc15",
  high: "#f87171",
};

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await api.get("/tasks", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        setTasks(res.data);
      } catch {
        setError("Failed to load tasks. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const filtered =
    filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  const counts = {
    all: tasks.length,
    todo: tasks.filter((t) => t.status === "todo").length,
    in_progress: tasks.filter((t) => t.status === "in_progress").length,
    done: tasks.filter((t) => t.status === "done").length,
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@600;700;800&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .dash {
          min-height: 100vh;
          background: #0d0d0f;
          color: #e8e4dc;
          font-family: 'DM Mono', monospace;
          padding: 48px 32px;
        }

        .dash-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-bottom: 40px;
          border-bottom: 1px solid #222228;
          padding-bottom: 24px;
        }

        .dash-title {
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 2.25rem;
          letter-spacing: -0.04em;
          color: #f0ece3;
          line-height: 1;
        }

        .dash-title span {
          color: #c9f763;
        }

        .dash-meta {
          font-size: 0.7rem;
          color: #555560;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .filters {
          display: flex;
          gap: 4px;
          margin-bottom: 28px;
        }

        .filter-btn {
          background: none;
          border: 1px solid transparent;
          color: #555560;
          font-family: 'DM Mono', monospace;
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          padding: 6px 14px;
          cursor: pointer;
          border-radius: 2px;
          transition: all 0.15s ease;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .filter-btn:hover {
          color: #e8e4dc;
          border-color: #333338;
        }

        .filter-btn.active {
          color: #c9f763;
          border-color: #c9f763;
          background: rgba(201, 247, 99, 0.06);
        }

        .filter-count {
          background: #1c1c22;
          border-radius: 10px;
          padding: 1px 7px;
          font-size: 0.65rem;
          color: inherit;
        }

        .task-list {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .task-card {
          display: grid;
          grid-template-columns: 1fr auto auto;
          align-items: center;
          gap: 16px;
          padding: 16px 20px;
          background: #13131a;
          border: 1px solid #1e1e26;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.15s ease;
          animation: slideIn 0.25s ease both;
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .task-card:hover {
          background: #17171f;
          border-color: #2e2e3a;
          transform: translateX(2px);
        }

        .task-title {
          font-size: 0.88rem;
          color: #d8d4cc;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .task-card.done .task-title {
          color: #44444e;
          text-decoration: line-through;
        }

        .task-due {
          font-size: 0.68rem;
          color: #3e3e4a;
          letter-spacing: 0.05em;
          white-space: nowrap;
        }

        .task-status {
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          padding: 3px 10px;
          border-radius: 2px;
          white-space: nowrap;
          border: 1px solid currentColor;
        }

        .status-todo       { color: #555570; }
        .status-in_progress { color: #c9f763; }
        .status-done       { color: #333340; }

        .priority-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .task-left {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .skeleton {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .skeleton-row {
          height: 54px;
          background: #13131a;
          border-radius: 4px;
          border: 1px solid #1e1e26;
          overflow: hidden;
          position: relative;
        }

        .skeleton-row::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, transparent 0%, #1e1e26 50%, transparent 100%);
          animation: shimmer 1.4s infinite;
        }

        @keyframes shimmer {
          from { transform: translateX(-100%); }
          to   { transform: translateX(100%); }
        }

        .error-box {
          padding: 20px;
          border: 1px solid #3a1a1a;
          background: #1a1010;
          border-radius: 4px;
          color: #f87171;
          font-size: 0.8rem;
          letter-spacing: 0.05em;
        }

        .empty {
          text-align: center;
          padding: 64px 32px;
          color: #333340;
          font-size: 0.8rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          border: 1px dashed #1e1e26;
          border-radius: 4px;
        }

        .stats-row {
          display: flex;
          gap: 1px;
          margin-bottom: 32px;
        }

        .stat {
          flex: 1;
          padding: 16px 20px;
          background: #13131a;
          border: 1px solid #1e1e26;
        }

        .stat:first-child { border-radius: 4px 0 0 4px; }
        .stat:last-child  { border-radius: 0 4px 4px 0; }

        .stat-num {
          font-family: 'Syne', sans-serif;
          font-size: 1.6rem;
          font-weight: 700;
          color: #e8e4dc;
          line-height: 1;
          margin-bottom: 4px;
        }

        .stat-label {
          font-size: 0.65rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #44444e;
        }

        .progress-bar {
          height: 2px;
          background: #1e1e26;
          border-radius: 1px;
          overflow: hidden;
          margin-top: 10px;
        }

        .progress-fill {
          height: 100%;
          background: #c9f763;
          border-radius: 1px;
          transition: width 0.6s ease;
        }
      `}</style>

      <div className="dash">
        <div className="dash-header">
          <h1 className="dash-title">
            Task<span>Board</span>
          </h1>
          <p className="dash-meta">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>

        {!loading && !error && (
          <>
            <div className="stats-row">
              {(["todo", "in_progress", "done"] as const).map((s) => (
                <div className="stat" key={s}>
                  <div className="stat-num">{counts[s]}</div>
                  <div className="stat-label">{STATUS_LABELS[s]}</div>
                  {s === "done" && tasks.length > 0 && (
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${(counts.done / tasks.length) * 100}%` }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="filters">
              {(["all", "todo", "in_progress", "done"] as const).map((f) => (
                <button
                  key={f}
                  className={`filter-btn ${filter === f ? "active" : ""}`}
                  onClick={() => setFilter(f)}
                >
                  {f === "all" ? "All" : STATUS_LABELS[f]}
                  <span className="filter-count">{counts[f]}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {loading && (
          <div className="skeleton">
            {[...Array(5)].map((_, i) => (
              <div className="skeleton-row" key={i} style={{ animationDelay: `${i * 0.05}s` }} />
            ))}
          </div>
        )}

        {error && <div className="error-box">⚠ {error}</div>}

        {!loading && !error && (
          <div className="task-list">
            {filtered.length === 0 ? (
              <div className="empty">No tasks found</div>
            ) : (
              filtered.map((t, i) => (
                <div
                  key={t.id}
                  className={`task-card ${t.status ?? ""}`}
                  style={{ animationDelay: `${i * 0.04}s` }}
                >
                  <div className="task-left">
                    {t.priority && (
                      <div
                        className="priority-dot"
                        style={{ background: PRIORITY_COLORS[t.priority] ?? "#555" }}
                        title={`${t.priority} priority`}
                      />
                    )}
                    <span className="task-title">{t.title}</span>
                  </div>

                  {t.due_date && (
                    <span className="task-due">
                      {new Date(t.due_date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  )}

                  {t.status && (
                    <span className={`task-status status-${t.status}`}>
                      {STATUS_LABELS[t.status]}
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </>
  );
}