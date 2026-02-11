import { useState } from "react";
import { COLORS, PIECE_COLORS } from "../../constants/colors.js";
import { BASE_SHAPES } from "../../constants/gameConstants.js";
import ShapeThumbnail from "./ShapeThumbnail.jsx";

const DEFAULT_COLOR_BUTTONS = [
  { key: "fighter", label: "Fighter", icon: "🛡", color: COLORS.fighter },
  { key: "mage",    label: "Mage",    icon: "🌀", color: COLORS.mage },
  { key: "rogue",   label: "Rogue",   icon: "🗡", color: COLORS.rogue },
  { key: "ranger",  label: "Ranger",  icon: "🏹", color: COLORS.ranger },
  { key: "enemy",   label: "Enemy",   icon: "☠",  color: COLORS.redSolid },
];

const BTN_H = 34;
const BTN_GAP = 6;

export default function PieceToolbar({ pieceColor, setPieceColor, setPlacingPiece, onDragStart }) {
  const shapes = ["I-2", "I-3", "I-4", "L-2", "L-3", "L-4", "Z-4"];

  const [btnOrder, setBtnOrder] = useState(DEFAULT_COLOR_BUTTONS);
  const [reordering, setReordering] = useState(false);
  const [newOrder, setNewOrder] = useState([]); // keys placed so far during reorder

  const spawnPiece = (shape) => {
    const offsets = [...BASE_SHAPES[shape]];
    setPlacingPiece({ shape, color: pieceColor, offsets, snapCells: null, snapAnchor: null });
  };

  const spawnItem = () => {
    setPlacingPiece({ shape: "item", color: "gray", offsets: [{ dr: 0, dc: 0 }], snapCells: null, snapAnchor: null });
  };

  const buttonBase = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid #ffffff15",
    borderRadius: 6,
    padding: "6px 10px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 8,
    transition: "all 0.15s",
    width: "100%",
  };

  // --- Normal mode: select color ---
  const handleColorClick = (btn) => {
    if (reordering) {
      // Add to new order if not already placed
      if (newOrder.includes(btn.key)) return;
      const updated = [...newOrder, btn.key];
      setNewOrder(updated);
      // If all buttons placed, finalize
      if (updated.length === btnOrder.length) {
        const mapped = updated.map((k) => btnOrder.find((b) => b.key === k));
        setBtnOrder(mapped);
        setReordering(false);
        setNewOrder([]);
      }
      return;
    }
    setPieceColor(btn.key);
  };

  const handleFinishReorder = () => {
    if (newOrder.length > 0) {
      // Place remaining buttons in their current relative order
      const remaining = btnOrder.filter((b) => !newOrder.includes(b.key));
      const placed = newOrder.map((k) => btnOrder.find((b) => b.key === k));
      setBtnOrder([...placed, ...remaining]);
    }
    setReordering(false);
    setNewOrder([]);
  };

  // Build the display list during reorder mode
  const displayButtons = (() => {
    if (!reordering) return btnOrder.map((b) => ({ ...b, placed: false }));
    const placed = newOrder.map((k) => ({ ...btnOrder.find((b) => b.key === k), placed: true }));
    const remaining = btnOrder.filter((b) => !newOrder.includes(b.key)).map((b) => ({ ...b, placed: false }));
    return [...placed, ...remaining];
  })();

  return (
    <div
      style={{
        width: 200,
        background: COLORS.panelBg,
        backdropFilter: "blur(12px)",
        borderLeft: "1px solid #ffffff15",
        borderRadius: "10px 0 0 10px",
        padding: "0 12px 16px 12px",
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <div
        role="button"
        tabIndex={0}
        onMouseDown={onDragStart}
        style={{
          color: "#94a3b8",
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 1.5,
          textTransform: "uppercase",
          fontFamily: "'Courier New', monospace",
          textAlign: "center",
          padding: "12px 0 8px",
          cursor: "grab",
          userSelect: "none",
        }}
        onKeyDown={(e) => e.key === "Enter" && onDragStart(e)}
      >
        Pieces
      </div>
      {shapes.map((shape) => (
        <button
          key={shape}
          onClick={() => { if (!reordering) spawnPiece(shape); }}
          title={shape}
          style={{ ...buttonBase, opacity: reordering ? 0.4 : 1, cursor: reordering ? "default" : "pointer" }}
          onMouseOver={(e) => { if (!reordering) e.currentTarget.style.background = "rgba(255,255,255,0.12)"; }}
          onMouseOut={(e) => { if (!reordering) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
        >
          <ShapeThumbnail shape={shape} color={pieceColor} />
          <span style={{ fontSize: 10, color: "#94a3b8", fontFamily: "monospace" }}>{shape}</span>
        </button>
      ))}
      <div style={{ height: 1, background: "#ffffff15", margin: "2px 0" }} />
      <button
        onClick={() => { if (!reordering) spawnItem(); }}
        style={{ ...buttonBase, opacity: reordering ? 0.4 : 1, cursor: reordering ? "default" : "pointer" }}
        onMouseOver={(e) => { if (!reordering) e.currentTarget.style.background = "rgba(255,255,255,0.12)"; }}
        onMouseOut={(e) => { if (!reordering) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
      >
        <span style={{ color: COLORS.item, fontSize: 16 }}>◆</span>
        <span style={{ fontSize: 10, color: "#94a3b8", fontFamily: "monospace" }}>Item</span>
      </button>
      <div style={{ height: 1, background: "#ffffff15", margin: "2px 0" }} />

      {/* === Color buttons === */}
      <div style={{ display: "flex", flexDirection: "column", gap: BTN_GAP }}>
        {displayButtons.map((btn) => {
          const isSelected = !reordering && pieceColor === btn.key;
          const isPlaced = reordering && btn.placed;
          const isUnplaced = reordering && !btn.placed;

          return (
            <button
              key={btn.key}
              onClick={() => handleColorClick(btn)}
              style={{
                ...buttonBase,
                height: BTN_H,
                padding: "0 10px",
                background: isSelected ? `${btn.color}25` : isPlaced ? `${btn.color}15` : "rgba(255,255,255,0.05)",
                border: isSelected ? `1px solid ${btn.color}b0` : isPlaced ? `1px solid ${btn.color}60` : "1px solid #ffffff15",
                opacity: isUnplaced ? 0.45 : 1,
                transition: "all 0.2s",
              }}
              onMouseOver={(e) => {
                if (!isSelected && !reordering) e.currentTarget.style.background = `${btn.color}15`;
                if (isUnplaced) e.currentTarget.style.opacity = "0.7";
              }}
              onMouseOut={(e) => {
                if (!isSelected && !reordering) e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                if (isUnplaced) e.currentTarget.style.opacity = "0.45";
              }}
            >
              <span style={{ fontSize: 18, lineHeight: 1, color: btn.key === "enemy" ? COLORS.redSolid : undefined }}>{btn.icon}</span>
              <span style={{
                fontSize: 12,
                fontWeight: 700,
                color: isSelected || isPlaced ? btn.color : COLORS.text,
                fontFamily: "monospace",
                textTransform: "uppercase",
              }}>
                {btn.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Reorder / Done button */}
      <button
        onClick={() => {
          if (reordering) {
            handleFinishReorder();
          } else {
            setReordering(true);
            setNewOrder([]);
          }
        }}
        style={{
          ...buttonBase,
          justifyContent: "center",
          padding: "4px 10px",
          background: reordering ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.03)",
          border: reordering ? "1px solid rgba(255,255,255,0.2)" : "1px solid #ffffff10",
        }}
        onMouseOver={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
        onMouseOut={(e) => (e.currentTarget.style.background = reordering ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.03)")}
      >
        <span style={{ fontSize: 10, color: reordering ? "#e2e8f0" : "#64748b", fontFamily: "monospace" }}>
          {reordering ? "✓ Done" : "↕ Reorder"}
        </span>
      </button>
    </div>
  );
}
