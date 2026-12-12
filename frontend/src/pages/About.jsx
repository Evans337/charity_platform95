import { Link } from "react-router-dom";
import "./Pages.css";

const values = [
  { title: "Transparency", text: "Every donation is recorded from pending to success, and donors can see where their money goes.", color: "orange" },
  { title: "Verified charities", text: "Charities are checked before they raise funds, so your giving reaches real work.", color: "pink" },
  { title: "Community", text: "Donors, charities and volunteers work together to make lasting change.", color: "blue" },
];

export default function About() {
  return (
    <div className="pg-page">
      <div className="pg-header">
        <h1>About CharityHub</h1>
        <p>Giving you can trust.</p>
      </div>

      <div className="pg-body">
        <section className="pg-text">
          <h2>Our mission</h2>
          <p>
            CharityHub is a donation platform that makes giving simple and
            open. Charities start campaigns, donors give securely, and everyone
            can follow the progress from first donation to goal reached.
          </p>
        </section>

        <div className="pg-cards">
          {values.map((v) => (
            <div key={v.title} className={`pg-card ${v.color}`}>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </div>
          ))}
        </div>

        <div className="pg-cta">
          <h2>Ready to make a difference?</h2>
          <Link to="/campaigns" className="pg-btn">Browse campaigns</Link>
        </div>
      </div>
    </div>
  );
}