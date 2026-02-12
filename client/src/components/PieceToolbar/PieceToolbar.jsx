import { COLORS, PIECE_COLORS } from "../../constants/colors.js";
import { BASE_SHAPES } from "../../constants/gameConstants.js";
import ShapeThumbnail from "./ShapeThumbnail.jsx";

const CLASS_BUTTONS = [
  { key: "rogue",   label: "Rogue",   icon: "🗡", color: COLORS.rogue },
  { key: "ranger",  label: "Ranger",  icon: "🏹", color: COLORS.ranger },
  { key: "mage",    label: "Mage",    icon: "🌀", color: COLORS.mage },
  { key: "fighter", label: "Fighter", icon: "🛡", color: COLORS.fighter },
];

const BTN_H = 34;
const BTN_GAP = 6;

export default function PieceToolbar({ pieceColor, setPieceColor, setPlacingPiece, onDragStart }) {
  const shapes = ["I-2", "I-3", "I-4", "L-2", "L-3", "L-4", "Z-4"];

  const spawnPiece = (shape) => {
    const offsets = [...BASE_SHAPES[shape]];
    setPlacingPiece({ shape, color: pieceColor, offsets, snapCells: null, snapAnchor: null });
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

      {/* === Shape buttons === */}
      {shapes.map((shape) => (
        <button
          key={shape}
          onClick={() => spawnPiece(shape)}
          title={shape}
          style={buttonBase}
          onMouseOver={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.12)"; }}
          onMouseOut={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
        >
          <ShapeThumbnail shape={shape} color={pieceColor} />
          <span style={{ fontSize: 10, color: "#94a3b8", fontFamily: "monospace" }}>{shape}</span>
        </button>
      ))}

      <div style={{ height: 1, background: "#ffffff15", margin: "2px 0" }} />

      {/* === Class color buttons (static order: Rogue, Ranger, Mage, Fighter) === */}
      <div style={{ display: "flex", flexDirection: "column", gap: BTN_GAP }}>
        {CLASS_BUTTONS.map((btn) => {
          const isSelected = pieceColor === btn.key;
          return (
            <button
              key={btn.key}
              onClick={() => setPieceColor(btn.key)}
              style={{
                ...buttonBase,
                height: BTN_H,
                padding: "0 10px",
                background: isSelected ? `${btn.color}25` : "rgba(255,255,255,0.05)",
                border: isSelected ? `1px solid ${btn.color}b0` : "1px solid #ffffff15",
              }}
              onMouseOver={(e) => {
                if (!isSelected) e.currentTarget.style.background = `${btn.color}15`;
              }}
              onMouseOut={(e) => {
                if (!isSelected) e.currentTarget.style.background = "rgba(255,255,255,0.05)";
              }}
            >
              <span style={{ fontSize: 18, lineHeight: 1 }}>{btn.icon}</span>
              <span style={{
                fontSize: 12,
                fontWeight: 700,
                color: isSelected ? btn.color : COLORS.text,
                fontFamily: "monospace",
                textTransform: "uppercase",
              }}>
                {btn.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* === Enemy button (standalone section) === */}
      <div style={{ height: 1, background: `${COLORS.redSolid}30`, margin: "2px 0" }} />
      <button
        onClick={() => setPieceColor("enemy")}
        style={{
          ...buttonBase,
          height: BTN_H,
          padding: "0 10px",
          background: pieceColor === "enemy" ? "rgba(255, 68, 68, 0.25)" : "rgba(255,255,255,0.05)",
          border: pieceColor === "enemy" ? `1px solid ${COLORS.redSolid}b0` : "1px solid #ffffff15",
        }}
        onMouseOver={(e) => {
          if (pieceColor !== "enemy") e.currentTarget.style.background = "rgba(255, 68, 68, 0.15)";
        }}
        onMouseOut={(e) => {
          if (pieceColor !== "enemy") e.currentTarget.style.background = "rgba(255,255,255,0.05)";
        }}
      >
        <span style={{ fontSize: 18, lineHeight: 1, color: COLORS.redSolid }}>☠</span>
        <span style={{
          fontSize: 12,
          fontWeight: 700,
          color: pieceColor === "enemy" ? COLORS.redSolid : COLORS.text,
          fontFamily: "monospace",
          textTransform: "uppercase",
        }}>
          Enemy
        </span>
      </button>
    </div>
  );
}
