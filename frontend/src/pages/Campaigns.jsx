import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Campaigns.css";

const API_URL = "http://127.0.0.1:8000/api/campaigns/";

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(API_URL)
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then((data) => {
        // works whether the API returns a plain list or a paginated object
        setCampaigns(Array.isArray(data) ? data : data.results || []);
      })
      .catch(() => setError("Could not load campaigns. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = campaigns.filter((c) =>
    `${c.title} ${c.category} ${c.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="campaigns-page">
      <section className="campaigns-hero">
        <h1>Campaigns</h1>
        <p>Choose a cause and make a difference today.</p>
        <input
          className="campaigns-search"
          type="text"
          placeholder="Search by title, category or location"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </section>

      <section className="campaigns-list">
        {loading && <p className="message">Loading campaigns...</p>}
        {error && <p className="message error">{error}</p>}
        {!loading && !error && filtered.length === 0 && (
          <p className="message">No campaigns found yet.</p>
        )}

        <div className="campaign-grid">
          {filtered.map((c) => {
            const goal = Number(c.goal_amount) || 0;
            const raised = Number(c.raised_amount) || 0;
            const percent = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;

            return (
              <article key={c.id} className="campaign-card">
                <div
                  className="campaign-image"
                  style={c.image_url ? { backgroundImage: `url(${c.image_url})` } : {}}
                >
                  {c.category && <span className="campaign-tag">{c.category}</span>}
                  {c.status && <span className="campaign-status">{c.status}</span>}
                </div>

                <div className="campaign-body">
                  <h3>{c.title}</h3>
                  {c.location && <p className="campaign-location">{c.location}</p>}
                  <p className="campaign-desc">
                    {c.description && c.description.length > 110
                      ? c.description.slice(0, 110) + "..."
                      : c.description}
                  </p>

                  <div className="campaign-progress">
                    <div className="campaign-progress-fill" style={{ width: `${percent}%` }} />
                  </div>
                  <p className="campaign-meta">
                    <strong>${raised.toLocaleString()}</strong> raised of ${goal.toLocaleString()} ({percent}%)
                  </p>
                  {c.end_date && <p className="campaign-end">Ends {c.end_date}</p>}

                  <Link to={`/campaigns/${c.id}`} className="campaign-btn">
                    Donate
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}