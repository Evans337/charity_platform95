import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

/**
 * Donate flow: create a pending donation -> start checkout -> redirect to Stripe.
 * The webhook confirms the payment; /donation/success then polls for the result.
 */
export default function DonateForm({ campaignId, onDonated }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  if (!user) {
    return (
      <Link to="/login" className="btn btn-accent" style={{ width: "100%", marginTop: "1em" }}>
        Log in to donate
      </Link>
    );
  }

  if (success) {
    return (
      <div className="empty-state" style={{ marginTop: "1em", borderStyle: "solid", borderColor: "var(--amber)" }}>
        Thank you — your ${success} donation went through.
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    let redirecting = false;
    try {
      // 1. Record the donation as PENDING. Nothing is counted yet.
      const createRes = await api.post("/donations/", {
        campaign: campaignId,
        amount,
        message: message || undefined,
        anonymous,
      });
      const donationId = createRes.data.id;

      // 2. Ask the backend to start a payment.
      const checkout = await api.post(`/donations/${donationId}/checkout/`);

      if (checkout.data.url) {
        // Real payments: hand off to Stripe's hosted page. The campaign total
        // changes only when Stripe's webhook confirms the payment server-side,
        // never because the browser came back.
        redirecting = true;
        window.location.assign(checkout.data.url);
        return;
      }

      // Local simulated mode (no Stripe key on the backend): confirm directly.
      await api.post(`/donations/${donationId}/confirm/`);
      setSuccess(amount);
      onDonated?.();
    } catch (err) {
      const data = err.response?.data;
      setError(
        data ? (data.error || Object.values(data).flat().join(" ")) : "Could not process this donation."
      );
    } finally {
      // Leave the button disabled while the browser is navigating to Stripe.
      if (!redirecting) setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <button className="btn btn-accent" style={{ width: "100%", marginTop: "1em" }} onClick={() => setOpen(true)}>
        Donate
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: "1em" }}>
      {error && <div className="error-banner">{error}</div>}

      <div className="field">
        <label htmlFor="amount">Amount (USD)</label>
        <input
          id="amount"
          type="number"
          min="1"
          step="0.01"
          required
          autoFocus
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </div>

      <div className="field">
        <label htmlFor="message">Message (optional)</label>
        <input id="message" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={280} />
      </div>

      <div className="field" style={{ display: "flex", alignItems: "center", gap: "0.5em" }}>
        <input
          id="anonymous"
          type="checkbox"
          style={{ width: "auto" }}
          checked={anonymous}
          onChange={(e) => setAnonymous(e.target.checked)}
        />
        <label htmlFor="anonymous" style={{ margin: 0 }}>Donate anonymously</label>
      </div>

      <div className="btn-row">
        <button className="btn btn-accent" type="submit" disabled={submitting}>
          {submitting ? "Processing..." : "Continue to payment"}
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => setOpen(false)} disabled={submitting}>
          Cancel
        </button>
      </div>
    </form>
  );
}