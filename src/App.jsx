import { useState } from "react";
import SearchForm from "./components/SearchForm.jsx";
import LeadsTable from "./components/LeadsTable.jsx";
import StatusBar from "./components/StatusBar.jsx";

const WEBHOOK_URL = "https://n8n.srv1609912.hstgr.cloud/webhook/sky-angels-search";

export default function App() {
  const [leads, setLeads] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const [lastSearch, setLastSearch] = useState(null);

  async function handleSearch({ categoria, citta }) {
    setStatus("loading");
    setError(null);
    setLeads([]);
    setLastSearch({ categoria, citta });

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 120_000);

      let res;
      try {
        res = await fetch(WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ keyword: categoria, city: citta }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeout);
      }

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Webhook error ${res.status}: ${text}`);
      }

      const data = await res.json();
      const unwrapped = Array.isArray(data) ? data[0] : data;
      const list = unwrapped?.leads ?? unwrapped?.results ?? (Array.isArray(data) ? data : []);
      setLeads(list);
      setStatus("success");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header />
      <main style={{
        flex: 1,
        padding: "40px 24px 60px",
        maxWidth: 1300,
        margin: "0 auto",
        width: "100%",
      }}>
        <Hero />
        <SearchForm onSearch={handleSearch} loading={status === "loading"} />
        <StatusBar status={status} error={error} count={leads.length} search={lastSearch} />
        {leads.length > 0 && (
          <div className="fade-in-up" style={{ marginTop: 8 }}>
            <LeadsTable leads={leads} />
          </div>
        )}
      </main>
      <footer style={{
        textAlign: "center",
        padding: "20px 24px",
        fontSize: 12,
        color: "rgba(255,255,255,0.3)",
      }}>
        © 2025 Sky Angels · Lead Finder Dashboard
      </footer>
    </div>
  );
}

function Header() {
  return (
    <header style={{
      background: "rgba(0,0,80,0.35)",
      backdropFilter: "blur(12px)",
      WebkitBackdropFilter: "blur(12px)",
      borderBottom: "1px solid rgba(255,255,255,0.12)",
      padding: "0 32px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      height: 64,
      position: "sticky",
      top: 0,
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: "linear-gradient(135deg, #fff 0%, #c8d8ff 100%)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, flexShrink: 0,
        }}>
          ✦
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 15, letterSpacing: "-0.3px", color: "#fff" }}>Sky Angels</div>
          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", letterSpacing: "0.5px", textTransform: "uppercase" }}>Lead Finder</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ display: "flex", gap: 28, alignItems: "center" }}>
        {["Dashboard", "Leads", "Impostazioni"].map(item => (
          <span key={item} style={{
            fontSize: 13, color: "rgba(255,255,255,0.6)",
            cursor: "pointer", transition: "color 0.15s",
            fontWeight: 500,
          }}
            onMouseEnter={e => e.target.style.color = "#fff"}
            onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.6)"}
          >
            {item}
          </span>
        ))}
        <a
          href="https://skyangels.it"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            background: "rgba(255,255,255,0.15)",
            border: "1px solid rgba(255,255,255,0.25)",
            color: "#fff",
            borderRadius: 50,
            padding: "7px 18px",
            fontSize: 13,
            fontWeight: 600,
            textDecoration: "none",
            transition: "background 0.15s",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.25)"}
          onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.15)"}
        >
          Sito web ↗
        </a>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <div style={{ textAlign: "center", marginBottom: 48, paddingTop: 20 }}>
      <h1 style={{
        fontSize: "clamp(32px, 5vw, 52px)",
        fontWeight: 900,
        letterSpacing: "-1.5px",
        lineHeight: 1.1,
        color: "#fff",
        marginBottom: 16,
      }}>
        Trova nuovi clienti<br />
        <span style={{ color: "rgba(255,255,255,0.65)" }}>in pochi secondi</span>
      </h1>
      <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 16, maxWidth: 460, margin: "0 auto" }}>
        Seleziona categoria e città — il motore cerca attività locali, analizza il potenziale e le classifica per priorità.
      </p>
    </div>
  );
}
