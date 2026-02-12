import { useState } from "react";
import { COLORS } from "../../constants/colors.js";
import { CLASS_DATA } from "../../constants/gameConstants.js";
import { SET_ABILITY_SLOT } from "../../state/actionTypes.js";

export default function CharacterCard({ cls, unit, charges, dispatch, setPlacingUnit, placingUnit }) {
  const data = CLASS_DATA[cls];
  const [showTooltip, setShowTooltip] = useState(false);
  const slots = Array.isArray(charges) ? charges : [charges >= 1, charges >= 2];

  const handleToggleSlot = (slotIndex) => {
    dispatch({ type: SET_ABILITY_SLOT, cls, slotIndex });
  };

  const handleClickToken = (e) => {
    if (!unit.inTray) return;
    e.preventDefault();
    setPlacingUnit({
      ...unit,
      isPlayer: true,
      snapCell: null,
      facing: 0,
      origGridPos: null,
      origFacing: 0,
    });
  };

  return (
    <div
      style={{
        background: COLORS.cardBg,
        border: `1px solid ${data.color}40`,
        borderRadius: 10,
        padding: "12px 18px",
        width: 240,
        display: "flex",
        flexDirection: "column",
        gap: 4,
        backdropFilter: "blur(12px)",
        position: "relative",
        zIndex: showTooltip ? 50 : 1,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 28 }}>
        <span style={{ fontSize: 20, lineHeight: 1, position: "relative", top: data.iconOffset || 0 }}>{data.icon}</span>
        <span style={{ color: data.color, fontWeight: 700, fontSize: 15, letterSpacing: 1, textTransform: "uppercase", fontFamily: "'Courier New', monospace", lineHeight: 1.4 }}>{cls}</span>
      </div>
      <div style={{ color: "#94a3b8", fontSize: 11, fontFamily: "monospace", lineHeight: 1.3 }}>
        Move: {data.movement}
      </div>
      <div style={{ color: "#64748b", fontSize: 10, fontFamily: "monospace", lineHeight: 1.3, minHeight: 26 }}>
        {data.passive}: {data.passiveDesc}
      </div>
      <div style={{ borderTop: "1px solid #ffffff10", margin: "2px 0" }} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          minHeight: 36,
        }}
      >
        <span style={{ color: COLORS.text, fontSize: 12, fontWeight: 600, fontFamily: "monospace", lineHeight: 1.4, flex: 1 }}>{data.ability}</span>
        <div
          style={{ display: "flex", gap: 4, width: 64, flexShrink: 0, position: "relative" }}
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          {[0, 1].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleToggleSlot(i)}
              style={{
                width: 28,
                height: 28,
                minWidth: 28,
                minHeight: 28,
                flexShrink: 0,
                borderRadius: "50%",
                border: `1px solid ${data.color}50`,
                background: slots[i] ? `${data.color}20` : "transparent",
                color: slots[i] ? data.color : "#333",
                fontSize: 14,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s",
              }}
            >
              {data.abilityIcon}
            </button>
          ))}
          {showTooltip && (
            <div
              style={{
                position: "absolute",
                bottom: 36,
                left: "50%",
                transform: "translateX(-50%)",
                background: "#1a1e2e",
                border: "1px solid #334155",
                borderRadius: 6,
                padding: "8px 12px",
                fontSize: 11,
                color: "#cbd5e1",
                whiteSpace: "normal",
                width: 200,
                lineHeight: 1.5,
                zIndex: 9999,
                fontFamily: "monospace",
                boxShadow: "0 4px 16px rgba(0,0,0,0.5)",
                pointerEvents: "none",
              }}
            >
              {data.abilityDesc}
            </div>
          )}
        </div>
      </div>
      <div
        style={{
          width: 40,
          height: 40,
          minWidth: 40,
          minHeight: 40,
          flexShrink: 0,
          borderRadius: "50%",
          border: `2px dashed ${unit.inTray ? data.color + "60" : "#333"}`,
          margin: "4px auto 0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: unit.inTray ? "pointer" : "default",
          background: unit.inTray ? `${data.color}15` : "transparent",
          transition: "all 0.2s",
        }}
        onClick={unit.inTray ? handleClickToken : undefined}
      >
        {unit.inTray && (
          <span style={{ color: data.color, fontSize: 18 }}>{data.tokenIcon}</span>
        )}
      </div>
    </div>
  );
}
