export default function ProgressBar({ value, max = 100 }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div style={{ width: "100%", background: "#eee", borderRadius: 999, overflow: "hidden", height: 12 }}>
      <div
        style={{
          width: `${pct}%`,
          height: "100%",
          background: "linear-gradient(90deg, #2e8b57, #34d399)",
          borderRadius: 999,
        }}
      />
    </div>
  );
}
