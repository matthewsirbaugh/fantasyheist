import { COLORS } from "../../constants/colors.js";

export default function HelpOverlay({ show, setShow }) {
  if (!show) return null;
  return (
    <div
      onClick={() => setShow(false)}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.8)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        cursor: "pointer",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: COLORS.cardBg,
          border: "1px solid #334155",
          borderRadius: 12,
          padding: "24px 32px",
          maxWidth: 460,
          fontFamily: "monospace",
          color: "#94a3b8",
          fontSize: 12,
          lineHeight: 2,
        }}
      >
        <h3 style={{ color: COLORS.text, margin: "0 0 12px", fontSize: 16 }}>Keyboard Shortcuts</h3>
        <div><strong style={{ color: COLORS.text }}>Scroll wheel</strong> — Rotate piece/unit while placing</div>
        <div><strong style={{ color: COLORS.text }}>Arrow keys</strong> — Pan camera (1 cell per press, hold to repeat)</div>
        <div><strong style={{ color: COLORS.text }}>+ / −</strong> — Zoom in / out (keys or buttons)</div>
        <div><strong style={{ color: COLORS.text }}>Middle-click drag</strong> — Pan camera</div>
        <div><strong style={{ color: COLORS.text }}>Left-click grid</strong> — Toggle wall</div>
        <div><strong style={{ color: COLORS.text }}>Left-click + drag</strong> — Paint walls</div>
        <div><strong style={{ color: COLORS.text }}>[</strong> — Rotate piece or unit while placing</div>
        <div><strong style={{ color: COLORS.text }}>]</strong> — Flip piece while placing</div>
        <div><strong style={{ color: COLORS.text }}>Right-click / Esc</strong> — Cancel placement</div>
        <div><strong style={{ color: COLORS.text }}>?</strong> — This help</div>
        <div style={{ marginTop: 8, color: "#475569" }}>
          Click unit tokens in cards/panel to pick up, click on map to place. Click units on the map to pick up and reposition.
        </div>
        <div style={{ marginTop: 4, color: "#475569" }}>
          Drag poly pieces off-map or to toolbar to destroy. Left-click ability icons to spend charges, right-click to restore.
        </div>
      </div>
    </div>
  );
}
