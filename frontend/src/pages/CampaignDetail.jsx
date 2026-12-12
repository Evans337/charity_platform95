import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/client";
import ProgressBar from "../components/ProgressBar";
import DonateForm from "../components/DonateForm";
import { useAuth } from "../context/AuthContext";
import "./CampaignDetail.css";

export default function CampaignDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/campaigns/${id}/`)
      .then((res) => setCampaign(res.data))
      .catch(() => setError("Could not load campaign details."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="detail-message">Loading campaign...</p>;
  if (error) return <p className="detail-message error">{error}</p>;
  if (!campaign) return <p className="detail-message">Campaign not found.</p>;

  const goal = Number(campaign.goal_amount || 0);
  const raised = Number(campaign.raised_amount || 0);
  const percent = Math.min(100, (raised / Math.max(goal, 1)) * 100);

  return (
    <div className="detail-page">
      <div
        className="detail-hero"
        style={campaign.image_url ? { backgroundImage: `url(${campaign.image_url})` } : {}}
      >
        <div className="detail-hero-overlay">
          {campaign.category && <span className="detail-tag">{campaign.category}</span>}
          <h1>{campaign.title}</h1>
          {campaign.location && <p>{campaign.location}</p>}
        </div>
      </div>

      <div className="detail-layout">
        <section className="detail-story">
          <h2>About this campaign</h2>
          <p>{campaign.description}</p>
          <p className="detail-dates">
            {campaign.start_date && <>Started {campaign.start_date}. </>}
            {campaign.end_date && <>Ends {campaign.end_date}.</>}
          </p>

          <Link to="/campaigns" className="detail-back">← Back to campaigns</Link>

          {user?.role === "charity" && (
            <div style={{ marginTop: "1.5rem" }}>
              <button
                className="btn btn-ghost"
                onClick={() => navigate(`/campaigns/${id}/edit`)}
              >
                Edit campaign
              </button>
            </div>
          )}
        </section>

        <aside className="detail-box">
          <p className="detail-raised">${raised.toLocaleString()}</p>
          <p className="detail-goal">raised of ${goal.toLocaleString()} goal</p>
          <ProgressBar value={raised} max={Math.max(goal, 1)} />
          <p className="detail-percent">{percent.toFixed(0)}% funded</p>
          <p className="detail-status">Status: {campaign.status}</p>

          <DonateForm
            campaignId={campaign.id}
            onDonated={() => window.location.reload()}
          />
        </aside>
      </div>
    </div>
  );
}