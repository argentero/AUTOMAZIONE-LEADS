export default function StatusBar({ status, error, count, search }) {
  if (status === "idle") return null;

  if (status === "loading") {
    return (
      <div className="fade-in" style={barStyle("rgba(255,255,255,0.10)", "rgba(255,255,255,0.2)")}>
        <PulsingDot />
        <span style={{ color: "rgba(255,255,255,0.85)", fontSize: 13 }}>
          Analisi <strong style={{ color: "#fff" }}>{search?.categoria}</strong>{" "}
          a <strong style={{ color: "#fff" }}>{search?.citta}</strong> in corso...
        </span>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="fade-in" style={barStyle("rgba(230,57,70,0.15)", "rgba(230,57,70,0.4)")}>
        <span style={{ color: "#ff8a92", fontSize: 13 }}>✗ Errore: {error}</span>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="fade-in" style={barStyle("rgba(16,185,129,0.12)", "rgba(16,185,129,0.35)")}>
        <span style={{ color: "#6ee7b7", fontSize: 13 }}>
          ✓ Trovati <strong style={{ color: "#fff" }}>{count}</strong> lead per{" "}
          <strong style={{ color: "#fff" }}>{search?.categoria}</strong> a{" "}
          <strong style={{ color: "#fff" }}>{search?.citta}</strong>
        </span>
      </div>
    );
  }
}

function PulsingDot() {
  return (
    <span style={{
      width: 8, height: 8, borderRadius: "50%",
      background: "rgba(255,255,255,0.8)",
      display: "inline-block",
      animation: "pulse 1s ease-in-out infinite",
      flexShrink: 0,
    }} />
  );
}

function barStyle(bg, border) {
  return {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "12px 18px",
    borderRadius: 12,
    background: bg,
    border: `1px solid ${border}`,
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
    marginBottom: 24,
    fontSize: 13,
  };
}
