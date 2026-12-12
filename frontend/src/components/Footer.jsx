import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <h3 className="footer-brand">
            Charity<span>Hub</span>
          </h3>
          <p>
            Connecting donors, verified charities and volunteers so every
            contribution reaches the people who need it most.
          </p>
        </div>

        <div>
          <h4>Explore</h4>
          <Link to="/">Home</Link>
          <Link to="/campaigns">Campaigns</Link>
          <Link to="/about">About us</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div>
          <h4>Get involved</h4>
          <Link to="/register">Create an account</Link>
          <Link to="/login">Log in</Link>
          <Link to="/campaigns">Donate now</Link>
        </div>
      </div>

      <p className="footer-copy">© 2026 CharityHub. Built with care.</p>
    </footer>
  );
}