import { useState } from "react";
import "./Pages.css";

const CONTACT_EMAIL = "YOUR_EMAIL@example.com";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const subject = encodeURIComponent(`CharityHub message from ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\nFrom: ${form.name} (${form.email})`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  }

  return (
    <div className="pg-page">
      <div className="pg-header">
        <h1>Contact us</h1>
        <p>Questions or ideas? We would love to hear from you.</p>
      </div>

      <div className="pg-body pg-center">
        <form className="pg-form" onSubmit={handleSubmit}>
          <div className="pg-field">
            <label htmlFor="name">Your name</label>
            <input id="name" required value={form.name} onChange={update("name")} />
          </div>
          <div className="pg-field">
            <label htmlFor="email">Your email</label>
            <input id="email" type="email" required value={form.email} onChange={update("email")} />
          </div>
          <div className="pg-field">
            <label htmlFor="message">Message</label>
            <textarea id="message" rows="6" required value={form.message} onChange={update("message")} />
          </div>
          <button className="pg-btn solid" type="submit">Send message</button>
        </form>
      </div>
    </div>
  );
}