import { COLORS } from "../../constants/colors.js";

export default function EnemyPanel({ enemyUnits, dispatch, setPlacingUnit, onDragStart }) {
  return (
    <div
      style={{
        width: 200,
        background: COLORS.panelBg,
        backdropFilter: "blur(12px)",
        borderLeft: `1px solid ${COLORS.redSolid}30`,
        borderRadius: "10px 0 0 10px",
        padding: "0 12px 16px 12px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div
        role="button"
        tabIndex={0}
        onMouseDown={onDragStart}
        style={{
          color: COLORS.redSolid,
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
        Enemies
      </div>
      {enemyUnits.map((unit) => (
        <div
          key={unit.id}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            opacity: unit.inTray ? 1 : 0.3,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              border: `2px solid ${unit.inTray ? COLORS.redSolid : "#444"}`,
              background: unit.inTray ? "rgba(255,68,68,0.15)" : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: unit.inTray ? "pointer" : "default",
              transition: "all 0.2s",
            }}
            onClick={() => {
              if (!unit.inTray) return;
              setPlacingUnit({
                ...unit,
                isPlayer: false,
                snapCell: null,
                facing: 0,
                origGridPos: null,
                origFacing: 0,
              });
            }}
          >
            <span style={{ color: COLORS.redSolid, fontSize: 28 }}>☠</span>
          </div>
          <span style={{ color: "#94a3b8", fontSize: 12, fontFamily: "monospace" }}>{unit.label}</span>
        </div>
      ))}
    </div>
  );
}
