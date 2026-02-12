import { COLORS } from "../../constants/colors.js";

export default function TerrainPanel({
  wallPaintMode,
  setWallPaintMode,
  setPlacingPiece,
  onDragStart,
}) {
  const swatchSize = 32;
  const objSize = 28;

  const spawnDoorClosed = () => {
    setPlacingPiece({
      shape: "door-closed",
      color: "door",
      offsets: [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }],
      snapCells: null,
      snapAnchor: null,
    });
  };

  const spawnDoorOpen = () => {
    setPlacingPiece({
      shape: "door-open",
      color: "door",
      offsets: [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }],
      snapCells: null,
      snapAnchor: null,
    });
  };

  const spawnKey = () => {
    setPlacingPiece({
      shape: "key",
      color: "door",
      offsets: [{ dr: 0, dc: 0 }],
      snapCells: null,
      snapAnchor: null,
    });
  };

  const spawnLoot = () => {
    setPlacingPiece({
      shape: "item",
      color: "gray",
      offsets: [{ dr: 0, dc: 0 }],
      snapCells: null,
      snapAnchor: null,
    });
  };

  const swatchStyle = (isActive) => ({
    width: swatchSize,
    height: swatchSize,
    borderRadius: 4,
    cursor: "pointer",
    border: isActive ? "2px solid #fff" : "2px solid transparent",
    boxShadow: isActive ? "0 0 6px rgba(255,255,255,0.3)" : "none",
    transition: "all 0.15s",
    position: "relative",
    overflow: "hidden",
    flexShrink: 0,
  });

  const objStyle = {
    width: objSize,
    height: objSize,
    borderRadius: 4,
    cursor: "pointer",
    border: "1px solid #ffffff20",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(255,255,255,0.04)",
    transition: "all 0.15s",
    flexShrink: 0,
  };

  return (
    <div
      style={{
        background: COLORS.panelBg,
        backdropFilter: "blur(12px)",
        border: "1px solid #ffffff15",
        borderRadius: 10,
        padding: "6px 12px 8px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
      }}
    >
      {/* Drag handle — horizontal centered title */}
      <div
        role="button"
        tabIndex={0}
        onMouseDown={onDragStart}
        style={{
          color: "#64748b",
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: 1.5,
          textTransform: "uppercase",
          fontFamily: "'Courier New', monospace",
          cursor: "grab",
          userSelect: "none",
          textAlign: "center",
          width: "100%",
          padding: "0 0 2px",
        }}
        onKeyDown={(e) => e.key === "Enter" && onDragStart(e)}
      >
        Terrain
      </div>

      {/* Row of textures + divider + objects */}
      <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 10 }}>

      {/* === Paint textures === */}
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        {/* Wood swatch */}
        <div
          onClick={() => setWallPaintMode(wallPaintMode === "wood" ? null : "wood")}
          style={swatchStyle(wallPaintMode === "wood")}
          title="Wood texture (click to paint)"
        >
          <div style={{ position: "absolute", inset: 0, background: COLORS.wall, borderRadius: 2 }} />
          {[0.2, 0.4, 0.6, 0.8].map((y, i) => (
            <div key={i} style={{
              position: "absolute",
              left: 2, right: 2,
              top: `${y * 100}%`,
              height: 1,
              background: COLORS.wallGrain,
              opacity: 0.6,
            }} />
          ))}
          <div style={{ position: "absolute", inset: 0, borderTop: `2px solid ${COLORS.wallHighlight}`, borderRadius: 2 }} />
        </div>

        {/* Stone swatch */}
        <div
          onClick={() => setWallPaintMode(wallPaintMode === "stone" ? null : "stone")}
          style={swatchStyle(wallPaintMode === "stone")}
          title="Stone texture (click to paint)"
        >
          <div style={{ position: "absolute", inset: 0, background: COLORS.stone, borderRadius: 2 }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: "33%", height: 1, background: COLORS.stoneMortar }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: "66%", height: 1, background: COLORS.stoneMortar }} />
          <div style={{ position: "absolute", top: 0, bottom: "66%", left: "50%", width: 1, background: COLORS.stoneMortar }} />
          <div style={{ position: "absolute", top: "33%", bottom: "33%", left: "30%", width: 1, background: COLORS.stoneMortar }} />
          <div style={{ position: "absolute", top: "66%", bottom: 0, left: "60%", width: 1, background: COLORS.stoneMortar }} />
        </div>
      </div>

      {/* Vertical divider */}
      <div style={{ width: 1, height: 32, background: "#ffffff20", flexShrink: 0 }} />

      {/* === Placeable objects === */}
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        {/* Closed door mini */}
        <div
          onClick={spawnDoorClosed}
          style={objStyle}
          title="Closed door (click to place, [ to rotate)"
          onMouseOver={(e) => { e.currentTarget.style.borderColor = COLORS.doorGold + "80"; e.currentTarget.style.background = "rgba(255,215,0,0.08)"; }}
          onMouseOut={(e) => { e.currentTarget.style.borderColor = "#ffffff20"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
        >
          <svg width={24} height={12} viewBox="0 0 24 12">
            <rect x={0} y={1} width={6} height={10} fill={COLORS.doorBrown} rx={1} />
            <rect x={18} y={1} width={6} height={10} fill={COLORS.doorBrown} rx={1} />
            <rect x={5} y={3} width={14} height={6} fill={COLORS.doorGold} rx={1} />
          </svg>
        </div>

        {/* Open door mini */}
        <div
          onClick={spawnDoorOpen}
          style={objStyle}
          title="Open door (click to place, [ to rotate)"
          onMouseOver={(e) => { e.currentTarget.style.borderColor = COLORS.doorBrown + "80"; e.currentTarget.style.background = "rgba(139,105,20,0.08)"; }}
          onMouseOut={(e) => { e.currentTarget.style.borderColor = "#ffffff20"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
        >
          <svg width={24} height={12} viewBox="0 0 24 12">
            <rect x={0} y={1} width={6} height={10} fill={COLORS.doorBrown} rx={1} />
            <rect x={18} y={1} width={6} height={10} fill={COLORS.doorBrown} rx={1} />
          </svg>
        </div>

        {/* Key mini */}
        <div
          onClick={spawnKey}
          style={objStyle}
          title="Key (click to place)"
          onMouseOver={(e) => { e.currentTarget.style.borderColor = COLORS.doorGold + "80"; e.currentTarget.style.background = "rgba(255,215,0,0.08)"; }}
          onMouseOut={(e) => { e.currentTarget.style.borderColor = "#ffffff20"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
        >
          <svg width={18} height={24} viewBox="0 0 18 24">
            {/* Bow (outer ring) */}
            <circle cx={9} cy={6.5} r={5.5} fill={COLORS.doorGold} stroke={COLORS.doorBrownDark} strokeWidth={1.2} />
            {/* Bow inner hole */}
            <circle cx={9} cy={6.5} r={2.2} fill="rgba(8,10,15,0.9)" stroke={COLORS.doorBrownDark} strokeWidth={0.8} />
            {/* Bow highlight */}
            <path d="M 6.2 3.8 A 4 4 0 0 1 8.5 2.5" fill="none" stroke="rgba(255,255,220,0.5)" strokeWidth={1} strokeLinecap="round" />
            {/* Collar */}
            <rect x={6.5} y={11.2} width={5} height={1.5} fill={COLORS.doorGold} stroke={COLORS.doorBrownDark} strokeWidth={0.7} rx={0.3} />
            {/* Shaft */}
            <rect x={7.5} y={11.5} width={3} height={10} fill={COLORS.doorGold} stroke={COLORS.doorBrownDark} strokeWidth={0.8} />
            {/* Tooth 1 (top, short) */}
            <rect x={10.3} y={15.5} width={2} height={1.4} fill={COLORS.doorGold} stroke={COLORS.doorBrownDark} strokeWidth={0.6} />
            {/* Tooth 2 (middle) */}
            <rect x={10.3} y={17.5} width={3} height={1.4} fill={COLORS.doorGold} stroke={COLORS.doorBrownDark} strokeWidth={0.6} />
            {/* Tooth 3 (bottom, longest) */}
            <rect x={10.3} y={19.5} width={4} height={1.4} fill={COLORS.doorGold} stroke={COLORS.doorBrownDark} strokeWidth={0.6} />
          </svg>
        </div>

        {/* Diamond/loot mini (gem shape) */}
        <div
          onClick={spawnLoot}
          style={objStyle}
          title="Loot diamond (click to place)"
          onMouseOver={(e) => { e.currentTarget.style.borderColor = COLORS.diamond + "80"; e.currentTarget.style.background = "rgba(96,165,250,0.08)"; }}
          onMouseOut={(e) => { e.currentTarget.style.borderColor = "#ffffff20"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
        >
          <svg width={18} height={18} viewBox="0 0 18 18">
            {/* Gem silhouette: flat top, wide girdle, pointed bottom */}
            <polygon points="5,3 13,3 17,9 9,17 1,9" fill={COLORS.diamond} stroke={COLORS.diamondStroke} strokeWidth={0.8} />
            {/* Crown facet lines */}
            <line x1={5} y1={3} x2={7} y2={9} stroke="rgba(255,255,255,0.45)" strokeWidth={0.6} />
            <line x1={13} y1={3} x2={11} y2={9} stroke="rgba(255,255,255,0.45)" strokeWidth={0.6} />
            <line x1={9} y1={3} x2={9} y2={9} stroke="rgba(255,255,255,0.45)" strokeWidth={0.6} />
            {/* Pavilion facet lines */}
            <line x1={4} y1={9} x2={9} y2={17} stroke="rgba(255,255,255,0.35)" strokeWidth={0.5} />
            <line x1={14} y1={9} x2={9} y2={17} stroke="rgba(255,255,255,0.35)" strokeWidth={0.5} />
            {/* Crown highlight */}
            <polygon points="9,4 11,6 9,8 7,6" fill={COLORS.diamondHighlight} opacity={0.35} />
          </svg>
        </div>
      </div>

      </div>{/* end inner row */}
    </div>
  );
}
