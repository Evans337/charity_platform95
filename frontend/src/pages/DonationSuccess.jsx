import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/client";
import "../components/DonateForm.css";

const POLL_MS = 2000;
const MAX_TRIES = 15; // ~30s

/**
 * Where Stripe sends the donor after paying. Coming back here is NOT proof of
 * payment (anyone can type this URL), so we ask the backend for the donation's
 * real status. The backend only flips it to "success" after Stripe's signed
 * webhook arrives, which can take a few seconds, hence the polling.
 */
export default function DonationSuccess() {
  const [params] = useSearchParams();
  const donationId = params.get("donation");
  const [donation, setDonation] = useState(null);
  const [state, setState] = useState("checking"); // checking | success | failed | slow | error

  useEffect(() => {
    if (!donationId) {
      setState("error");
      return;
    }
    let cancelled = false;
    let tries = 0;
    let timer;

    async function check() {
      try {
        const res = await api.get(`/donations/${donationId}/`);
        if (cancelled) return;
        setDonation(res.data);
        if (res.data.status === "success") return setState("success");
        if (res.data.status === "failed") return setState("failed");
      } catch {
        if (!cancelled) return setState("error");
        return;
      }
      tries += 1;
      if (tries >= MAX_TRIES) return setState("slow");
      timer = setTimeout(check, POLL_MS);
    }

    check();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [donationId]);

  return (
    <div className="dn-result">
      {state === "checking" && (
        <>
          <div className="dn-spinner" />
          <h1>Confirming your payment...</h1>
          <p>This usually takes a few seconds. Please don't close this page.</p>
        </>
      )}

      {state === "success" && (
        <>
          <h1>Thank you!</h1>
          <p>
            Your ${Number(donation.amount).toLocaleString()} donation to{" "}
            <strong>{donation.campaign_title}</strong> went through.
          </p>
          <div className="dn-row">
            <Link to={`/campaigns/${donation.campaign}`} className="dn-btn">
              Back to campaign
            </Link>
            <Link to="/dashboard" className="dn-btn ghost">
              View my donations
            </Link>
          </div>
        </>
      )}

      {state === "failed" && (
        <>
          <h1>Payment didn't complete</h1>
          <p>You haven't been charged. You can try again from the campaign page.</p>
          <Link to="/campaigns" className="dn-btn">
            Browse campaigns
          </Link>
        </>
      )}

      {state === "slow" && (
        <>
          <h1>Still processing</h1>
          <p>
            Your payment is taking longer than usual to confirm. If you were
            charged, it will appear in your donation history shortly.
          </p>
          <Link to="/dashboard" className="dn-btn">
            Go to my dashboard
          </Link>
        </>
      )}

      {state === "error" && (
        <>
          <h1>We couldn't find that donation</h1>
          <Link to="/campaigns" className="dn-btn">
            Back to campaigns
          </Link>
        </>
      )}
    </div>
  );
}