import { useState } from "react";
import { COLORS } from "../../constants/colors.js";

export default function BoardSizeModal({ onSelect }) {
  const [custom, setCustom] = useState({ cols: 24, rows: 24 });
  const presets = [
    { label: "24 × 24", cols: 24, rows: 24 },
    { label: "24 × 36", cols: 36, rows: 24 },
    { label: "30 × 30", cols: 30, rows: 30 },
    { label: "36 × 36", cols: 36, rows: 36 },
  ];

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <div
        style={{
          background: COLORS.cardBg,
          border: "1px solid #334155",
          borderRadius: 14,
          padding: "32px 40px",
          maxWidth: 420,
          width: "90%",
          backdropFilter: "blur(16px)",
        }}
      >
        <h2 style={{ color: COLORS.text, margin: "0 0 4px", fontSize: 20, fontFamily: "'Courier New', monospace", fontWeight: 700 }}>
          UNTITLED HEIST GAME
        </h2>
        <p style={{ color: "#64748b", fontSize: 12, fontFamily: "monospace", margin: "0 0 20px" }}>
          Board Prototype — Select grid size
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
          {presets.map((p) => (
            <button
              key={p.label}
              onClick={() => onSelect(p.cols, p.rows)}
              style={{
                background: "rgba(56,140,255,0.1)",
                border: "1px solid rgba(56,140,255,0.3)",
                borderRadius: 8,
                padding: "10px 18px",
                color: COLORS.blueSolid,
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "monospace",
                fontWeight: 600,
                transition: "all 0.15s",
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = "rgba(56,140,255,0.2)")}
              onMouseOut={(e) => (e.currentTarget.style.background = "rgba(56,140,255,0.1)")}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div style={{ borderTop: "1px solid #ffffff10", paddingTop: 12, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: "#64748b", fontSize: 11, fontFamily: "monospace" }}>Custom:</span>
          <input
            type="number"
            value={custom.cols}
            onChange={(e) => setCustom({ ...custom, cols: Math.max(4, Math.min(60, parseInt(e.target.value) || 4)) })}
            style={{
              width: 52,
              background: "#0f1119",
              border: "1px solid #334155",
              borderRadius: 4,
              color: COLORS.text,
              padding: "4px 8px",
              fontSize: 12,
              fontFamily: "monospace",
              textAlign: "center",
            }}
          />
          <span style={{ color: "#475569" }}>×</span>
          <input
            type="number"
            value={custom.rows}
            onChange={(e) => setCustom({ ...custom, rows: Math.max(4, Math.min(60, parseInt(e.target.value) || 4)) })}
            style={{
              width: 52,
              background: "#0f1119",
              border: "1px solid #334155",
              borderRadius: 4,
              color: COLORS.text,
              padding: "4px 8px",
              fontSize: 12,
              fontFamily: "monospace",
              textAlign: "center",
            }}
          />
          <button
            onClick={() => onSelect(custom.cols, custom.rows)}
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid #475569",
              borderRadius: 6,
              padding: "6px 14px",
              color: COLORS.text,
              cursor: "pointer",
              fontSize: 11,
              fontFamily: "monospace",
            }}
          >
            Go
          </button>
        </div>
        <div style={{ marginTop: 16, color: "#475569", fontSize: 10, fontFamily: "monospace", lineHeight: 1.6 }}>
          Controls: +/− = zoom · Arrows = pan · [ = rotate · ] = flip · Click to place/pick up · Right-click = cancel
        </div>
      </div>
    </div>
  );
}
