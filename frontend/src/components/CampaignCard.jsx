import { Link } from "react-router-dom";

export default function CampaignCard({ campaign }) {
  return (
    <div className="card">
      <h3>{campaign.title}</h3>
      <p>{campaign.description}</p>
      <p>
        <strong>Raised:</strong> ${Number(campaign.raised_amount || 0).toLocaleString()}
      </p>
      <p>
        <strong>Goal:</strong> ${Number(campaign.goal_amount || 0).toLocaleString()}
      </p>
      <Link to={`/campaigns/${campaign.id}`}>View campaign</Link>
    </div>
  );
}
