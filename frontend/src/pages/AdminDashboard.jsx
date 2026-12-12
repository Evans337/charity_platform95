import { useEffect, useState } from "react";
import api from "../api/client";
import "./Dashboard.css";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/users/"), api.get("/campaigns/")])
      .then(([usersRes, campaignsRes]) => {
        const usersData = Array.isArray(usersRes.data)
          ? usersRes.data
          : usersRes.data?.results ?? [];

        const campaignsData = Array.isArray(campaignsRes.data)
          ? campaignsRes.data
          : campaignsRes.data?.results ?? [];

        setUsers(usersData);
        setCampaigns(campaignsData);
      })
      .catch((err) => {
        console.error("Admin dashboard failed to load:", err);
        console.error("users status:", err.response?.status);
        console.error("users data:", err.response?.data);
        setError("Could not load admin data.");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="db-loading">Loading...</p>;

  if (error)
    return (
      <div className="db-body">
        <div className="db-error">{error}</div>
      </div>
    );

  const roleCounts = Array.isArray(users)
    ? users.reduce((acc, u) => {
        acc[u.role] = (acc[u.role] || 0) + 1;
        return acc;
      }, {})
    : {};

  return (
    <div className="db-page">
      <div className="db-header">
        <div>
          <h1>System overview</h1>
          <p>All users and campaigns on CharityHub.</p>
        </div>
      </div>

      <div className="db-body">
        <div className="db-stats">
          <div className="db-stat orange">
            <strong>{users.length}</strong>
            <span>Users</span>
          </div>
          <div className="db-stat pink">
            <strong>{campaigns.length}</strong>
            <span>Campaigns</span>
          </div>
          {Object.entries(roleCounts).map(([role, n]) => (
            <div className="db-stat blue" key={role}>
              <strong>{n}</strong>
              <span>{role}s</span>
            </div>
          ))}
        </div>

        <h2>Users</h2>
        <div className="db-card">
          <table className="db-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{new Date(u.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>All campaigns</h2>
        <div className="db-card">
          <table className="db-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Raised / Goal</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.id}>
                  <td>{c.title}</td>
                  <td><span className={`db-pill ${c.status}`}>{c.status}</span></td>
                  <td>
                    ${Number(c.raised_amount).toLocaleString()} / $
                    {Number(c.goal_amount).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}