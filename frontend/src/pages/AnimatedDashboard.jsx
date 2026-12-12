import { useEffect, useState } from "react";
import api from "../api/client";          // <- your axios instance (adjust the path if yours differs)
import { useAuth } from "../context/AuthContext"; // <- must give you { user } with user.id and user.role
import useCountUp from "../hooks/useCountUp";
import "../styles/animated-dashboard.css";

const list = (res) => res.data.results ?? res.data;
const sum = (arr, key) => arr.reduce((s, x) => s + Number(x[key] || 0), 0);
const fmt = (v, format) =>
  (format === "money" ? "$" : "") + Math.round(v).toLocaleString();
const top = (entries, n = 6) =>
  entries.sort((a, b) => b.value - a.value).slice(0, n);

/* ---------- Data: one loader per role, all using endpoints you already have ---------- */

async function loadAdmin() {
  const [users, campaigns] = (await Promise.all([api.get("/users/"), api.get("/campaigns/")])).map(list);
  const raised = sum(campaigns, "raised_amount");
  const goal = sum(campaigns, "goal_amount");
  const roles = {};
  users.forEach((u) => (roles[u.role] = (roles[u.role] || 0) + 1));
  return {
    title: "System overview",
    stats: [
      { label: "Users", value: users.length },
      { label: "Campaigns", value: campaigns.length },
      { label: "Active campaigns", value: campaigns.filter((c) => c.status === "active").length },
      { label: "Total raised", value: raised, format: "money" },
    ],
    ring: { value: goal ? raised / goal : 0, label: "of all goals reached" },
    barsTitle: "Users by role",
    bars: top(Object.entries(roles).map(([label, value]) => ({ label, value }))),
  };
}

async function loadCharity(user) {
  const mine = list(await api.get("/campaigns/")).filter((c) => c.organization_id === user.id);
  const donations = (
    await Promise.all(
      mine.map((c) => api.get(`/campaigns/${c.id}/donations/`).then(list).catch(() => []))
    )
  ).flat();
  const raised = sum(mine, "raised_amount");
  const goal = sum(mine, "goal_amount");
  return {
    title: "Your impact",
    stats: [
      { label: "Campaigns", value: mine.length },
      { label: "Donations received", value: donations.length },
      { label: "Average donation", value: donations.length ? raised / donations.length : 0, format: "money" },
      { label: "Total raised", value: raised, format: "money" },
    ],
    ring: { value: goal ? raised / goal : 0, label: "of your goals reached" },
    barsTitle: "Raised per campaign",
    barsFormat: "money",
    bars: top(mine.map((c) => ({ label: c.title, value: Number(c.raised_amount) }))),
  };
}

async function loadDonor() {
  const all = list(await api.get("/donations/my-donations/"));
  const ok = all.filter((d) => d.status === "success");
  const byCampaign = {};
  ok.forEach((d) => (byCampaign[d.campaign_title] = (byCampaign[d.campaign_title] || 0) + Number(d.amount)));
  const total = sum(ok, "amount");
  return {
    title: "Your giving",
    stats: [
      { label: "Donations made", value: ok.length },
      { label: "Campaigns supported", value: Object.keys(byCampaign).length },
      { label: "Average gift", value: ok.length ? total / ok.length : 0, format: "money" },
      { label: "Total given", value: total, format: "money" },
    ],
    ring: all.length ? { value: ok.length / all.length, label: "of your donations completed" } : null,
    barsTitle: "Given per campaign",
    barsFormat: "money",
    bars: top(Object.entries(byCampaign).map(([label, value]) => ({ label, value }))),
  };
}

const LOADERS = { admin: loadAdmin, charity: loadCharity, donor: loadDonor, volunteer: loadDonor };

/* ---------- Animated pieces ---------- */

function StatCard({ stat, index }) {
  const value = useCountUp(stat.value);
  return (
    <div className="ad-card ad-rise" style={{ "--i": index }}>
      <span className="ad-label">{stat.label}</span>
      <span className="ad-number">{fmt(value, stat.format)}</span>
    </div>
  );
}

function useMounted() {
  // flips to true one frame after mount, so CSS transitions have a "from" state to animate from
  const [on, setOn] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return on;
}

function Ring({ ring, index }) {
  const on = useMounted();
  const pct = Math.max(0, Math.min(1, ring.value));
  const shown = useCountUp(pct * 100);
  const R = 52;
  const C = 2 * Math.PI * R;
  return (
    <div className="ad-card ad-rise ad-ring-card" style={{ "--i": index }}>
      <div className="ad-ring-wrap">
        <svg viewBox="0 0 120 120" role="img" aria-label={`${Math.round(pct * 100)} percent ${ring.label}`}>
          <circle className="ad-ring-track" cx="60" cy="60" r={R} transform="rotate(-90 60 60)" />
          <circle
            className="ad-ring-fill"
            cx="60" cy="60" r={R}
            transform="rotate(-90 60 60)"
            strokeDasharray={C}
            strokeDashoffset={on ? C * (1 - pct) : C}
          />
        </svg>
        <span className="ad-ring-center ad-number">{Math.round(shown)}%</span>
      </div>
      <span className="ad-label">{ring.label}</span>
    </div>
  );
}

function Bars({ title, bars, format, index }) {
  const on = useMounted();
  const max = Math.max(1, ...bars.map((b) => b.value));
  return (
    <div className="ad-card ad-rise ad-bars-card" style={{ "--i": index }}>
      <span className="ad-label">{title}</span>
      {bars.length === 0 && <p className="ad-empty">Nothing to chart yet.</p>}
      <ul className="ad-bars">
        {bars.map((b, i) => (
          <li key={b.label}>
            <span className="ad-bar-label" title={b.label}>{b.label}</span>
            <div className="ad-bar-track">
              <div
                className="ad-bar-fill"
                style={{ width: on ? `${(b.value / max) * 100}%` : "0%", transitionDelay: `${i * 90}ms` }}
              />
            </div>
            <span className="ad-bar-value">{fmt(b.value, format)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- The page ---------- */

export default function AnimatedDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setError("");
    (LOADERS[user.role] || loadDonor)(user)
      .then((d) => !cancelled && setData(d))
      .catch(() => !cancelled && setError("Could not load your dashboard data."));
    return () => { cancelled = true; };
  }, [user.id, user.role, reload]); // not `user` itself: its identity can change on every render

  return (
    <div className="ad container page">
      <div className="ad-head">
        <h1>{data?.title ?? "Dashboard"}</h1>
        <button type="button" className="ad-refresh" onClick={() => setReload((n) => n + 1)}>
          Refresh
        </button>
      </div>

      {error && <p className="ad-error">{error}</p>}

      {!data && !error && (
        <div className="ad-grid" aria-busy="true">
          {[0, 1, 2, 3].map((i) => <div key={i} className="ad-card ad-skeleton" />)}
        </div>
      )}

      {data && (
        <>
          <div className="ad-grid">
            {data.stats.map((s, i) => <StatCard key={s.label} stat={s} index={i} />)}
          </div>
          <div className="ad-row">
            {data.ring && <Ring ring={data.ring} index={4} />}
            <Bars title={data.barsTitle} bars={data.bars} format={data.barsFormat} index={5} />
          </div>
        </>
      )}
    </div>
  );
}
