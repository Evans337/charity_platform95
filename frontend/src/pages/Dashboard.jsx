import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

export default function Dashboard() {
  const { user } = useAuth();

  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/campaigns/")
      .then((res) => {
        setCampaigns(res.data.results || res.data);
      })
      .catch(() => {
        setError("Could not load campaigns.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="db-page">
      <div className="db-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome, {user?.name}.</p>
        </div>
        {user?.role === "charity" && (
          <Link className="db-btn" to="/campaigns/new">Create campaign</Link>
        )}
      </div>

      <div className="db-body">
        <h2>Campaigns</h2>

        {loading && <p className="db-loading">Loading campaigns...</p>}
        {error && <div className="db-error">{error}</div>}
        {!loading && !error && campaigns.length === 0 && (
          <div className="db-empty">No campaigns found.</div>
        )}

        {!loading && !error && campaigns.length > 0 && (
          <div className="db-grid">
            {campaigns.map((campaign) => (
              <div className="db-camp" key={campaign.id}>
                <h3>{campaign.title}</h3>
                <p>{campaign.description}</p>
                <p>
                  <strong>Goal:</strong> ${Number(campaign.goal_amount).toLocaleString()}
                </p>
                <Link to={`/campaigns/${campaign.id}`}>View campaign</Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}