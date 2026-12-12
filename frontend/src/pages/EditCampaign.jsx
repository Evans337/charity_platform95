import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/client";
import "./CampaignForm.css";

export default function EditCampaign() {
  const { id } = useParams();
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
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/campaigns/${id}/`)
      .then((res) =>
        setForm({
          title: res.data.title || "",
          description: res.data.description || "",
          goal_amount: res.data.goal_amount || "",
          category: res.data.category || "",
          location: res.data.location || "",
          image_url: res.data.image_url || "",
          start_date: res.data.start_date || "",
          end_date: res.data.end_date || "",
          status: res.data.status || "active",
        })
      )
      .catch(() => setError("Could not load campaign."))
      .finally(() => setLoading(false));
  }, [id]);

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const payload = { ...form, goal_amount: Number(form.goal_amount) };
    ["location", "image_url", "start_date", "end_date"].forEach((key) => {
      if (!payload[key]) delete payload[key];
    });

    try {
      await api.patch(`/campaigns/${id}/`, payload);
      navigate(`/campaigns/${id}`);
    } catch (err) {
      const data = err.response?.data;
      setError(
        data && typeof data === "object"
          ? Object.values(data).flat().join(" ")
          : "Could not update campaign."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="cf-loading">Loading campaign...</p>;

  return (
    <div className="cf-page">
      <div className="cf-header">
        <h1>Edit campaign</h1>
        <p>Update the details donors see.</p>
      </div>

      <div className="cf-body">
        <form className="cf-card" onSubmit={handleSubmit}>
          {error && <div className="cf-error">{error}</div>}

          <div className="cf-grid">
            <div className="cf-field cf-full">
              <label htmlFor="title">Title</label>
              <input id="title" value={form.title} onChange={update("title")} />
            </div>

            <div className="cf-field cf-full">
              <label htmlFor="description">Description</label>
              <textarea id="description" rows="5" value={form.description} onChange={update("description")} />
            </div>

            <div className="cf-field">
              <label htmlFor="goal_amount">Goal amount (USD)</label>
              <input id="goal_amount" type="number" value={form.goal_amount} onChange={update("goal_amount")} />
            </div>

            <div className="cf-field">
              <label htmlFor="category">Category</label>
              <input id="category" value={form.category} onChange={update("category")} />
            </div>

            <div className="cf-field">
              <label htmlFor="location">Location</label>
              <input id="location" value={form.location} onChange={update("location")} />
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
            </div>
          </div>

          <div className="cf-actions">
            <button type="submit" className="cf-btn" disabled={submitting}>
              {submitting ? "Saving..." : "Save changes"}
            </button>
            <Link to={`/campaigns/${id}`} className="cf-btn ghost">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}