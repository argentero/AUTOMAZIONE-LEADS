import { useState, useRef, useEffect } from "react";
import { COMUNI } from "../data/comuni.js";

const CATEGORIE = [
  "idraulico","elettricista","falegname","imbianchino","giardiniere",
  "geometra","architetto","avvocato","commercialista","dentista",
  "fisioterapista","parrucchiere","estetista","ristorante","pizzeria",
  "bar","hotel","palestra","officina meccanica","carrozzeria",
];

export default function SearchForm({ onSearch, loading }) {
  const [categoria, setCategoria] = useState("");
  const [categoriaCustom, setCategoriaCustom] = useState("");
  const [citta, setCitta] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSugg, setActiveSugg] = useState(-1);
  const cittaRef = useRef(null);
  const listRef = useRef(null);

  function handleCittaChange(e) {
    const val = e.target.value;
    setCitta(val);
    setActiveSugg(-1);
    if (val.length >= 2) {
      const lower = val.toLowerCase();
      const matches = COMUNI.filter(c => c.toLowerCase().startsWith(lower)).slice(0, 8);
      setSuggestions(matches);
      setShowSuggestions(matches.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }

  function handleCittaKeyDown(e) {
    if (!showSuggestions) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveSugg(i => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveSugg(i => Math.max(i - 1, -1));
    } else if (e.key === "Enter" && activeSugg >= 0) {
      e.preventDefault();
      selectSuggestion(suggestions[activeSugg]);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  }

  function selectSuggestion(name) {
    setCitta(name);
    setShowSuggestions(false);
    setSuggestions([]);
    setActiveSugg(-1);
  }

  useEffect(() => {
    function handleClick(e) {
      if (cittaRef.current && !cittaRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const cat = categoria === "__custom__" ? categoriaCustom.trim() : categoria;
    if (!cat || !citta.trim()) return;
    onSearch({ categoria: cat, citta: citta.trim() });
  }

  const cat = categoria === "__custom__" ? categoriaCustom.trim() : categoria;
  const isValid = cat && citta.trim();

  return (
    <form onSubmit={handleSubmit} style={{
      background: "rgba(255,255,255,0.12)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      border: "1px solid rgba(255,255,255,0.2)",
      borderRadius: 20,
      padding: "32px 36px",
      marginBottom: 24,
    }}>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "flex-end" }}>

        {/* Categoria */}
        <div style={{ flex: "1 1 230px" }}>
          <label style={labelStyle}>Categoria</label>
          <select
            value={categoria}
            onChange={e => setCategoria(e.target.value)}
            style={inputStyle}
            disabled={loading}
          >
            <option value="">Seleziona categoria...</option>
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

        {/* Città con autocomplete */}
        <div style={{ flex: "1 1 200px", position: "relative" }} ref={cittaRef}>
          <label style={labelStyle}>Città</label>
          <input
            type="text"
            placeholder="es. Torino"
            value={citta}
            onChange={handleCittaChange}
            onKeyDown={handleCittaKeyDown}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            style={inputStyle}
            disabled={loading}
            autoComplete="off"
          />
          {showSuggestions && (
            <div ref={listRef} style={{
              position: "absolute",
              top: "calc(100% + 6px)",
              left: 0,
              right: 0,
              background: "rgba(0,30,140,0.97)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: 12,
              overflow: "hidden",
              zIndex: 200,
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            }}>
              {suggestions.map((s, i) => (
                <div
                  key={s}
                  onMouseDown={() => selectSuggestion(s)}
                  style={{
                    padding: "10px 16px",
                    fontSize: 14,
                    cursor: "pointer",
                    background: i === activeSugg ? "rgba(255,255,255,0.15)" : "transparent",
                    color: "#fff",
                    borderBottom: i < suggestions.length - 1 ? "1px solid rgba(255,255,255,0.07)" : "none",
                    transition: "background 0.1s",
                  }}
                  onMouseEnter={e => { if (i !== activeSugg) e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
                  onMouseLeave={e => { if (i !== activeSugg) e.currentTarget.style.background = "transparent"; }}
                >
                  📍 {s}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!isValid || loading}
          style={{
            background: isValid && !loading
              ? "linear-gradient(135deg, #fff 0%, #d4e4ff 100%)"
              : "rgba(255,255,255,0.2)",
            color: isValid && !loading ? "#0033AA" : "rgba(255,255,255,0.5)",
            border: "none",
            borderRadius: 50,
            padding: "0 32px",
            height: 46,
            fontSize: 14,
            fontWeight: 700,
            whiteSpace: "nowrap",
            cursor: (!isValid || loading) ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            gap: 8,
            transition: "all 0.2s",
            flexShrink: 0,
          }}
        >
          {loading ? (
            <>
              <Spinner />
              Ricerca in corso...
            </>
          ) : (
            "Cerca lead →"
          )}
        </button>
      </div>

      {loading && (
        <p style={{ marginTop: 14, fontSize: 12, color: "rgba(255,255,255,0.5)", textAlign: "center" }}>
          Ricerca in corso... può richiedere 30–60 secondi
        </p>
      )}
    </form>
  );
}

function Spinner() {
  return (
    <span style={{
      width: 14, height: 14,
      border: "2px solid rgba(255,255,255,0.3)",
      borderTop: "2px solid rgba(255,255,255,0.8)",
      borderRadius: "50%",
      display: "inline-block",
      animation: "spin 0.7s linear infinite",
    }} />
  );
}

const labelStyle = {
  display: "block",
  fontSize: 11,
  color: "rgba(255,255,255,0.6)",
  marginBottom: 7,
  textTransform: "uppercase",
  letterSpacing: "0.6px",
  fontWeight: 600,
};

const inputStyle = {
  width: "100%",
  background: "rgba(255,255,255,0.10)",
  border: "1px solid rgba(255,255,255,0.2)",
  borderRadius: 12,
  color: "#fff",
  padding: "11px 16px",
  fontSize: 14,
  outline: "none",
  transition: "border-color 0.15s, background 0.15s",
  appearance: "none",
  WebkitAppearance: "none",
};
