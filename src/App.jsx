import { useState } from "react";
import SearchForm from "./components/SearchForm.jsx";
import LeadsTable from "./components/LeadsTable.jsx";
import StatusBar from "./components/StatusBar.jsx";

const WEBHOOK_URL = "https://n8n.srv1609912.hstgr.cloud/webhook/sky-angels-search";

export default function App() {
  const [leads, setLeads] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [error, setError] = useState(null);
  const [lastSearch, setLastSearch] = useState(null);

  async function handleSearch({ categoria, citta }) {
    setStatus("loading");
    setError(null);
    setLeads([]);
    setLastSearch({ categoria, citta });

    try {
      const res = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoria, citta }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Webhook error ${res.status}: ${text}`);
      }

      const data = await res.json();
      // n8n può wrappare la risposta in array o restituire direttamente l'oggetto Python API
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
      <main style={{ flex: 1, padding: "32px 24px", maxWidth: 1400, margin: "0 auto", width: "100%" }}>
        <SearchForm onSearch={handleSearch} loading={status === "loading"} />
        <StatusBar status={status} error={error} count={leads.length} search={lastSearch} />
        {leads.length > 0 && <LeadsTable leads={leads} />}
      </main>
    </div>
  );
}

function Header() {
  return (
    <header style={{
      borderBottom: "1px solid #1a1a1a",
      padding: "18px 24px",
      display: "flex",
      alignItems: "center",
      gap: 12,
      background: "#0a0a0a",
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 8,
        background: "linear-gradient(135deg, #e63946, #c1121f)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 18, flexShrink: 0,
      }}>
        ✦
      </div>
      <div>
        <div style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.3px" }}>Sky Angels</div>
        <div style={{ fontSize: 12, color: "#555", marginTop: 1 }}>Lead Finder</div>
      </div>
    </header>
  );
}
