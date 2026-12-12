import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="site-navbar">
      <Link to="/" className="site-brand">
        Charity<span>Hub</span>
      </Link>

      <nav className="site-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/campaigns">Campaigns</NavLink>

        {user ? (
          <>
            <NavLink to="/dashboard">Dashboard</NavLink>
            <button onClick={logout} className="site-logout">
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}

        <Link to="/campaigns" className="site-donate">Donate</Link>
      </nav>
    </header>
  );
}