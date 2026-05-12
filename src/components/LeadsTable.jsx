import { useState } from "react";

const PRIORITY = {
  Alta:  { bg: "#fef2f2", text: "#dc2626", border: "#fecaca", dot: "#dc2626" },
  Media: { bg: "#fff7ed", text: "#ea580c", border: "#fed7aa", dot: "#ea580c" },
  Bassa: { bg: "#f8fafc", text: "#475569", border: "#cbd5e1", dot: "#94a3b8" },
};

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
  const getScore   = (l) => f(l, "lead_score", "Score", "score") ?? 0;

  const filtered = leads.filter(l => filter === "tutti" || getPriority(l).toLowerCase() === filter.toLowerCase());

  const sorted = [...filtered].sort((a, b) => {
    let va, vb;
    if (sortField === "lead_score") { va = getScore(a); vb = getScore(b); }
    else if (sortField === "rating") { va = f(a, "rating") ?? 0; vb = f(b, "rating") ?? 0; }
    else if (sortField === "lead_priority") {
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
    Alta:  leads.filter(l => getPriority(l) === "Alta").length,
    Media: leads.filter(l => getPriority(l) === "Media").length,
    Bassa: leads.filter(l => getPriority(l) === "Bassa").length,
  };

  return (
    <div style={{
      background: "rgba(255,255,255,0.96)",
      borderRadius: 20,
      overflow: "hidden",
      border: "1px solid rgba(255,255,255,0.3)",
    }}>
      {/* Stats header */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        borderBottom: "1px solid #e5e7eb",
      }}>
        <StatCard label="Totale lead"    value={counts.tutti} color="#0055FF" />
        <StatCard label="Alta priorità"  value={counts.Alta}  color="#dc2626" />
        <StatCard label="Media priorità" value={counts.Media} color="#ea580c" />
        <StatCard label="Bassa priorità" value={counts.Bassa} color="#64748b" />
      </div>

      {/* Toolbar */}
      <div style={{
        display: "flex",
        gap: 8,
        padding: "14px 20px",
        borderBottom: "1px solid #f1f5f9",
        flexWrap: "wrap",
        alignItems: "center",
        background: "#fafbff",
      }}>
        {["tutti", "Alta", "Media", "Bassa"].map(tab => {
          const colors = PRIORITY[tab] ?? {};
          const active = filter === tab;
          return (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              style={{
                padding: "5px 16px",
                borderRadius: 50,
                border: `1.5px solid ${active ? (colors.border ?? "#0055FF") : "#e2e8f0"}`,
                background: active ? (colors.bg ?? "#eff6ff") : "transparent",
                color: active ? (colors.text ?? "#0055FF") : "#94a3b8",
                fontSize: 12,
                fontWeight: active ? 700 : 500,
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)} ({counts[tab] ?? 0})
            </button>
          );
        })}
        <button
          onClick={() => exportCSV(sorted)}
          style={{
            marginLeft: "auto",
            padding: "5px 16px",
            borderRadius: 50,
            border: "1.5px solid #e2e8f0",
            background: "transparent",
            color: "#64748b",
            fontSize: 12,
            cursor: "pointer",
            fontWeight: 500,
          }}
        >
          ↓ Esporta CSV
        </button>
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e5e7eb" }}>
              {COLUMNS.map(col => (
                <th
                  key={col.key}
                  onClick={() => col.sortable && toggleSort(col.key)}
                  style={{
                    padding: "10px 16px",
                    textAlign: "left",
                    color: sortField === col.key ? "#0055FF" : "#94a3b8",
                    fontWeight: 600,
                    fontSize: 11,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    cursor: col.sortable ? "pointer" : "default",
                    whiteSpace: "nowrap",
                    userSelect: "none",
                  }}
                >
                  {col.label}
                  {col.sortable && sortField === col.key && (
                    <span style={{ marginLeft: 4 }}>{sortDir === "desc" ? "↓" : "↑"}</span>
                  )}
                </th>
              ))}
              <th style={{ padding: "10px 16px", color: "#94a3b8", fontSize: 11 }} />
            </tr>
          </thead>
          <tbody>
            {sorted.map((lead, i) => (
              <LeadRow
                key={f(lead, "place_id", "Place ID") ?? i}
                lead={lead}
                index={i}
                expanded={expanded === i}
                onToggle={() => setExpanded(expanded === i ? null : i)}
              />
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length + 1} style={{ padding: 48, textAlign: "center", color: "#cbd5e1" }}>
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

function LeadRow({ lead, index, expanded, onToggle }) {
  const priorita = f(lead, "lead_priority", "Priorità", "priorita") ?? "";
  const colors   = PRIORITY[priorita] ?? { bg: "#f8fafc", text: "#64748b", border: "#e2e8f0", dot: "#94a3b8" };
  const nome     = f(lead, "name", "Nome Attività", "nome") ?? "—";
  const citta    = f(lead, "city", "Città", "citta") ?? "";
  const phone    = f(lead, "phone", "Telefono") ?? "";
  const website  = f(lead, "website", "Sito Web", "sito_web") ?? "";
  const rating   = f(lead, "rating", "Rating");
  const reviews  = f(lead, "reviews_count", "user_ratings_total", "N. Recensioni", "recensioni") ?? 0;
  const score    = f(lead, "lead_score", "Score") ?? "—";
  const mapsUrl  = f(lead, "maps_url", "Google Maps URL", "google_maps_url") ?? "";

  return (
    <>
      <tr style={{
        borderBottom: "1px solid #f1f5f9",
        background: expanded ? "#f8faff" : "transparent",
        transition: "background 0.12s",
        animationDelay: `${index * 0.04}s`,
      }}
        className="fade-in-up"
        onMouseEnter={e => { if (!expanded) e.currentTarget.style.background = "#f8faff"; }}
        onMouseLeave={e => { if (!expanded) e.currentTarget.style.background = "transparent"; }}
      >
        {/* Nome */}
        <td style={{ padding: "13px 16px", maxWidth: 220 }}>
          <div style={{ fontWeight: 700, color: "#1e293b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: 2 }}>
            {nome}
          </div>
          <div style={{ color: "#94a3b8", fontSize: 11 }}>{citta}</div>
        </td>

        {/* Telefono */}
        <td style={{ padding: "13px 16px", whiteSpace: "nowrap" }}>
          {phone
            ? <a href={`tel:${phone}`} style={{ color: "#0055FF", textDecoration: "none", fontWeight: 500 }}>{phone}</a>
            : <span style={{ color: "#e2e8f0" }}>—</span>}
        </td>

        {/* Sito */}
        <td style={{ padding: "13px 16px", maxWidth: 180 }}>
          {website
            ? <a href={website} target="_blank" rel="noopener noreferrer"
                style={{ color: "#0055FF", fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", display: "block", whiteSpace: "nowrap", textDecoration: "none" }}>
                {website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
              </a>
            : <span style={{ color: "#dc2626", fontSize: 11, fontWeight: 600 }}>Nessun sito</span>}
        </td>

        {/* Rating */}
        <td style={{ padding: "13px 16px", textAlign: "center", whiteSpace: "nowrap" }}>
          {rating !== null && rating !== undefined
            ? <><span style={{ color: "#f59e0b" }}>★</span> <strong style={{ color: "#1e293b" }}>{rating}</strong> <span style={{ color: "#cbd5e1", fontSize: 11 }}>({reviews})</span></>
            : <span style={{ color: "#e2e8f0" }}>—</span>}
        </td>

        {/* Score */}
        <td style={{ padding: "13px 16px", textAlign: "center" }}>
          <span style={{ fontWeight: 800, fontSize: 20, color: "#0055FF" }}>{score}</span>
        </td>

        {/* Priorità */}
        <td style={{ padding: "13px 16px" }}>
          <span style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "4px 12px",
            borderRadius: 50,
            background: colors.bg,
            color: colors.text,
            border: `1.5px solid ${colors.border}`,
            fontSize: 11,
            fontWeight: 700,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: colors.dot, flexShrink: 0 }} />
            {priorita || "—"}
          </span>
        </td>

        {/* Maps */}
        <td style={{ padding: "13px 16px" }}>
          {mapsUrl
            ? <a href={mapsUrl} target="_blank" rel="noopener noreferrer"
                style={{ color: "#94a3b8", fontSize: 12, textDecoration: "none", fontWeight: 500 }}>↗ Maps</a>
            : <span style={{ color: "#e2e8f0" }}>—</span>}
        </td>

        {/* Expand */}
        <td style={{ padding: "13px 16px" }}>
          <button onClick={onToggle} style={{
            background: expanded ? "#eff6ff" : "transparent",
            border: `1.5px solid ${expanded ? "#bfdbfe" : "#e2e8f0"}`,
            color: expanded ? "#0055FF" : "#94a3b8",
            borderRadius: 8,
            padding: "4px 10px",
            cursor: "pointer",
            fontSize: 11,
            fontWeight: 600,
            transition: "all 0.15s",
          }}>
            {expanded ? "▲" : "▼"}
          </button>
        </td>
      </tr>

      {expanded && (
        <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
          <td colSpan={COLUMNS.length + 1} style={{ padding: "0 16px 20px", background: "#f8faff" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12, paddingTop: 16 }}>
              <Detail label="Indirizzo"      value={f(lead, "formatted_address", "Indirizzo", "address")} />
              <Detail label="Email"          value={f(lead, "email", "Email")} href={`mailto:${f(lead, "email", "Email")}`} />
              <Detail label="Stato attività" value={f(lead, "business_status", "Stato Attività")} />
              <Detail label="Note sito"      value={f(lead, "site_note", "Note Sito")} />
              <Detail label="Place ID"       value={f(lead, "place_id", "Place ID")} mono />
              <Detail label="Stato contatto" value={f(lead, "contact_status", "Stato Contatto")} />
              <Detail label="Data acquisizione" value={f(lead, "acquisition_date", "Data Acquisizione")} />
            </div>

            {f(lead, "opening_hours_text", "Orari") && (
              <div style={{ marginTop: 12 }}>
                <Detail label="Orari" value={f(lead, "opening_hours_text", "Orari")} multiline />
              </div>
            )}

            {f(lead, "score_breakdown", "Dettaglio Score") && (
              <div style={{ marginTop: 12, padding: "12px 16px", background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb" }}>
                <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 600 }}>Score breakdown</div>
                <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.8 }}>
                  {f(lead, "score_breakdown", "Dettaglio Score").split(" | ").map((item, i) => (
                    <span key={i} style={{ marginRight: 14 }}>· {item}</span>
                  ))}
                </div>
              </div>
            )}

            {f(lead, "suggested_message", "Messaggio Suggerito") && (
              <div style={{ marginTop: 12, padding: "12px 16px", background: "#f0fdf4", borderRadius: 10, border: "1px solid #bbf7d0" }}>
                <div style={{ fontSize: 11, color: "#16a34a", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 600 }}>Messaggio suggerito</div>
                <div style={{ fontSize: 13, color: "#166534", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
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
      padding: "20px 24px",
      borderRight: "1px solid #e5e7eb",
      background: "#fff",
    }}>
      <div style={{ fontSize: 32, fontWeight: 900, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4, textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 600 }}>{label}</div>
    </div>
  );
}

function Detail({ label, value, href, multiline, mono }) {
  if (!value) return null;
  return (
    <div>
      <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 600 }}>{label}</div>
      {href && value
        ? <a href={href} style={{ color: "#0055FF", fontSize: 13, textDecoration: "none" }}>{value}</a>
        : <div style={{
            fontSize: 13, color: "#475569",
            fontFamily: mono ? "monospace" : "inherit",
            whiteSpace: multiline ? "pre-wrap" : "nowrap",
            overflow: multiline ? "visible" : "hidden",
            textOverflow: "ellipsis",
          }}>{value}</div>}
    </div>
  );
}

const COLUMNS = [
  { key: "name",         label: "Nome",     sortable: false },
  { key: "phone",        label: "Telefono", sortable: false },
  { key: "website",      label: "Sito Web", sortable: false },
  { key: "rating",       label: "Rating",   sortable: true  },
  { key: "lead_score",   label: "Score",    sortable: true  },
  { key: "lead_priority",label: "Priorità", sortable: true  },
  { key: "maps",         label: "Maps",     sortable: false },
];

function exportCSV(leads) {
  if (!leads.length) return;
  const keys = Object.keys(leads[0]);
  const rows = [
    keys.join(";"),
    ...leads.map(l => keys.map(k => `"${String(l[k] ?? "").replace(/"/g, '""')}"`).join(";")),
  ];
  const blob = new Blob(["﻿" + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href = url;
  a.download = `leads_${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
