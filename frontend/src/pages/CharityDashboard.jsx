import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import ExportButtons from "../components/ExportButtons";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

export default function CharityDashboard() {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState([]);
  const [donationsByCampaign, setDonationsByCampaign] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // No "my campaigns" endpoint yet, so fetch all and filter client-side by owner.
    // Fine at MVP scale; worth adding ?mine=true server-side once volume grows.
    api
      .get("/campaigns/")
      .then(async (res) => {
        const all = res.data.results ?? res.data;
        const mine = all.filter((c) => c.organization_id === user.id);
        setCampaigns(mine);

        // Pull each campaign's donation list in parallel so the table
        // below can show "X donations" per campaign without a second click.
        const entries = await Promise.all(
          mine.map((c) =>
            api
              .get(`/campaigns/${c.id}/donations/`)
              .then((r) => [c.id, r.data])
              .catch(() => [c.id, []])
          )
        );
        setDonationsByCampaign(Object.fromEntries(entries));
      })
      .finally(() => setLoading(false));
  }, [user.id]);

  const totalRaised = campaigns.reduce((sum, c) => sum + Number(c.raised_amount), 0);
  const totalGoal = campaigns.reduce((sum, c) => sum + Number(c.goal_amount), 0);
  const totalDonations = Object.values(donationsByCampaign).reduce(
    (sum, list) => sum + list.length,
    0
  );

  return (
    <div className="db-page">
      <div className="db-header">
        <div>
          <h1>Your campaigns</h1>
          <p>Track what you have raised and who is supporting you.</p>
        </div>
        <Link to="/campaigns/new" className="db-btn">Start a campaign</Link>
      </div>

      <div className="db-body">
        {!loading && campaigns.length > 0 && (
          <div className="db-stats">
            <div className="db-stat orange">
              <strong>{campaigns.length}</strong>
              <span>Campaigns</span>
            </div>
            <div className="db-stat pink">
              <strong>{totalDonations}</strong>
              <span>Donations</span>
            </div>
            <div className="db-stat blue">
              <strong>${totalRaised.toLocaleString()}</strong>
              <span>Raised</span>
            </div>
            <div className="db-stat dark">
              <strong>${totalGoal.toLocaleString()}</strong>
              <span>Total goal</span>
            </div>
          </div>
        )}

        {loading && <p className="db-loading">Loading...</p>}

        {!loading && campaigns.length === 0 && (
          <div className="db-empty">You haven't started a campaign yet.</div>
        )}

        {!loading && campaigns.length > 0 && (
          <>
            <h2>Campaign list</h2>
            <div className="db-card">
              <table className="db-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Donations</th>
                    <th>Raised</th>
                    <th>Goal</th>
                    <th>Export donations</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map((c) => (
                    <tr key={c.id}>
                      <td><Link to={`/campaigns/${c.id}`}>{c.title}</Link></td>
                      <td><span className={`db-pill ${c.status}`}>{c.status}</span></td>
                      <td>{donationsByCampaign[c.id]?.length ?? "..."}</td>
                      <td>${Number(c.raised_amount).toLocaleString()}</td>
                      <td>${Number(c.goal_amount).toLocaleString()}</td>
                      <td>
                        <ExportButtons
                          path={`/campaigns/${c.id}/donations/export/`}
                          name={`campaign-${c.id}-donations`}
                          compact
                        />
                      </td>
                      <td><Link to={`/campaigns/${c.id}/edit`}>Edit</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}