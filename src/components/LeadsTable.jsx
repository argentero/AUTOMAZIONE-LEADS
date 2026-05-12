import { useState } from "react";

const PRIORITY_COLORS = {
  Alta: { bg: "#1a0808", text: "#e63946", border: "#3a1010" },
  Media: { bg: "#1a1208", text: "#f4a261", border: "#3a2810" },
  Bassa: { bg: "#08101a", text: "#4cc9f0", border: "#102030" },
};

// Helper: legge un campo con fallback snake_case / italiano
function f(lead, ...keys) {
  for (const k of keys) {
    if (lead[k] !== undefined && lead[k] !== null && lead[k] !== "") return lead[k];
  }
  return null;
}

export default function LeadsTable({ leads }) {
  const [filter, setFilter] = useState("tutti");
  const [sortField, setSortField] = useState("lead_score");
  const [sortDir, setSortDir] = useState("desc");
  const [expanded, setExpanded] = useState(null);

  const getPriority = (l) => f(l, "lead_priority", "Priorità", "priorita", "priority") ?? "";
  const getScore = (l) => f(l, "lead_score", "Score", "score") ?? 0;

  const filtered = leads.filter(l => {
    if (filter === "tutti") return true;
    return getPriority(l).toLowerCase() === filter.toLowerCase();
  });

  const sorted = [...filtered].sort((a, b) => {
    let va, vb;
    if (sortField === "lead_score") { va = getScore(a); vb = getScore(b); }
    else if (sortField === "rating") {
      va = f(a, "rating") ?? 0; vb = f(b, "rating") ?? 0;
    } else if (sortField === "lead_priority") {
      const order = { Alta: 3, Media: 2, Bassa: 1 };
      va = order[getPriority(a)] ?? 0; vb = order[getPriority(b)] ?? 0;
    } else { va = 0; vb = 0; }
    return sortDir === "desc" ? vb - va : va - vb;
  });

  function toggleSort(field) {
    if (sortField === field) setSortDir(d => d === "desc" ? "asc" : "desc");
    else { setSortField(field); setSortDir("desc"); }
  }

  const counts = {
    tutti: leads.length,
    Alta: leads.filter(l => getPriority(l) === "Alta").length,
    Media: leads.filter(l => getPriority(l) === "Media").length,
    Bassa: leads.filter(l => getPriority(l) === "Bassa").length,
  };

  return (
    <div>
      {/* Stats bar */}
      <div style={{ display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
        <StatCard label="Totale lead" value={leads.length} color="#888" />
        <StatCard label="Alta priorità" value={counts.Alta} color="#e63946" />
        <StatCard label="Media priorità" value={counts.Media} color="#f4a261" />
        <StatCard label="Bassa priorità" value={counts.Bassa} color="#4cc9f0" />
      </div>

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        {["tutti", "Alta", "Media", "Bassa"].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: "6px 16px", borderRadius: 20,
              border: `1px solid ${filter === f ? (PRIORITY_COLORS[f]?.border ?? "#333") : "#222"}`,
              background: filter === f ? (PRIORITY_COLORS[f]?.bg ?? "#1a1a1a") : "transparent",
              color: filter === f ? (PRIORITY_COLORS[f]?.text ?? "#f0f0f0") : "#555",
              fontSize: 13, cursor: "pointer",
              fontWeight: filter === f ? 600 : 400,
            }}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)} ({counts[f] ?? 0})
          </button>
        ))}
        <button
          onClick={() => exportCSV(sorted)}
          style={{
            marginLeft: "auto", padding: "6px 16px", borderRadius: 20,
            border: "1px solid #333", background: "transparent",
            color: "#666", fontSize: 13, cursor: "pointer",
          }}
        >
          ↓ Esporta CSV
        </button>
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto", borderRadius: 10, border: "1px solid #1a1a1a" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#0f0f0f", borderBottom: "1px solid #1a1a1a" }}>
              {COLUMNS.map(col => (
                <th
                  key={col.key}
                  onClick={() => col.sortable && toggleSort(col.key)}
                  style={{
                    padding: "10px 14px", textAlign: "left",
                    color: sortField === col.key ? "#e63946" : "#444",
                    fontWeight: 500, fontSize: 11,
                    textTransform: "uppercase", letterSpacing: "0.5px",
                    cursor: col.sortable ? "pointer" : "default",
                    whiteSpace: "nowrap", userSelect: "none",
                  }}
                >
                  {col.label}
                  {col.sortable && sortField === col.key && (
                    <span style={{ marginLeft: 4 }}>{sortDir === "desc" ? "↓" : "↑"}</span>
                  )}
                </th>
              ))}
              <th style={{ padding: "10px 14px", color: "#333", fontSize: 11 }}></th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((lead, i) => (
              <LeadRow
                key={f(lead, "place_id", "Place ID") ?? i}
                lead={lead}
                expanded={expanded === i}
                onToggle={() => setExpanded(expanded === i ? null : i)}
              />
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length + 1} style={{ padding: 40, textAlign: "center", color: "#333" }}>
                  Nessun lead per questo filtro
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function LeadRow({ lead, expanded, onToggle }) {
  const priorita = f(lead, "lead_priority", "Priorità", "priorita") ?? "";
  const colors = PRIORITY_COLORS[priorita] ?? { bg: "transparent", text: "#888", border: "#222" };
  const nome = f(lead, "name", "Nome Attività", "nome") ?? "—";
  const citta = f(lead, "city", "Città", "citta") ?? "";
  const phone = f(lead, "phone", "Telefono") ?? "";
  const website = f(lead, "website", "Sito Web", "sito_web") ?? "";
  const rating = f(lead, "rating", "Rating");
  const reviews = f(lead, "reviews_count", "user_ratings_total", "N. Recensioni", "recensioni") ?? 0;
  const score = f(lead, "lead_score", "Score") ?? "—";
  const mapsUrl = f(lead, "maps_url", "Google Maps URL", "google_maps_url") ?? "";

  return (
    <>
      <tr
        style={{ borderBottom: "1px solid #111", background: expanded ? "#0f0f0f" : "transparent" }}
        onMouseEnter={e => { if (!expanded) e.currentTarget.style.background = "#0d0d0d"; }}
        onMouseLeave={e => { if (!expanded) e.currentTarget.style.background = "transparent"; }}
      >
        {/* Nome */}
        <td style={{ padding: "12px 14px", maxWidth: 220 }}>
          <div style={{ fontWeight: 600, color: "#e8e8e8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: 2 }}>
            {nome}
          </div>
          <div style={{ color: "#444", fontSize: 11 }}>{citta}</div>
        </td>

        {/* Telefono */}
        <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
          {phone
            ? <a href={`tel:${phone}`} style={{ color: "#06d6a0", textDecoration: "none" }}>{phone}</a>
            : <span style={{ color: "#2a2a2a" }}>—</span>}
        </td>

        {/* Sito */}
        <td style={{ padding: "12px 14px", maxWidth: 180 }}>
          {website
            ? <a href={website} target="_blank" rel="noopener noreferrer"
                style={{ color: "#4cc9f0", fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", display: "block", whiteSpace: "nowrap" }}>
                {website.replace(/^https?:\/\//, "")}
              </a>
            : <span style={{ color: "#e63946", fontSize: 11, fontWeight: 600 }}>Nessun sito</span>}
        </td>

        {/* Rating */}
        <td style={{ padding: "12px 14px", textAlign: "center", whiteSpace: "nowrap" }}>
          {rating !== null && rating !== undefined
            ? <><span style={{ color: "#f4a261" }}>★</span> <strong>{rating}</strong> <span style={{ color: "#333", fontSize: 11 }}>({reviews})</span></>
            : <span style={{ color: "#2a2a2a" }}>—</span>}
        </td>

        {/* Score */}
        <td style={{ padding: "12px 14px", textAlign: "center" }}>
          <span style={{ fontWeight: 700, fontSize: 18, color: "#f0f0f0" }}>{score}</span>
        </td>

        {/* Priorità */}
        <td style={{ padding: "12px 14px" }}>
          <span style={{
            display: "inline-block", padding: "3px 10px", borderRadius: 20,
            background: colors.bg, color: colors.text, border: `1px solid ${colors.border}`,
            fontSize: 11, fontWeight: 600,
          }}>
            {priorita || "—"}
          </span>
        </td>

        {/* Maps */}
        <td style={{ padding: "12px 14px" }}>
          {mapsUrl
            ? <a href={mapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#444", fontSize: 12 }}>↗ Maps</a>
            : <span style={{ color: "#2a2a2a" }}>—</span>}
        </td>

        {/* Expand */}
        <td style={{ padding: "12px 14px" }}>
          <button onClick={onToggle} style={{
            background: "transparent", border: "1px solid #222",
            color: expanded ? "#e63946" : "#444",
            borderRadius: 6, padding: "4px 10px", cursor: "pointer", fontSize: 12,
          }}>
            {expanded ? "▲" : "▼"}
          </button>
        </td>
      </tr>

      {/* Expanded detail */}
      {expanded && (
        <tr style={{ borderBottom: "1px solid #1a1a1a" }}>
          <td colSpan={COLUMNS.length + 1} style={{ padding: "0 14px 16px", background: "#0a0a0a" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12, paddingTop: 16 }}>
              <Detail label="Indirizzo" value={f(lead, "formatted_address", "Indirizzo", "address")} />
              <Detail label="Email" value={f(lead, "email", "Email")} href={`mailto:${f(lead, "email", "Email")}`} />
              <Detail label="Stato attività" value={f(lead, "business_status", "Stato Attività")} />
              <Detail label="Note sito" value={f(lead, "site_note", "Note Sito")} />
              <Detail label="Place ID" value={f(lead, "place_id", "Place ID")} mono />
              <Detail label="Stato contatto" value={f(lead, "contact_status", "Stato Contatto")} />
              <Detail label="Data acquisizione" value={f(lead, "acquisition_date", "Data Acquisizione")} />
            </div>

            {/* Orari */}
            {f(lead, "opening_hours_text", "Orari") && (
              <div style={{ marginTop: 12 }}>
                <Detail label="Orari" value={f(lead, "opening_hours_text", "Orari")} multiline />
              </div>
            )}

            {/* Score breakdown */}
            {f(lead, "score_breakdown", "Dettaglio Score") && (
              <div style={{ marginTop: 12, padding: "10px 14px", background: "#111", borderRadius: 8, border: "1px solid #1a1a1a" }}>
                <div style={{ fontSize: 11, color: "#444", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>Score breakdown</div>
                <div style={{ fontSize: 12, color: "#777", lineHeight: 1.7 }}>
                  {f(lead, "score_breakdown", "Dettaglio Score").split(" | ").map((item, i) => (
                    <span key={i} style={{ marginRight: 10 }}>· {item}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Messaggio suggerito */}
            {f(lead, "suggested_message", "Messaggio Suggerito") && (
              <div style={{ marginTop: 12, padding: "10px 14px", background: "#0d1a0d", borderRadius: 8, border: "1px solid #1a2a1a" }}>
                <div style={{ fontSize: 11, color: "#06d6a0", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>Messaggio suggerito</div>
                <div style={{ fontSize: 13, color: "#7a9a7a", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
                  {f(lead, "suggested_message", "Messaggio Suggerito")}
                </div>
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div style={{
      padding: "12px 20px", borderRadius: 8, border: "1px solid #1a1a1a",
      background: "#0d0d0d", minWidth: 120,
    }}>
      <div style={{ fontSize: 24, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 11, color: "#444", marginTop: 2, textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</div>
    </div>
  );
}

function Detail({ label, value, href, multiline, mono }) {
  if (!value) return null;
  return (
    <div>
      <div style={{ fontSize: 11, color: "#444", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</div>
      {href && value
        ? <a href={href} style={{ color: "#4cc9f0", fontSize: 13, textDecoration: "none" }}>{value}</a>
        : <div style={{
            fontSize: 13, color: "#888",
            fontFamily: mono ? "monospace" : "inherit",
            whiteSpace: multiline ? "pre-wrap" : "nowrap",
            overflow: multiline ? "visible" : "hidden",
            textOverflow: "ellipsis",
          }}>{value}</div>}
    </div>
  );
}

const COLUMNS = [
  { key: "name", label: "Nome", sortable: false },
  { key: "phone", label: "Telefono", sortable: false },
  { key: "website", label: "Sito Web", sortable: false },
  { key: "rating", label: "Rating", sortable: true },
  { key: "lead_score", label: "Score", sortable: true },
  { key: "lead_priority", label: "Priorità", sortable: true },
  { key: "maps", label: "Maps", sortable: false },
];

function exportCSV(leads) {
  if (!leads.length) return;
  const keys = Object.keys(leads[0]);
  const rows = [
    keys.join(";"),
    ...leads.map(l => keys.map(k => `"${String(l[k] ?? "").replace(/"/g, '""')}"`).join(";")),
  ];
  const blob = new Blob(["﻿" + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `leads_${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
