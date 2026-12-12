import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";
import "./CampaignForm.css";

export default function CreateCampaign() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    goal_amount: "",
    category: "",
    location: "",
    image_url: "",
    start_date: "",
    end_date: "",
    status: "active",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    // Only send optional fields that were filled in.
    const payload = { ...form, goal_amount: Number(form.goal_amount) };
    ["location", "image_url", "start_date", "end_date"].forEach((key) => {
      if (!payload[key]) delete payload[key];
    });

    try {
      const res = await api.post("/campaigns/", payload);
      navigate(`/campaigns/${res.data.id}`);
    } catch (err) {
      const data = err.response?.data;
      setError(
        data && typeof data === "object"
          ? Object.values(data).flat().join(" ")
          : "Could not create campaign."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="cf-page">
      <div className="cf-header">
        <h1>Create campaign</h1>
        <p>Tell donors what you are raising money for.</p>
      </div>

      <div className="cf-body">
        <form className="cf-card" onSubmit={handleSubmit}>
          {error && <div className="cf-error">{error}</div>}

          <div className="cf-grid">
            <div className="cf-field cf-full">
              <label htmlFor="title">Title</label>
              <input id="title" required placeholder="e.g. School fees for 50 children" value={form.title} onChange={update("title")} />
            </div>

            <div className="cf-field cf-full">
              <label htmlFor="description">Description</label>
              <textarea id="description" required rows="5" placeholder="Explain the need and how the money will be used" value={form.description} onChange={update("description")} />
            </div>

            <div className="cf-field">
              <label htmlFor="goal_amount">Goal amount (USD)</label>
              <input id="goal_amount" type="number" min="1" required value={form.goal_amount} onChange={update("goal_amount")} />
            </div>

            <div className="cf-field">
              <label htmlFor="category">Category</label>
              <input id="category" placeholder="e.g. Education" value={form.category} onChange={update("category")} />
            </div>

            <div className="cf-field">
              <label htmlFor="location">Location</label>
              <input id="location" placeholder="e.g. Nairobi, Kenya" value={form.location} onChange={update("location")} />
            </div>

            <div className="cf-field">
              <label htmlFor="status">Status</label>
              <select id="status" value={form.status} onChange={update("status")}>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="cf-field">
              <label htmlFor="start_date">Start date</label>
              <input id="start_date" type="date" value={form.start_date} onChange={update("start_date")} />
            </div>

            <div className="cf-field">
              <label htmlFor="end_date">End date</label>
              <input id="end_date" type="date" value={form.end_date} onChange={update("end_date")} />
            </div>

            <div className="cf-field cf-full">
              <label htmlFor="image_url">Image link (optional)</label>
              <input id="image_url" type="url" placeholder="https://..." value={form.image_url} onChange={update("image_url")} />
              <p className="cf-hint">Paste a full web address of a photo. It shows on the campaign card.</p>
            </div>
          </div>

          <div className="cf-actions">
            <button className="cf-btn" type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "Create campaign"}
            </button>
            <Link to="/dashboard" className="cf-btn ghost">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}