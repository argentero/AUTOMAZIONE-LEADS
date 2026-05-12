import { useState } from "react";

const CATEGORIE = [
  "idraulico",
  "elettricista",
  "falegname",
  "imbianchino",
  "giardiniere",
  "geometra",
  "architetto",
  "avvocato",
  "commercialista",
  "dentista",
  "fisioterapista",
  "parrucchiere",
  "estetista",
  "ristorante",
  "pizzeria",
  "bar",
  "hotel",
  "palestra",
  "officina meccanica",
  "carrozzeria",
];

export default function SearchForm({ onSearch, loading }) {
  const [categoria, setCategoria] = useState("");
  const [categoriaCustom, setCategoriaCustom] = useState("");
  const [citta, setCitta] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const cat = categoria === "__custom__" ? categoriaCustom.trim() : categoria;
    if (!cat || !citta.trim()) return;
    onSearch({ categoria: cat, citta: citta.trim() });
  }

  const isValid = (categoria === "__custom__" ? categoriaCustom.trim() : categoria) && citta.trim();

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: 32 }}>
      <h1 style={{
        fontSize: 28,
        fontWeight: 800,
        letterSpacing: "-0.5px",
        marginBottom: 8,
        background: "linear-gradient(135deg, #f0f0f0, #888)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}>
        Cerca Lead Locali
      </h1>
      <p style={{ color: "#555", fontSize: 14, marginBottom: 28 }}>
        Seleziona categoria e città per trovare potenziali clienti da contattare
      </p>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
        {/* Categoria */}
        <div style={{ flex: "1 1 220px" }}>
          <label style={labelStyle}>Categoria professionale</label>
          <select
            value={categoria}
            onChange={e => setCategoria(e.target.value)}
            style={inputStyle}
            disabled={loading}
          >
            <option value="">Seleziona...</option>
            {CATEGORIE.map(c => (
              <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
            ))}
            <option value="__custom__">Altra categoria...</option>
          </select>
        </div>

        {/* Custom categoria */}
        {categoria === "__custom__" && (
          <div style={{ flex: "1 1 200px" }}>
            <label style={labelStyle}>Categoria personalizzata</label>
            <input
              type="text"
              placeholder="es. termoidraulico"
              value={categoriaCustom}
              onChange={e => setCategoriaCustom(e.target.value)}
              style={inputStyle}
              disabled={loading}
              autoFocus
            />
          </div>
        )}

        {/* Città */}
        <div style={{ flex: "1 1 200px" }}>
          <label style={labelStyle}>Città</label>
          <input
            type="text"
            placeholder="es. Torino"
            value={citta}
            onChange={e => setCitta(e.target.value)}
            style={inputStyle}
            disabled={loading}
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!isValid || loading}
          style={{
            ...btnStyle,
            opacity: (!isValid || loading) ? 0.5 : 1,
            cursor: (!isValid || loading) ? "not-allowed" : "pointer",
          }}
        >
          {loading ? (
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Spinner /> Ricerca in corso...
            </span>
          ) : (
            "Cerca lead →"
          )}
        </button>
      </div>
    </form>
  );
}

function Spinner() {
  return (
    <span style={{
      width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)",
      borderTop: "2px solid white", borderRadius: "50%",
      display: "inline-block",
      animation: "spin 0.7s linear infinite",
    }} />
  );
}

const labelStyle = {
  display: "block",
  fontSize: 12,
  color: "#666",
  marginBottom: 6,
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  fontWeight: 500,
};

const inputStyle = {
  width: "100%",
  background: "#111",
  border: "1px solid #222",
  borderRadius: 8,
  color: "#f0f0f0",
  padding: "10px 14px",
  fontSize: 14,
  outline: "none",
  transition: "border-color 0.15s",
  appearance: "none",
};

const btnStyle = {
  background: "linear-gradient(135deg, #e63946, #c1121f)",
  color: "white",
  border: "none",
  borderRadius: 8,
  padding: "10px 24px",
  fontSize: 14,
  fontWeight: 600,
  whiteSpace: "nowrap",
  height: 40,
  display: "flex",
  alignItems: "center",
};
