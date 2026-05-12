import { useState, useEffect } from "react";

// ─── Configurazione ────────────────────────────────────────────────────────
// Sostituisci con il tuo URL webhook n8n (Production URL, non Test URL)
const N8N_WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL || 
  "https://n8n.srv1609912.hstgr.cloud/webhook/sky-angels-search";

const CATEGORIE_PRESET = [
  "idraulico", "elettricista", "dentista", "parrucchiere",
  "ristorante", "geometra", "serramenti", "carrozzeria",
  "avvocato", "commercialista", "fisioterapista", "estetista",
];

// ─── Componenti UI ─────────────────────────────────────────────────────────

function PriorityBadge({ priority }) {
  const map = {
    "Alta":   { bg: "#ff3b3b22", color: "#ff3b3b", dot: "#ff3b3b", label: "ALTA" },
    "Media":  { bg: "#ff9f0a22", color: "#ff9f0a", dot: "#ff9f0a", label: "MEDIA" },
    "Bassa":  { bg: "#30d15822", color: "#30d158", dot: "#30d158", label: "BASSA" },
  };
  const s = map[priority] || map["Bassa"];
  return (
    <span style={{
      background: s.bg, color: s.color,
      border: `1px solid ${s.color}44`,
      borderRadius: "4px", padding: "2px 8px",
      fontSize: "10px", fontWeight: 700, letterSpacing: "0.08em",
      display: "inline-flex", alignItems: "center", gap: "5px",
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot }} />
      {s.label}
    </span>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div style={{
      background: "#0d0d0d", border: "1px solid #1e1e1e",
      borderRadius: "12px", padding: "20px 24px",
      display: "flex", flexDirection: "column", gap: "6px",
    }}>
      <span style={{ color: "#666", fontSize: "11px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" }}>{label}</span>
      <span style={{ color: color || "#fff", fontSize: "32px", fontWeight: 800, fontFamily: "'Space Mono', monospace" }}>{value}</span>
    </div>
  );
}

function LeadCard({ lead, index }) {
  const [expanded, setExpanded] = useState(false);
  const name = lead.name || "N/A";
  const phone = lead.phone || "—";
  const website = lead.website || "";
  const email = lead.email || "";
  const rating = lead.rating || "—";
  const reviews = lead.reviews_count || lead.user_ratings_total || 0;
  const score = lead.lead_score || 0;
  const priority = lead.lead_priority || "Bassa";
  const message = lead.suggested_message || "";
  const mapsUrl = lead.maps_url || "";
  const breakdown = lead.score_breakdown || "";

  return (
    <div style={{
      background: "#0a0a0a",
      border: "1px solid #1a1a1a",
      borderRadius: "12px",
      overflow: "hidden",
      transition: "border-color 0.2s",
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = "#333"}
      onMouseLeave={e => e.currentTarget.style.borderColor = "#1a1a1a"}
    >
      {/* Header */}
      <div style={{
        padding: "16px 20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        cursor: "pointer", gap: "12px",
      }} onClick={() => setExpanded(!expanded)}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1, minWidth: 0 }}>
          <span style={{
            width: 32, height: 32, borderRadius: "8px",
            background: "#111", border: "1px solid #222",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#666", fontSize: "12px", fontWeight: 700, flexShrink: 0,
            fontFamily: "'Space Mono', monospace",
          }}>{String(index + 1).padStart(2, "0")}</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ color: "#fff", fontWeight: 700, fontSize: "14px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</div>
            <div style={{ color: "#555", fontSize: "12px", marginTop: "2px" }}>{phone}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ color: "#888", fontSize: "11px" }}>Score</div>
            <div style={{ color: "#fff", fontWeight: 800, fontFamily: "'Space Mono', monospace" }}>{score}</div>
          </div>
          <PriorityBadge priority={priority} />
          <span style={{ color: "#444", fontSize: "18px", transform: expanded ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>⌄</span>
        </div>
      </div>

      {/* Expanded */}
      {expanded && (
        <div style={{ borderTop: "1px solid #1a1a1a", padding: "16px 20px", display: "flex", flexDirection: "column", gap: "12px" }}>
          
          {/* Info row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "8px" }}>
            {[
              { label: "Rating", value: rating ? `⭐ ${rating}/5` : "—" },
              { label: "Recensioni", value: reviews },
              { label: "Email", value: email || "—" },
              { label: "Sito", value: website ? "✓ Presente" : "✗ Assente" },
            ].map(({ label, value }) => (
              <div key={label} style={{ background: "#111", borderRadius: "8px", padding: "10px 12px" }}>
                <div style={{ color: "#555", fontSize: "10px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "4px" }}>{label}</div>
                <div style={{ color: "#ccc", fontSize: "13px", fontWeight: 500 }}>{String(value)}</div>
              </div>
            ))}
          </div>

          {/* Score breakdown */}
          {breakdown && (
            <div style={{ background: "#111", borderRadius: "8px", padding: "10px 12px" }}>
              <div style={{ color: "#555", fontSize: "10px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "4px" }}>Dettaglio Score</div>
              <div style={{ color: "#888", fontSize: "12px", lineHeight: 1.5 }}>{breakdown}</div>
            </div>
          )}

          {/* Messaggio */}
          {message && message !== "Lead a bassa priorità — messaggio non generato automaticamente" && (
            <div style={{ background: "#0d1117", border: "1px solid #1e2d3d", borderRadius: "8px", padding: "12px" }}>
              <div style={{ color: "#4a9eff", fontSize: "10px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "8px" }}>💬 Messaggio Suggerito</div>
              <div style={{ color: "#a0b4c8", fontSize: "12px", lineHeight: 1.7, whiteSpace: "pre-line" }}>{message}</div>
              <button onClick={() => navigator.clipboard.writeText(message)} style={{
                marginTop: "10px", background: "#1e3a5f", border: "none", borderRadius: "6px",
                color: "#4a9eff", padding: "6px 12px", fontSize: "11px", cursor: "pointer", fontWeight: 600,
              }}>📋 Copia messaggio</button>
            </div>
          )}

          {/* CTA buttons */}
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {mapsUrl && (
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" style={{
                background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px",
                color: "#ccc", padding: "8px 14px", fontSize: "12px", textDecoration: "none",
                fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "6px",
              }}>🗺️ Google Maps</a>
            )}
            {phone && (
              <a href={`tel:${phone}`} style={{
                background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px",
                color: "#ccc", padding: "8px 14px", fontSize: "12px", textDecoration: "none",
                fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "6px",
              }}>📞 Chiama</a>
            )}
            {website && (
              <a href={website} target="_blank" rel="noopener noreferrer" style={{
                background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px",
                color: "#ccc", padding: "8px 14px", fontSize: "12px", textDecoration: "none",
                fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "6px",
              }}>🌐 Sito Web</a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── App principale ────────────────────────────────────────────────────────

export default function App() {
  const [keyword, setKeyword] = useState("");
  const [city, setCity] = useState("Carmagnola");
  const [radius, setRadius] = useState(15);
  const [maxResults, setMaxResults] = useState(20);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("Tutti");
  const [search, setSearch] = useState("");
  const [elapsed, setElapsed] = useState(0);

  // Timer durante il caricamento
  useEffect(() => {
    let interval;
    if (loading) {
      const start = Date.now();
      interval = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
    } else {
      setElapsed(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleSearch = async () => {
    if (!keyword || !city) return;
    setLoading(true);
    setError("");
    setResult(null);
    setFilter("Tutti");
    setSearch("");

    try {
      const res = await fetch(N8N_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keyword: keyword.trim(),
          city: city.trim(),
          radius_km: radius,
          max_results: maxResults,
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(`Errore: ${err.message}. Verifica che il server API sia attivo e ngrok sia in esecuzione.`);
    } finally {
      setLoading(false);
    }
  };

  // Filtra e cerca i lead
  const leads = result?.leads || [];
  const filteredLeads = leads.filter(l => {
    const priorityMatch = filter === "Tutti" || l.lead_priority === filter;
    const searchMatch = !search || 
      l.name?.toLowerCase().includes(search.toLowerCase()) ||
      l.phone?.includes(search) ||
      l.address?.toLowerCase().includes(search.toLowerCase());
    return priorityMatch && searchMatch;
  });

  const stats = result?.stats || {};

  return (
    <div style={{
      minHeight: "100vh",
      background: "#050505",
      color: "#fff",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{
        borderBottom: "1px solid #111",
        padding: "20px 40px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: 36, height: 36, borderRadius: "10px",
            background: "linear-gradient(135deg, #4a9eff, #7c3aed)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "18px",
          }}>✦</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: "16px", letterSpacing: "-0.02em" }}>Sky Angels</div>
            <div style={{ color: "#555", fontSize: "11px", fontWeight: 500 }}>Lead Finder Dashboard</div>
          </div>
        </div>
        <div style={{ color: "#333", fontSize: "12px", fontFamily: "'Space Mono', monospace" }}>
          {new Date().toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" })}
        </div>
      </div>

      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 40px" }}>

        {/* Search form */}
        <div style={{
          background: "#0a0a0a", border: "1px solid #1a1a1a",
          borderRadius: "16px", padding: "28px",
          marginBottom: "32px",
        }}>
          <div style={{ marginBottom: "20px" }}>
            <div style={{ fontSize: "18px", fontWeight: 800, letterSpacing: "-0.02em" }}>Nuova ricerca</div>
            <div style={{ color: "#555", fontSize: "13px", marginTop: "4px" }}>Cerca attività locali da ottimizzare</div>
          </div>

          {/* Preset categorie */}
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
            {CATEGORIE_PRESET.map(cat => (
              <button key={cat} onClick={() => setKeyword(cat)} style={{
                background: keyword === cat ? "#4a9eff22" : "#111",
                border: `1px solid ${keyword === cat ? "#4a9eff66" : "#222"}`,
                borderRadius: "6px", color: keyword === cat ? "#4a9eff" : "#666",
                padding: "5px 12px", fontSize: "12px", cursor: "pointer",
                fontWeight: 600, transition: "all 0.15s",
              }}>{cat}</button>
            ))}
          </div>

          {/* Input row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto auto", gap: "12px", alignItems: "end" }}>
            <div>
              <label style={{ color: "#555", fontSize: "11px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>Categoria</label>
              <input
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
                placeholder="es. idraulico"
                onKeyDown={e => e.key === "Enter" && handleSearch()}
                style={{
                  width: "100%", background: "#111", border: "1px solid #222",
                  borderRadius: "8px", color: "#fff", padding: "10px 14px",
                  fontSize: "14px", outline: "none", boxSizing: "border-box",
                  fontFamily: "inherit",
                }}
              />
            </div>
            <div>
              <label style={{ color: "#555", fontSize: "11px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>Città</label>
              <input
                value={city}
                onChange={e => setCity(e.target.value)}
                placeholder="es. Carmagnola"
                onKeyDown={e => e.key === "Enter" && handleSearch()}
                style={{
                  width: "100%", background: "#111", border: "1px solid #222",
                  borderRadius: "8px", color: "#fff", padding: "10px 14px",
                  fontSize: "14px", outline: "none", boxSizing: "border-box",
                  fontFamily: "inherit",
                }}
              />
            </div>
            <div>
              <label style={{ color: "#555", fontSize: "11px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>Raggio (km)</label>
              <select value={radius} onChange={e => setRadius(Number(e.target.value))} style={{
                background: "#111", border: "1px solid #222", borderRadius: "8px",
                color: "#fff", padding: "10px 14px", fontSize: "14px", outline: "none",
                fontFamily: "inherit", cursor: "pointer",
              }}>
                {[5, 10, 15, 20, 30, 50].map(r => <option key={r} value={r}>{r} km</option>)}
              </select>
            </div>
            <button
              onClick={handleSearch}
              disabled={loading || !keyword || !city}
              style={{
                background: loading ? "#111" : "linear-gradient(135deg, #4a9eff, #7c3aed)",
                border: "none", borderRadius: "8px", color: "#fff",
                padding: "10px 24px", fontSize: "14px", fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                whiteSpace: "nowrap", opacity: loading || !keyword || !city ? 0.5 : 1,
                transition: "opacity 0.2s", fontFamily: "inherit",
              }}
            >
              {loading ? `⏳ ${elapsed}s...` : "🔍 Cerca"}
            </button>
          </div>

          {/* Loading state */}
          {loading && (
            <div style={{
              marginTop: "16px", background: "#0d1117", border: "1px solid #1e2d3d",
              borderRadius: "8px", padding: "12px 16px",
              color: "#4a9eff", fontSize: "13px", display: "flex", alignItems: "center", gap: "8px",
            }}>
              <span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>⟳</span>
              Ricerca in corso per <strong>{keyword}</strong> a <strong>{city}</strong>... ({elapsed}s)
              <span style={{ color: "#555", fontSize: "11px" }}>Può richiedere 30-60 secondi</span>
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={{
              marginTop: "16px", background: "#1a0a0a", border: "1px solid #ff3b3b44",
              borderRadius: "8px", padding: "12px 16px", color: "#ff3b3b", fontSize: "13px",
            }}>{error}</div>
          )}
        </div>

        {/* Results */}
        {result && (
          <>
            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "12px", marginBottom: "24px" }}>
              <StatCard label="Lead Totali" value={stats.processed || 0} />
              <StatCard label="Alta Priorità" value={stats.high_priority || 0} color="#ff3b3b" />
              <StatCard label="Media Priorità" value={stats.medium_priority || 0} color="#ff9f0a" />
              <StatCard label="Con Sito" value={stats.with_website || 0} color="#4a9eff" />
              <StatCard label="Con Email" value={stats.with_email || 0} color="#30d158" />
              <StatCard label="Tempo" value={`${stats.duration_seconds || 0}s`} color="#bf5af2" />
            </div>

            {/* Filtri e ricerca */}
            <div style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "16px", flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: "6px" }}>
                {["Tutti", "Alta", "Media", "Bassa"].map(f => (
                  <button key={f} onClick={() => setFilter(f)} style={{
                    background: filter === f ? "#fff" : "#111",
                    border: "1px solid #222", borderRadius: "6px",
                    color: filter === f ? "#000" : "#666",
                    padding: "6px 14px", fontSize: "12px", cursor: "pointer",
                    fontWeight: 700, transition: "all 0.15s", fontFamily: "inherit",
                  }}>{f}</button>
                ))}
              </div>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Cerca per nome, telefono..."
                style={{
                  background: "#111", border: "1px solid #222", borderRadius: "6px",
                  color: "#fff", padding: "6px 14px", fontSize: "12px", outline: "none",
                  fontFamily: "inherit", minWidth: "220px",
                }}
              />
              <span style={{ color: "#555", fontSize: "12px", marginLeft: "auto" }}>
                {filteredLeads.length} lead
              </span>
            </div>

            {/* Lead list */}
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {filteredLeads.length === 0 ? (
                <div style={{ color: "#555", textAlign: "center", padding: "40px", background: "#0a0a0a", borderRadius: "12px", border: "1px solid #1a1a1a" }}>
                  Nessun lead con i filtri selezionati
                </div>
              ) : (
                filteredLeads.map((lead, i) => (
                  <LeadCard key={lead.place_id || i} lead={lead} index={i} />
                ))
              )}
            </div>
          </>
        )}

        {/* Empty state */}
        {!result && !loading && (
          <div style={{
            textAlign: "center", padding: "80px 40px",
            border: "1px dashed #1a1a1a", borderRadius: "16px",
          }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>🔍</div>
            <div style={{ color: "#333", fontSize: "16px", fontWeight: 600 }}>Inizia una ricerca</div>
            <div style={{ color: "#444", fontSize: "13px", marginTop: "8px" }}>
              Seleziona una categoria e inserisci la città per trovare i tuoi prossimi clienti
            </div>
          </div>
        )}
      </div>

      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        input::placeholder { color: #444; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        select option { background: #111; }
      `}</style>
    </div>
  );
}
