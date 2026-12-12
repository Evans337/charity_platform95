import { useState } from "react";
import { downloadFile } from "../api/client";

/**
 * CSV + Excel download buttons for any export endpoint.
 * Usage: <ExportButtons path="/donations/my-donations/export/" name="my-donations" />
 */
export default function ExportButtons({ path, name = "export", compact = false }) {
  const [busy, setBusy] = useState(null); // "csv" | "xlsx" | null
  const [error, setError] = useState("");

  async function handle(type) {
    setError("");
    setBusy(type);
    try {
      await downloadFile(path, { type }, `${name}.${type}`);
    } catch {
      setError("Download failed.");
    } finally {
      setBusy(null);
    }
  }

  const size = compact ? { padding: "0.3em 0.9em", fontSize: "0.8rem" } : {};

  return (
    <span className="btn-row" style={{ alignItems: "center" }}>
      <button type="button" className="btn btn-ghost" style={size} disabled={!!busy} onClick={() => handle("csv")}>
        {busy === "csv" ? "..." : "CSV"}
      </button>
      <button type="button" className="btn btn-ghost" style={size} disabled={!!busy} onClick={() => handle("xlsx")}>
        {busy === "xlsx" ? "..." : "Excel"}
      </button>
      {error && <span style={{ color: "var(--clay-dark)", fontSize: "0.8rem" }}>{error}</span>}
    </span>
  );
}