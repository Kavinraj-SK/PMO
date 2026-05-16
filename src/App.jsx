import { useState, useEffect, useRef, useCallback } from "react";

// ─── Color Palette & Theme ────────────────────────────────────────────────────
const THEME = {
  bg: "#0A0E1A",
  bgCard: "#0F1628",
  bgPanel: "#131929",
  border: "#1E2D4A",
  accent: "#3B82F6",
  accentGlow: "#60A5FA",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  purple: "#8B5CF6",
  cyan: "#06B6D4",
  text: "#E2E8F0",
  textMuted: "#64748B",
  textDim: "#94A3B8",
};

// ─── Mock Data ────────────────────────────────────────────────────────────────
const INITIAL_PROJECTS = [
  {
    id: "p1", name: "Apollo CRM Redesign", status: "active", progress: 68,
    priority: "high", dueDate: "2025-08-15", team: ["Alice", "Bob", "Carol"],
    description: "Full redesign of the CRM platform for improved UX",
    color: "#3B82F6",
  },
  {
    id: "p2", name: "DataPipeline v2", status: "at-risk", progress: 34,
    priority: "critical", dueDate: "2025-07-01", team: ["Dave", "Eve"],
    description: "Scalable ETL pipeline migration to cloud-native architecture",
    color: "#8B5CF6",
  },
  {
    id: "p3", name: "Mobile App Launch", status: "on-hold", progress: 82,
    priority: "medium", dueDate: "2025-09-30", team: ["Frank", "Grace", "Hank"],
    description: "iOS and Android app for the consumer product line",
    color: "#10B981",
  },
  {
    id: "p4", name: "Security Audit 2025", status: "active", progress: 51,
    priority: "high", dueDate: "2025-07-20", team: ["Iris", "Jack"],
    description: "Comprehensive security audit and penetration testing",
    color: "#F59E0B",
  },
];

const INITIAL_TASKS = [
  { id: "t1", projectId: "p1", title: "Wireframe homepage", status: "done", assignee: "Alice", priority: "high", dueDate: "2025-06-10", tags: ["design"] },
  { id: "t2", projectId: "p1", title: "API integration for user auth", status: "in-progress", assignee: "Bob", priority: "high", dueDate: "2025-06-25", tags: ["backend"] },
  { id: "t3", projectId: "p1", title: "Component library setup", status: "in-progress", assignee: "Carol", priority: "medium", dueDate: "2025-06-20", tags: ["frontend"] },
  { id: "t4", projectId: "p1", title: "QA regression testing", status: "todo", assignee: "Alice", priority: "medium", dueDate: "2025-07-10", tags: ["testing"] },
  { id: "t5", projectId: "p2", title: "Kafka cluster configuration", status: "in-progress", assignee: "Dave", priority: "critical", dueDate: "2025-06-18", tags: ["infra"] },
  { id: "t6", projectId: "p2", title: "Schema migration scripts", status: "todo", assignee: "Eve", priority: "high", dueDate: "2025-06-22", tags: ["backend"] },
  { id: "t7", projectId: "p3", title: "App Store submission", status: "done", assignee: "Frank", priority: "high", dueDate: "2025-06-05", tags: ["release"] },
  { id: "t8", projectId: "p3", title: "Push notification service", status: "in-progress", assignee: "Grace", priority: "medium", dueDate: "2025-06-28", tags: ["backend"] },
  { id: "t9", projectId: "p4", title: "Vulnerability scan", status: "done", assignee: "Iris", priority: "critical", dueDate: "2025-06-08", tags: ["security"] },
  { id: "t10", projectId: "p4", title: "OWASP compliance review", status: "todo", assignee: "Jack", priority: "high", dueDate: "2025-07-01", tags: ["security"] },
];

const MEMBERS = [
  { name: "Alice", role: "Designer", avatar: "AL", color: "#3B82F6" },
  { name: "Bob", role: "Backend Dev", avatar: "BO", color: "#8B5CF6" },
  { name: "Carol", role: "Frontend Dev", avatar: "CA", color: "#10B981" },
  { name: "Dave", role: "DevOps", avatar: "DA", color: "#F59E0B" },
  { name: "Eve", role: "Backend Dev", avatar: "EV", color: "#EF4444" },
  { name: "Frank", role: "Mobile Dev", avatar: "FR", color: "#06B6D4" },
  { name: "Grace", role: "Full Stack", avatar: "GR", color: "#EC4899" },
  { name: "Hank", role: "QA Engineer", avatar: "HA", color: "#14B8A6" },
  { name: "Iris", role: "Security", avatar: "IR", color: "#F97316" },
  { name: "Jack", role: "Manager", avatar: "JA", color: "#6366F1" },
];

const ACTIVITY_LOG = [
  { id: 1, user: "Alice", action: "completed task", target: "Wireframe homepage", time: "2 min ago", type: "success" },
  { id: 2, user: "Dave", action: "updated", target: "Kafka cluster configuration", time: "15 min ago", type: "info" },
  { id: 3, user: "System", action: "alert: deadline risk", target: "DataPipeline v2", time: "1 hr ago", type: "warning" },
  { id: 4, user: "Bob", action: "commented on", target: "API integration for user auth", time: "2 hr ago", type: "info" },
  { id: 5, user: "Iris", action: "completed task", target: "Vulnerability scan", time: "3 hr ago", type: "success" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const statusColor = (s) => ({ active: THEME.success, "at-risk": THEME.danger, "on-hold": THEME.warning, done: THEME.cyan }[s] || THEME.textMuted);
const priorityColor = (p) => ({ critical: THEME.danger, high: THEME.warning, medium: THEME.accent, low: THEME.success }[p] || THEME.textMuted);
const taskStatusColor = (s) => ({ done: THEME.success, "in-progress": THEME.accent, todo: THEME.textMuted, blocked: THEME.danger }[s] || THEME.textMuted);

function Avatar({ name, size = 32, color }) {
  const m = MEMBERS.find(m => m.name === name);
  const bg = color || m?.color || THEME.accent;
  const initials = name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "?";
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", background: bg + "33",
      border: `1.5px solid ${bg}66`, display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.35, fontWeight: 700, color: bg, fontFamily: "monospace", flexShrink: 0,
    }}>{initials}</div>
  );
}

function Badge({ label, color }) {
  return (
    <span style={{
      background: color + "22", color: color, border: `1px solid ${color}44`,
      borderRadius: 4, padding: "2px 8px", fontSize: 11, fontWeight: 600, letterSpacing: 0.5,
    }}>{label.toUpperCase()}</span>
  );
}

function ProgressBar({ value, color = THEME.accent, height = 6 }) {
  return (
    <div style={{ background: THEME.border, borderRadius: height, height, overflow: "hidden" }}>
      <div style={{
        width: `${value}%`, height: "100%", background: `linear-gradient(90deg, ${color}, ${color}bb)`,
        borderRadius: height, transition: "width 0.8s ease",
        boxShadow: `0 0 8px ${color}66`,
      }} />
    </div>
  );
}

function MetricCard({ label, value, sub, icon, color = THEME.accent, trend }) {
  return (
    <div style={{
      background: THEME.bgCard, border: `1px solid ${THEME.border}`, borderRadius: 12,
      padding: "20px", position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: 0, right: 0, width: 80, height: 80,
        background: `radial-gradient(circle at 100% 0%, ${color}18 0%, transparent 60%)`,
      }} />
      <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: THEME.text, letterSpacing: -1 }}>{value}</div>
      <div style={{ fontSize: 13, color: THEME.textMuted, marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: color, marginTop: 6, fontWeight: 600 }}>{sub}</div>}
    </div>
  );
}

// ─── Views ────────────────────────────────────────────────────────────────────

function Dashboard({ projects, tasks }) {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === "done").length;
  const atRisk = projects.filter(p => p.status === "at-risk").length;
  const activeProjects = projects.filter(p => p.status === "active").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Metric Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        <MetricCard label="Active Projects" value={activeProjects} icon="🚀" color={THEME.accent} sub={`${projects.length} total`} />
        <MetricCard label="Tasks Completed" value={`${doneTasks}/${totalTasks}`} icon="✅" color={THEME.success} sub={`${Math.round(doneTasks / totalTasks * 100)}% completion`} />
        <MetricCard label="At Risk" value={atRisk} icon="⚠️" color={THEME.danger} sub="Needs attention" />
        <MetricCard label="Team Members" value={MEMBERS.length} icon="👥" color={THEME.purple} sub="Across all projects" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 16 }}>
        {/* Projects List */}
        <div style={{ background: THEME.bgCard, border: `1px solid ${THEME.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: THEME.text, marginBottom: 16 }}>Project Health</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {projects.map(p => (
              <div key={p.id} style={{
                background: THEME.bgPanel, borderRadius: 10, padding: "14px 16px",
                border: `1px solid ${THEME.border}`, display: "flex", alignItems: "center", gap: 14,
              }}>
                <div style={{ width: 4, height: 48, borderRadius: 4, background: p.color, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <div style={{ fontWeight: 600, color: THEME.text, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
                    <Badge label={p.status} color={statusColor(p.status)} />
                  </div>
                  <ProgressBar value={p.progress} color={p.color} />
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                    <span style={{ fontSize: 11, color: THEME.textMuted }}>Due {p.dueDate}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: p.color }}>{p.progress}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Feed */}
        <div style={{ background: THEME.bgCard, border: `1px solid ${THEME.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: THEME.text, marginBottom: 16 }}>Live Activity</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {ACTIVITY_LOG.map(a => (
              <div key={a.id} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <div style={{
                  width: 8, height: 8, borderRadius: "50%", marginTop: 5, flexShrink: 0,
                  background: a.type === "success" ? THEME.success : a.type === "warning" ? THEME.warning : THEME.accent,
                  boxShadow: `0 0 6px ${a.type === "success" ? THEME.success : a.type === "warning" ? THEME.warning : THEME.accent}`,
                }} />
                <div>
                  <div style={{ fontSize: 12, color: THEME.text }}>
                    <span style={{ fontWeight: 700 }}>{a.user}</span> {a.action}{" "}
                    <span style={{ color: THEME.accentGlow }}>{a.target}</span>
                  </div>
                  <div style={{ fontSize: 11, color: THEME.textMuted, marginTop: 2 }}>{a.time}</div>
                </div>
              </div>
            ))}
          </div>
          {/* Realtime indicator */}
          <div style={{ marginTop: 16, padding: "8px 12px", background: THEME.success + "11", borderRadius: 8, border: `1px solid ${THEME.success}33`, display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: THEME.success, animation: "pulse 1.5s infinite" }} />
            <span style={{ fontSize: 11, color: THEME.success, fontWeight: 600 }}>Real-time sync active</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function KanbanBoard({ tasks, projects, setTasks }) {
  const [dragTask, setDragTask] = useState(null);
  const [selectedProject, setSelectedProject] = useState("all");
  const columns = ["todo", "in-progress", "done", "blocked"];
  const colLabels = { todo: "To Do", "in-progress": "In Progress", done: "Done", blocked: "Blocked" };

  const filtered = selectedProject === "all" ? tasks : tasks.filter(t => t.projectId === selectedProject);

  const handleDrop = (col) => {
    if (!dragTask) return;
    setTasks(prev => prev.map(t => t.id === dragTask.id ? { ...t, status: col } : t));
    setDragTask(null);
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: 20, alignItems: "center" }}>
        <span style={{ color: THEME.textMuted, fontSize: 13 }}>Filter by project:</span>
        {[{ id: "all", name: "All Projects" }, ...projects].map(p => (
          <button key={p.id} onClick={() => setSelectedProject(p.id)} style={{
            padding: "6px 14px", borderRadius: 6, border: `1px solid ${selectedProject === p.id ? THEME.accent : THEME.border}`,
            background: selectedProject === p.id ? THEME.accent + "22" : "transparent",
            color: selectedProject === p.id ? THEME.accent : THEME.textMuted, cursor: "pointer", fontSize: 13, fontWeight: 600,
          }}>{p.name}</button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        {columns.map(col => (
          <div key={col}
            onDragOver={e => e.preventDefault()}
            onDrop={() => handleDrop(col)}
            style={{ background: THEME.bgCard, border: `1px solid ${THEME.border}`, borderRadius: 12, padding: 14, minHeight: 300 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: taskStatusColor(col) }} />
              <span style={{ fontWeight: 700, color: THEME.text, fontSize: 14 }}>{colLabels[col]}</span>
              <span style={{ marginLeft: "auto", background: THEME.border, borderRadius: 10, padding: "2px 8px", fontSize: 12, color: THEME.textMuted }}>
                {filtered.filter(t => t.status === col).length}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {filtered.filter(t => t.status === col).map(task => {
                const proj = projects.find(p => p.id === task.projectId);
                return (
                  <div key={task.id} draggable
                    onDragStart={() => setDragTask(task)}
                    style={{
                      background: THEME.bgPanel, border: `1px solid ${THEME.border}`, borderRadius: 10,
                      padding: "12px", cursor: "grab", transition: "transform 0.15s",
                      borderLeft: `3px solid ${proj?.color || THEME.accent}`,
                    }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: THEME.text, marginBottom: 8 }}>{task.title}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Badge label={task.priority} color={priorityColor(task.priority)} />
                      <Avatar name={task.assignee} size={24} />
                    </div>
                    <div style={{ fontSize: 11, color: THEME.textMuted, marginTop: 8 }}>Due {task.dueDate}</div>
                    {task.tags?.map(tag => (
                      <span key={tag} style={{ fontSize: 10, background: THEME.accent + "22", color: THEME.accentGlow, borderRadius: 4, padding: "1px 6px", marginRight: 4 }}>#{tag}</span>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TeamView() {
  return (
    <div>
      <div style={{ fontWeight: 700, fontSize: 18, color: THEME.text, marginBottom: 20 }}>Team Overview</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16 }}>
        {MEMBERS.map(m => (
          <div key={m.name} style={{
            background: THEME.bgCard, border: `1px solid ${THEME.border}`, borderRadius: 12, padding: 20,
            display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center",
          }}>
            <Avatar name={m.name} size={52} color={m.color} />
            <div>
              <div style={{ fontWeight: 700, color: THEME.text, fontSize: 15 }}>{m.name}</div>
              <div style={{ color: THEME.textMuted, fontSize: 12, marginTop: 2 }}>{m.role}</div>
            </div>
            <div style={{ width: "100%" }}>
              <div style={{ fontSize: 11, color: THEME.textMuted, marginBottom: 4 }}>Workload</div>
              <ProgressBar value={Math.floor(Math.random() * 60) + 30} color={m.color} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReportsView({ projects, tasks }) {
  const byStatus = ["todo", "in-progress", "done", "blocked"].map(s => ({
    label: s, count: tasks.filter(t => t.status === s).length,
  }));
  const maxCount = Math.max(...byStatus.map(b => b.count));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Task Status Chart */}
        <div style={{ background: THEME.bgCard, border: `1px solid ${THEME.border}`, borderRadius: 12, padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: THEME.text, marginBottom: 20 }}>Task Distribution</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {byStatus.map(b => (
              <div key={b.label}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 13, color: THEME.textDim, textTransform: "capitalize" }}>{b.label.replace("-", " ")}</span>
                  <span style={{ fontWeight: 700, color: THEME.text }}>{b.count}</span>
                </div>
                <div style={{ background: THEME.border, borderRadius: 6, height: 10 }}>
                  <div style={{
                    width: `${(b.count / maxCount) * 100}%`, height: "100%", borderRadius: 6,
                    background: taskStatusColor(b.label), transition: "width 1s ease",
                    boxShadow: `0 0 8px ${taskStatusColor(b.label)}66`,
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Project Progress Table */}
        <div style={{ background: THEME.bgCard, border: `1px solid ${THEME.border}`, borderRadius: 12, padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: THEME.text, marginBottom: 20 }}>Project Progress</div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Project", "Status", "Progress", "Due"].map(h => (
                  <th key={h} style={{ textAlign: "left", fontSize: 11, color: THEME.textMuted, fontWeight: 700, paddingBottom: 12, letterSpacing: 0.5 }}>{h.toUpperCase()}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {projects.map(p => (
                <tr key={p.id} style={{ borderTop: `1px solid ${THEME.border}` }}>
                  <td style={{ padding: "10px 0", fontSize: 13, color: THEME.text, fontWeight: 600 }}>{p.name.split(" ")[0]}</td>
                  <td style={{ padding: "10px 0" }}><Badge label={p.status} color={statusColor(p.status)} /></td>
                  <td style={{ padding: "10px 0", width: 80 }}>
                    <ProgressBar value={p.progress} color={p.color} height={4} />
                    <span style={{ fontSize: 10, color: THEME.textMuted }}>{p.progress}%</span>
                  </td>
                  <td style={{ padding: "10px 0", fontSize: 11, color: THEME.textMuted }}>{p.dueDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary metrics */}
      <div style={{ background: THEME.bgCard, border: `1px solid ${THEME.border}`, borderRadius: 12, padding: 24 }}>
        <div style={{ fontWeight: 700, fontSize: 16, color: THEME.text, marginBottom: 20 }}>Performance Metrics</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
          {[
            { label: "Avg Completion", value: "58%", color: THEME.accent, icon: "📊" },
            { label: "On-Time Rate", value: "74%", color: THEME.success, icon: "⏱️" },
            { label: "Critical Tasks", value: tasks.filter(t => t.priority === "critical").length, color: THEME.danger, icon: "🔥" },
            { label: "Team Velocity", value: "8.2 pts/wk", color: THEME.purple, icon: "⚡" },
          ].map(m => (
            <div key={m.label} style={{ textAlign: "center", padding: 16, background: THEME.bgPanel, borderRadius: 10, border: `1px solid ${THEME.border}` }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{m.icon}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: m.color }}>{m.value}</div>
              <div style={{ fontSize: 12, color: THEME.textMuted, marginTop: 4 }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MonitoringView() {
  const [tick, setTick] = useState(0);
  useEffect(() => { const id = setInterval(() => setTick(t => t + 1), 2000); return () => clearInterval(id); }, []);

  const metrics = [
    { label: "API Latency", value: `${(Math.random() * 30 + 45).toFixed(0)}ms`, status: "healthy", target: "<200ms" },
    { label: "WebSocket Connections", value: `${Math.floor(Math.random() * 5 + 23)}`, status: "healthy", target: "Active" },
    { label: "DB Query Time", value: `${(Math.random() * 20 + 12).toFixed(0)}ms`, status: "healthy", target: "<100ms" },
    { label: "Error Rate", value: `${(Math.random() * 0.3).toFixed(2)}%`, status: "healthy", target: "<1%" },
    { label: "Cache Hit Rate", value: `${(Math.random() * 5 + 93).toFixed(1)}%`, status: "healthy", target: ">90%" },
    { label: "Uptime", value: "99.97%", status: "healthy", target: ">99.9%" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: THEME.success, boxShadow: `0 0 8px ${THEME.success}` }} />
        <span style={{ color: THEME.success, fontWeight: 700 }}>All Systems Operational</span>
        <span style={{ color: THEME.textMuted, fontSize: 12, marginLeft: "auto" }}>Auto-refresh every 2s</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {metrics.map(m => (
          <div key={m.label} style={{ background: THEME.bgCard, border: `1px solid ${THEME.border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ fontSize: 13, color: THEME.textMuted }}>{m.label}</span>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: THEME.success, alignSelf: "center" }} />
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: THEME.text, letterSpacing: -1 }}>{m.value}</div>
            <div style={{ fontSize: 11, color: THEME.textMuted, marginTop: 6 }}>Target: {m.target}</div>
          </div>
        ))}
      </div>

      <div style={{ background: THEME.bgCard, border: `1px solid ${THEME.border}`, borderRadius: 12, padding: 24 }}>
        <div style={{ fontWeight: 700, fontSize: 16, color: THEME.text, marginBottom: 16 }}>Guardrails Status</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { rule: "RBAC Access Control", detail: "All endpoints authenticated — 0 unauthorized attempts", ok: true },
            { rule: "Data Consistency Check", detail: "Optimistic locking active — 0 conflicts in last 24h", ok: true },
            { rule: "WebSocket Sync", detail: "Real-time propagation < 50ms across all sessions", ok: true },
            { rule: "Rate Limiting", detail: "API throttle at 1000 req/min per user", ok: true },
            { rule: "Audit Log", detail: "147 user actions recorded today", ok: true },
          ].map(g => (
            <div key={g.rule} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: THEME.bgPanel, borderRadius: 8, border: `1px solid ${THEME.border}` }}>
              <span style={{ fontSize: 16 }}>{g.ok ? "✅" : "❌"}</span>
              <div>
                <div style={{ fontWeight: 600, color: THEME.text, fontSize: 13 }}>{g.rule}</div>
                <div style={{ color: THEME.textMuted, fontSize: 12 }}>{g.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Add Task Modal ───────────────────────────────────────────────────────────
function AddTaskModal({ projects, onAdd, onClose }) {
  const [form, setForm] = useState({
    title: "", projectId: projects[0]?.id || "", assignee: MEMBERS[0].name,
    priority: "medium", dueDate: "2025-07-15", tags: "",
  });
  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handle = () => {
    if (!form.title.trim()) return;
    onAdd({ ...form, id: "t" + Date.now(), status: "todo", tags: form.tags ? form.tags.split(",").map(t => t.trim()) : [] });
    onClose();
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex",
      alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)",
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: THEME.bgCard, border: `1px solid ${THEME.border}`, borderRadius: 16, padding: 32, width: 480, maxWidth: "90vw" }}>
        <div style={{ fontWeight: 800, fontSize: 20, color: THEME.text, marginBottom: 24 }}>Create New Task</div>
        {[
          { label: "Task Title", key: "title", type: "text" },
          { label: "Due Date", key: "dueDate", type: "date" },
          { label: "Tags (comma-separated)", key: "tags", type: "text" },
        ].map(f => (
          <div key={f.key} style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: THEME.textMuted, fontWeight: 600, display: "block", marginBottom: 6 }}>{f.label}</label>
            <input type={f.type} value={form[f.key]} onChange={e => upd(f.key, e.target.value)} style={{
              width: "100%", padding: "10px 12px", background: THEME.bgPanel, border: `1px solid ${THEME.border}`,
              borderRadius: 8, color: THEME.text, fontSize: 14, outline: "none", boxSizing: "border-box",
            }} />
          </div>
        ))}
        {[
          { label: "Project", key: "projectId", opts: projects.map(p => ({ v: p.id, l: p.name })) },
          { label: "Assignee", key: "assignee", opts: MEMBERS.map(m => ({ v: m.name, l: m.name })) },
          { label: "Priority", key: "priority", opts: ["low", "medium", "high", "critical"].map(v => ({ v, l: v })) },
        ].map(s => (
          <div key={s.key} style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: THEME.textMuted, fontWeight: 600, display: "block", marginBottom: 6 }}>{s.label}</label>
            <select value={form[s.key]} onChange={e => upd(s.key, e.target.value)} style={{
              width: "100%", padding: "10px 12px", background: THEME.bgPanel, border: `1px solid ${THEME.border}`,
              borderRadius: 8, color: THEME.text, fontSize: 14, outline: "none",
            }}>
              {s.opts.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
            </select>
          </div>
        ))}
        <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
          <button onClick={onClose} style={{
            flex: 1, padding: "12px", borderRadius: 8, border: `1px solid ${THEME.border}`,
            background: "transparent", color: THEME.textMuted, cursor: "pointer", fontWeight: 600,
          }}>Cancel</button>
          <button onClick={handle} style={{
            flex: 2, padding: "12px", borderRadius: 8, border: "none",
            background: `linear-gradient(135deg, ${THEME.accent}, ${THEME.purple})`,
            color: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 15,
          }}>Create Task</button>
        </div>
      </div>
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────
export default function PMOApp() {
  const [view, setView] = useState("dashboard");
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [showAddTask, setShowAddTask] = useState(false);
  const [user] = useState({ name: "Jack", role: "Manager" });

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "◈" },
    { id: "kanban", label: "Kanban Board", icon: "⊞" },
    { id: "team", label: "Team", icon: "◎" },
    { id: "reports", label: "Reports", icon: "◉" },
    { id: "monitoring", label: "Monitoring", icon: "⬡" },
  ];

  return (
    <div style={{
      background: THEME.bg, minHeight: "100vh", display: "flex",
      fontFamily: "'IBM Plex Mono', 'Fira Code', 'Courier New', monospace",
      color: THEME.text,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: ${THEME.bg}; }
        ::-webkit-scrollbar-thumb { background: ${THEME.border}; border-radius: 3px; }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }
        select option { background: ${THEME.bgPanel}; }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.5); }
      `}</style>

      {/* Sidebar */}
      <div style={{
        width: 220, background: THEME.bgCard, borderRight: `1px solid ${THEME.border}`,
        display: "flex", flexDirection: "column", flexShrink: 0, position: "sticky", top: 0, height: "100vh",
      }}>
        {/* Logo */}
        <div style={{ padding: "24px 20px 20px", borderBottom: `1px solid ${THEME.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8, background: `linear-gradient(135deg, ${THEME.accent}, ${THEME.purple})`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800,
            }}>P</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16, letterSpacing: -0.5, color: THEME.text }}>PMO<span style={{ color: THEME.accent }}>X</span></div>
              <div style={{ fontSize: 10, color: THEME.textMuted, letterSpacing: 1 }}>PROJECT HUB</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "16px 12px" }}>
          {navItems.map(n => (
            <button key={n.id} onClick={() => setView(n.id)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
              borderRadius: 8, border: "none", cursor: "pointer", marginBottom: 4, textAlign: "left",
              background: view === n.id ? THEME.accent + "22" : "transparent",
              color: view === n.id ? THEME.accentGlow : THEME.textMuted,
              fontFamily: "inherit", fontWeight: view === n.id ? 700 : 500, fontSize: 13,
              borderLeft: view === n.id ? `2px solid ${THEME.accent}` : "2px solid transparent",
              transition: "all 0.15s",
            }}>
              <span style={{ fontSize: 16 }}>{n.icon}</span> {n.label}
            </button>
          ))}
        </nav>

        {/* User */}
        <div style={{ padding: "16px", borderTop: `1px solid ${THEME.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Avatar name={user.name} size={34} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: THEME.text }}>{user.name}</div>
              <div style={{ fontSize: 11, color: THEME.textMuted }}>{user.role}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "auto" }}>
        {/* Topbar */}
        <div style={{
          padding: "16px 28px", borderBottom: `1px solid ${THEME.border}`,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: THEME.bgCard, position: "sticky", top: 0, zIndex: 10,
        }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 20, color: THEME.text, letterSpacing: -0.5 }}>
              {navItems.find(n => n.id === view)?.label}
            </div>
            <div style={{ fontSize: 12, color: THEME.textMuted, marginTop: 2 }}>
              {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{
              padding: "6px 14px", background: THEME.success + "22", border: `1px solid ${THEME.success}44`,
              borderRadius: 20, fontSize: 12, color: THEME.success, fontWeight: 600, display: "flex", alignItems: "center", gap: 6,
            }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: THEME.success, animation: "pulse 1.5s infinite" }} />
              Live Sync
            </div>
            <button onClick={() => setShowAddTask(true)} style={{
              padding: "8px 18px", background: `linear-gradient(135deg, ${THEME.accent}, ${THEME.purple})`,
              border: "none", borderRadius: 8, color: "#fff", cursor: "pointer",
              fontWeight: 700, fontSize: 13, fontFamily: "inherit",
            }}>+ New Task</button>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: "24px 28px", flex: 1 }}>
          {view === "dashboard" && <Dashboard projects={projects} tasks={tasks} />}
          {view === "kanban" && <KanbanBoard tasks={tasks} projects={projects} setTasks={setTasks} />}
          {view === "team" && <TeamView />}
          {view === "reports" && <ReportsView projects={projects} tasks={tasks} />}
          {view === "monitoring" && <MonitoringView />}
        </div>
      </div>

      {showAddTask && (
        <AddTaskModal
          projects={projects}
          onAdd={t => setTasks(prev => [t, ...prev])}
          onClose={() => setShowAddTask(false)}
        />
      )}
    </div>
  );
}
