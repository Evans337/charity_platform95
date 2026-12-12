import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "donor",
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

    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      const data = err.response?.data;
      const message = data
        ? Object.values(data).flat().join(" ")
        : "Registration failed.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-side">
        <h2>
          Charity<span>Hub</span>
        </h2>
        <p>
          Join a community of donors, verified charities and volunteers.
          Every contribution is tracked and every campaign is checked.
        </p>
      </div>

      <div className="auth-panel">
        <form className="auth-card" onSubmit={handleSubmit}>
          <h1>Create your account</h1>
          <p className="auth-sub">It only takes a minute.</p>

          {error && <div className="auth-error">{error}</div>}

          <div className="auth-field">
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              required
              placeholder="Your full name"
              value={form.name}
              onChange={update("name")}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              placeholder="you@example.com"
              value={form.email}
              onChange={update("email")}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              placeholder="At least 6 characters"
              value={form.password}
              onChange={update("password")}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="role">Account type</label>
            <select id="role" value={form.role} onChange={update("role")}>
              <option value="donor">Donor</option>
              <option value="charity">Charity</option>
            </select>
          </div>

          <button className="auth-btn" type="submit" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </button>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}