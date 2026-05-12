export default function StatusBar({ status, error, count, search }) {
  if (status === "idle") return null;

  if (status === "loading") {
    return (
      <div style={barStyle("#1a1a1a", "#333")}>
        <PulsingDot color="#e63946" />
        <span style={{ color: "#999", fontSize: 13 }}>
          Interrogazione workflow n8n — ricerca <strong style={{ color: "#f0f0f0" }}>{search?.categoria}</strong> a <strong style={{ color: "#f0f0f0" }}>{search?.citta}</strong>...
        </span>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div style={barStyle("#1a0a0a", "#3a1a1a")}>
        <span style={{ color: "#e63946", fontSize: 13 }}>✗ Errore: {error}</span>
      </div>
    );
  }

  if (status === "success") {
    const alta = count; // sarà filtrato nella tabella
    return (
      <div style={barStyle("#0a1a0a", "#1a3a1a")}>
        <span style={{ color: "#06d6a0", fontSize: 13 }}>
          ✓ Trovati <strong>{count}</strong> lead per <strong>{search?.categoria}</strong> a <strong>{search?.citta}</strong>
        </span>
      </div>
    );
  }
}

function PulsingDot({ color }) {
  return (
    <span style={{
      width: 8, height: 8, borderRadius: "50%",
      background: color, display: "inline-block",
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
    padding: "10px 16px",
    borderRadius: 8,
    background: bg,
    border: `1px solid ${border}`,
    marginBottom: 24,
    fontSize: 13,
  };
}
