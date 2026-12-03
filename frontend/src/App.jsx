import { useEffect, useState } from "react";

export default function App() {
  const [users, setUsers] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState("");
  const [updatingTaskId, setUpdatingTaskId] = useState("");
  const [form, setForm] = useState({ name: "", email: "", role: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [submittingAdmin, setSubmittingAdmin] = useState(false);

  async function fetchUsers() {
    setLoadingUsers(true);
    setError("");
    try {
      const response = await fetch("/api/users");
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || `Users request failed (${response.status})`);
      setUsers(data.users ?? []);
    } catch (err) {
      setError(`${err.message}. Check that the backend is running on port 5000.`);
    } finally {
      setLoadingUsers(false);
    }
  }

  async function fetchAdmins() {
    setLoadingAdmins(true);
    setError("");
    try {
      const response = await fetch("/api/admins");
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || `Admin request failed (${response.status})`);
      setAdmins(data.admins ?? []);
    } catch (err) {
      setError(`${err.message}. Check the backend and MongoDB connection.`);
    } finally {
      setLoadingAdmins(false);
    }
  }

  async function fetchAssignedTasks() {
    setLoadingTasks(true);
    setError("");
    try {
      const response = await fetch("/api/tasks/assigned");
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || `Assigned tasks request failed (${response.status})`);
      setTasks(data.tasks ?? []);
    } catch (err) {
      setError(`${err.message}. Check the backend and MongoDB connection.`);
    } finally {
      setLoadingTasks(false);
    }
  }

  async function updateTaskStatus(taskId, status) {
    setUpdatingTaskId(taskId);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`/api/tasks/${taskId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || `Status update failed (${response.status})`);
      setTasks(current => current.map(task => task._id === taskId ? data.task : task));
      setMessage(data.message || "Task status updated successfully.");
    } catch (err) {
      setError(err.message);
      await fetchAssignedTasks();
    } finally {
      setUpdatingTaskId("");
    }
  }

  async function deleteTask(taskId) {
    if (!window.confirm("Are you sure you want to delete this assigned task?")) return;
    setDeletingTaskId(taskId);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || `Delete request failed (${response.status})`);
      setTasks(current => current.filter(task => task._id !== taskId));
      setMessage(data.message || "Task deleted successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingTaskId("");
    }
  }

  useEffect(() => {
    fetchUsers();
    fetchAdmins();
    fetchAssignedTasks();
  }, []);

  function updateField(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submitAdmin(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setSubmittingAdmin(true);
    try {
      const response = await fetch("/api/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not submit admin details");
      setMessage(data.message);
      setForm({ name: "", email: "", role: "" });
      await fetchAdmins();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingAdmin(false);
    }
  }

  return (
    <main className="container">
      <header>
        <p className="eyebrow">30 NOVEMBER 2026</p>
        <h1>Backend Integration Tasks</h1>
        <p className="subtitle">Fetch assigned tasks from the backend, display them, and delete tasks. Also includes user and admin API examples.</p>
      </header>

      {error && <div className="alert error" role="alert">{error}</div>}
      {message && <div className="alert success" role="status">{message}</div>}

      <section className="panel">
        <div className="section-heading">
          <div><span className="number">01</span><h2>Assigned tasks</h2></div>
          <button onClick={fetchAssignedTasks} disabled={loadingTasks}>
            {loadingTasks ? "Loading..." : "Fetch assigned tasks"}
          </button>
        </div>
        <p className="hint">Tasks can be fetched, updated to Pending / In Progress / Finished, and deleted from the database.</p>
        {tasks.length === 0 ? <p className="empty">{loadingTasks ? "Loading assigned tasks..." : "No assigned tasks found."}</p> :
          <div className="admin-list">{tasks.map(task =>
            <article className="admin-card task-card" key={task._id}>
              <strong>{task.title}</strong>
              <span>{task.description || "No description provided."}</span>
              <span className="role">Assigned to: {task.assignedTo}</span>
              <label className="task-status-label">Status
                <select
                  value={task.status}
                  onChange={event => updateTaskStatus(task._id, event.target.value)}
                  disabled={updatingTaskId === task._id}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Finished">Finished</option>
                  {task.status === "Completed" && <option value="Completed">Completed (existing)</option>}
                </select>
              </label>
              {updatingTaskId === task._id && <span className="hint">Updating status...</span>}
              <button className="danger" onClick={() => deleteTask(task._id)} disabled={deletingTaskId === task._id}>
                {deletingTaskId === task._id ? "Deleting..." : "Delete task"}
              </button>
            </article>
          )}</div>}
      </section>

      <section className="panel">
        <div className="section-heading">
          <div><span className="number">02</span><h2>Fetch user names</h2></div>
          <button onClick={fetchUsers} disabled={loadingUsers}>
            {loadingUsers ? "Loading..." : "Fetch user names"}
          </button>
        </div>
        <p className="hint">This endpoint returns only the <code>name</code> field from the backend.</p>
        {users.length === 0 ? <p className="empty">No users loaded yet.</p> :
          <ul className="name-list">{users.map((user, index) =>
            <li key={`${user.name}-${index}`}>{user.name}</li>
          )}</ul>}
      </section>

      <section className="panel">
        <div className="section-heading">
          <div><span className="number">03</span><h2>Admin form submission</h2></div>
        </div>
        <form onSubmit={submitAdmin}>
          <label>Admin name<input name="name" value={form.name} onChange={updateField} placeholder="Enter admin name" required /></label>
          <label>Email address<input name="email" type="email" value={form.email} onChange={updateField} placeholder="Enter email address" required /></label>
          <label>Role<input name="role" value={form.role} onChange={updateField} placeholder="Example: Administrator" required /></label>
          <button type="submit" disabled={submittingAdmin}>
            {submittingAdmin ? "Submitting..." : "Submit admin details"}
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div><span className="number">04</span><h2>Submitted admin details</h2></div>
          <button className="secondary" onClick={fetchAdmins} disabled={loadingAdmins}>
            {loadingAdmins ? "Loading..." : "Fetch submitted details"}
          </button>
        </div>
        {admins.length === 0 ? <p className="empty">No admin records found.</p> :
          <div className="admin-list">{admins.map(admin =>
            <article className="admin-card" key={admin._id}>
              <strong>{admin.name}</strong>
              <span>{admin.email}</span>
              <span className="role">{admin.role}</span>
            </article>
          )}</div>}
      </section>
      <footer>React frontend · Express API · MongoDB</footer>
    </main>
  );
}
