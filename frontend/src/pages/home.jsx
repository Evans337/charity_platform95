import { Link } from "react-router-dom";
import "./Home.css";

const stats = [
  { label: "Where Most Needed", amount: "$3,701,109", color: "blue" },
  { label: "Emergency Response", amount: "$1,338,827", color: "dark" },
  { label: "Education First", amount: "$22,520", color: "orange" },
];

const tiles = [
  {
    key: "needed",
    color: "orange",
    image: "/images/tile1.jpg",
    title: "Where Most Needed",
    text: "Needs change constantly. Unrestricted gifts let charities respond to the most urgent work first, wherever it is.",
    button: "Donate where most needed",
    to: "/campaigns",
    align: "left",
  },
  {
    key: "emergency",
    color: "dark",
    image: "/images/tile2.jpg",
    title: "Emergency Response",
    text: "In times of crisis, emergency campaigns provide immediate support for the basic needs of families in hardship.",
    button: "Donate a hygiene kit ($150)",
    to: "/campaigns",
    align: "right",
    badge: "Verified charities",
  },
  {
    key: "food",
    color: "pink",
    image: "/images/tile3.jpg",
    title: "Feed Our World",
    text: "Food campaigns provide meals to families and help ease the burden of hunger in communities that need it most.",
    button: "Feed a family ($120)",
    to: "/campaigns",
    align: "right",
    badge: "Verified charities",
  },
  {
    key: "volunteer",
    color: "amber",
    image: "/images/tile4.jpg",
    title: "Volunteer",
    text: "Give your time. Join verified charities, pick a campaign near you and help deliver real change on the ground.",
    button: "Find volunteer work",
    to: "/register",
    align: "center",
  },
];

export default function Home() {
  return (
    <div className="home">
      <section className="stats">
        {stats.map((s) => (
          <div key={s.label} className={`stat stat-${s.color}`}>
            <p className="stat-label">{s.label}</p>
            <p className="stat-amount">{s.amount}</p>
            <Link to="/campaigns" className="stat-link">Donate</Link>
          </div>
        ))}
      </section>

      <section className="tiles">
        {tiles.map((t) => (
          <article
            key={t.key}
            className={`tile tile-${t.color} align-${t.align}`}
            style={{ backgroundImage: `url(${t.image})` }}
          >
            {t.badge && <span className="badge">{t.badge}</span>}
            <div className="tile-content">
              <h2>{t.title}</h2>
              <p>{t.text}</p>
              <Link to={t.to} className="learn">Learn more</Link>
              <Link to={t.to} className={`pill pill-${t.color}`}>{t.button}</Link>
            </div>
          </article>
        ))}
      </section>

      <section className="feature">
        <div className="feature-mark">
          Charity<span>Hub</span>
        </div>
        <div className="feature-text">
          <h2>Giving You Can Trust</h2>
          <h3>Every donation tracked, every charity verified</h3>
          <p>
            At CharityHub, every charity is checked by our team before it can
            raise funds. Every contribution is recorded from pending to
            success, and you receive a receipt and updates on the difference
            you made. Together we make sure your giving goes further.
          </p>
          <Link to="/register" className="pill pill-solid">Learn more</Link>
        </div>
      </section>

      
    

      
    </div>
  );
}