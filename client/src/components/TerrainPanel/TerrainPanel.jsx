import { COLORS } from "../../constants/colors.js";

export default function TerrainPanel({
  wallPaintMode,
  setWallPaintMode,
  setPlacingPiece,
  onDragStart,
}) {
  const swatchSize = 32;
  const objSize = 28;

  const spawnItem = (shape, color) => {
    setPlacingPiece({
      shape,
      color,
      offsets: [{ dr: 0, dc: 0 }],
      snapCells: null,
      snapAnchor: null,
    });
  };

  const spawnDoor = (doorState, color) => {
    setPlacingPiece({
      shape: `${color === "silver" ? "silver-" : ""}door-${doorState}`,
      color: color === "silver" ? "silver" : "door",
      offsets: [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }],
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

  const hover = (hoverColor) => ({
    onMouseOver: (e) => { e.currentTarget.style.borderColor = hoverColor + "80"; e.currentTarget.style.background = hoverColor + "14"; },
    onMouseOut: (e) => { e.currentTarget.style.borderColor = "#ffffff20"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; },
  });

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
        {/* Grass swatch */}
        <div
          onClick={() => setWallPaintMode(wallPaintMode === "grass" ? null : "grass")}
          style={swatchStyle(wallPaintMode === "grass")}
          title="Grass (click to paint)"
        >
          <div style={{ position: "absolute", inset: 0, background: COLORS.grass, borderRadius: 2 }} />
          {[0.3, 0.5, 0.7].map((y, i) => (
            <div key={i} style={{ position: "absolute", left: 6 + i * 8, top: `${y * 100}%`, width: 2, height: 6, background: COLORS.grassStroke, borderRadius: 1, transform: "rotate(-10deg)" }} />
          ))}
        </div>

        {/* Dirt swatch */}
        <div
          onClick={() => setWallPaintMode(wallPaintMode === "dirt" ? null : "dirt")}
          style={swatchStyle(wallPaintMode === "dirt")}
          title="Dirt (click to paint)"
        >
          <div style={{ position: "absolute", inset: 0, background: COLORS.dirt, borderRadius: 2 }} />
          {[0.25, 0.5, 0.75].map((y, i) => (
            <div key={i} style={{ position: "absolute", left: 8 + i * 7, top: `${y * 100}%`, width: 3, height: 3, borderRadius: "50%", background: COLORS.dirtStroke }} />
          ))}
        </div>

        {/* Water swatch */}
        <div
          onClick={() => setWallPaintMode(wallPaintMode === "water" ? null : "water")}
          style={swatchStyle(wallPaintMode === "water")}
          title="Water (click to paint)"
        >
          <div style={{ position: "absolute", inset: 0, background: COLORS.water, borderRadius: 2 }} />
          <svg style={{ position: "absolute", inset: 0 }} viewBox="0 0 32 32">
            <path d="M2,12 Q8,8 16,12 Q24,16 30,12" fill="none" stroke={COLORS.waterHighlight} strokeWidth="1.5" />
            <path d="M2,20 Q8,16 16,20 Q24,24 30,20" fill="none" stroke={COLORS.waterHighlight} strokeWidth="1.5" />
          </svg>
        </div>

        {/* Lava swatch */}
        <div
          onClick={() => setWallPaintMode(wallPaintMode === "lava" ? null : "lava")}
          style={swatchStyle(wallPaintMode === "lava")}
          title="Lava (click to paint)"
        >
          <div style={{ position: "absolute", inset: 0, background: COLORS.lava, borderRadius: 2 }} />
          <svg style={{ position: "absolute", inset: 0 }} viewBox="0 0 32 32">
            <path d="M6,4 L16,14 L26,8" fill="none" stroke={COLORS.lavaHighlight} strokeWidth="1.5" />
            <path d="M4,22 L14,17 L28,27" fill="none" stroke={COLORS.lavaHighlight} strokeWidth="1.5" />
          </svg>
        </div>

        {/* Carpet swatch */}
        <div
          onClick={() => setWallPaintMode(wallPaintMode === "carpet" ? null : "carpet")}
          style={swatchStyle(wallPaintMode === "carpet")}
          title="Maroon carpet (click to paint)"
        >
          <div style={{ position: "absolute", inset: 0, background: COLORS.carpet, borderRadius: 2 }} />
          <svg style={{ position: "absolute", inset: 0 }} viewBox="0 0 32 32">
            <path d="M0,16 L16,0 M0,32 L32,0 M16,32 L32,16" fill="none" stroke={COLORS.carpetHighlight} strokeWidth="0.8" />
          </svg>
        </div>
      </div>

      {/* Vertical divider */}
      <div style={{ width: 1, height: 32, background: "#ffffff20", flexShrink: 0 }} />

      {/* === Placeable objects === */}
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        {/* Gold closed door */}
        <div onClick={() => spawnDoor("closed", "gold")} style={objStyle} title="Gold closed door" {...hover(COLORS.doorGold)}>
          <svg width={24} height={12} viewBox="0 0 24 12">
            <rect x={0} y={1} width={6} height={10} fill={COLORS.doorBrown} rx={1} />
            <rect x={18} y={1} width={6} height={10} fill={COLORS.doorBrown} rx={1} />
            <rect x={5} y={3} width={14} height={6} fill={COLORS.doorGold} rx={1} />
          </svg>
        </div>

        {/* Gold open door */}
        <div onClick={() => spawnDoor("open", "gold")} style={objStyle} title="Gold open door" {...hover(COLORS.doorBrown)}>
          <svg width={24} height={12} viewBox="0 0 24 12">
            <rect x={0} y={1} width={6} height={10} fill={COLORS.doorBrown} rx={1} />
            <rect x={18} y={1} width={6} height={10} fill={COLORS.doorBrown} rx={1} />
          </svg>
        </div>

        {/* Silver closed door */}
        <div onClick={() => spawnDoor("closed", "silver")} style={objStyle} title="Silver closed door" {...hover(COLORS.doorSilver)}>
          <svg width={24} height={12} viewBox="0 0 24 12">
            <rect x={0} y={1} width={6} height={10} fill={COLORS.doorSilverBrown} rx={1} />
            <rect x={18} y={1} width={6} height={10} fill={COLORS.doorSilverBrown} rx={1} />
            <rect x={5} y={3} width={14} height={6} fill={COLORS.doorSilver} rx={1} />
          </svg>
        </div>

        {/* Silver open door */}
        <div onClick={() => spawnDoor("open", "silver")} style={objStyle} title="Silver open door" {...hover(COLORS.doorSilverBrown)}>
          <svg width={24} height={12} viewBox="0 0 24 12">
            <rect x={0} y={1} width={6} height={10} fill={COLORS.doorSilverBrown} rx={1} />
            <rect x={18} y={1} width={6} height={10} fill={COLORS.doorSilverBrown} rx={1} />
          </svg>
        </div>

        {/* Divider */}
        <div style={{ width: 1, height: 32, background: "#ffffff20", flexShrink: 0 }} />

        {/* Gold key */}
        <div onClick={() => spawnItem("key", "door")} style={objStyle} title="Gold key" {...hover(COLORS.doorGold)}>
          <svg width={18} height={24} viewBox="0 0 18 24">
            <circle cx={9} cy={6.5} r={5.5} fill={COLORS.doorGold} stroke={COLORS.doorBrownDark} strokeWidth={1.2} />
            <circle cx={9} cy={6.5} r={2.2} fill="rgba(8,10,15,0.9)" stroke={COLORS.doorBrownDark} strokeWidth={0.8} />
            <path d="M 6.2 3.8 A 4 4 0 0 1 8.5 2.5" fill="none" stroke="rgba(255,255,220,0.5)" strokeWidth={1} strokeLinecap="round" />
            <rect x={6.5} y={11.2} width={5} height={1.5} fill={COLORS.doorGold} stroke={COLORS.doorBrownDark} strokeWidth={0.7} rx={0.3} />
            <rect x={7.5} y={11.5} width={3} height={10} fill={COLORS.doorGold} stroke={COLORS.doorBrownDark} strokeWidth={0.8} />
            <rect x={10.3} y={15.5} width={2} height={1.4} fill={COLORS.doorGold} stroke={COLORS.doorBrownDark} strokeWidth={0.6} />
            <rect x={10.3} y={17.5} width={3} height={1.4} fill={COLORS.doorGold} stroke={COLORS.doorBrownDark} strokeWidth={0.6} />
            <rect x={10.3} y={19.5} width={4} height={1.4} fill={COLORS.doorGold} stroke={COLORS.doorBrownDark} strokeWidth={0.6} />
          </svg>
        </div>

        {/* Silver key */}
        <div onClick={() => spawnItem("silver-key", "silver")} style={objStyle} title="Silver key" {...hover(COLORS.doorSilver)}>
          <svg width={18} height={24} viewBox="0 0 18 24">
            <circle cx={9} cy={6.5} r={5.5} fill={COLORS.doorSilver} stroke={COLORS.doorSilverDark} strokeWidth={1.2} />
            <circle cx={9} cy={6.5} r={2.2} fill="rgba(8,10,15,0.9)" stroke={COLORS.doorSilverDark} strokeWidth={0.8} />
            <path d="M 6.2 3.8 A 4 4 0 0 1 8.5 2.5" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={1} strokeLinecap="round" />
            <rect x={6.5} y={11.2} width={5} height={1.5} fill={COLORS.doorSilver} stroke={COLORS.doorSilverDark} strokeWidth={0.7} rx={0.3} />
            <rect x={7.5} y={11.5} width={3} height={10} fill={COLORS.doorSilver} stroke={COLORS.doorSilverDark} strokeWidth={0.8} />
            <rect x={10.3} y={15.5} width={2} height={1.4} fill={COLORS.doorSilver} stroke={COLORS.doorSilverDark} strokeWidth={0.6} />
            <rect x={10.3} y={17.5} width={3} height={1.4} fill={COLORS.doorSilver} stroke={COLORS.doorSilverDark} strokeWidth={0.6} />
            <rect x={10.3} y={19.5} width={4} height={1.4} fill={COLORS.doorSilver} stroke={COLORS.doorSilverDark} strokeWidth={0.6} />
          </svg>
        </div>

        {/* Divider */}
        <div style={{ width: 1, height: 32, background: "#ffffff20", flexShrink: 0 }} />

        {/* Blue diamond */}
        <div onClick={() => spawnItem("item", "gray")} style={objStyle} title="Blue diamond" {...hover(COLORS.diamond)}>
          <svg width={18} height={18} viewBox="0 0 18 18">
            <polygon points="5,3 13,3 17,9 9,17 1,9" fill={COLORS.diamond} stroke={COLORS.diamondStroke} strokeWidth={0.8} />
            <line x1={5} y1={3} x2={7} y2={9} stroke="rgba(255,255,255,0.45)" strokeWidth={0.6} />
            <line x1={13} y1={3} x2={11} y2={9} stroke="rgba(255,255,255,0.45)" strokeWidth={0.6} />
            <line x1={9} y1={3} x2={9} y2={9} stroke="rgba(255,255,255,0.45)" strokeWidth={0.6} />
            <line x1={4} y1={9} x2={9} y2={17} stroke="rgba(255,255,255,0.35)" strokeWidth={0.5} />
            <line x1={14} y1={9} x2={9} y2={17} stroke="rgba(255,255,255,0.35)" strokeWidth={0.5} />
            <polygon points="9,4 11,6 9,8 7,6" fill={COLORS.diamondHighlight} opacity={0.35} />
          </svg>
        </div>

        {/* Emerald */}
        <div onClick={() => spawnItem("emerald", "gray")} style={objStyle} title="Emerald" {...hover(COLORS.emerald)}>
          <svg width={18} height={18} viewBox="0 0 18 18">
            <polygon points="5,3 13,3 17,9 9,17 1,9" fill={COLORS.emerald} stroke={COLORS.emeraldStroke} strokeWidth={0.8} />
            <line x1={5} y1={3} x2={7} y2={9} stroke="rgba(255,255,255,0.45)" strokeWidth={0.6} />
            <line x1={13} y1={3} x2={11} y2={9} stroke="rgba(255,255,255,0.45)" strokeWidth={0.6} />
            <line x1={9} y1={3} x2={9} y2={9} stroke="rgba(255,255,255,0.45)" strokeWidth={0.6} />
            <line x1={4} y1={9} x2={9} y2={17} stroke="rgba(255,255,255,0.35)" strokeWidth={0.5} />
            <line x1={14} y1={9} x2={9} y2={17} stroke="rgba(255,255,255,0.35)" strokeWidth={0.5} />
            <polygon points="9,4 11,6 9,8 7,6" fill={COLORS.emeraldHighlight} opacity={0.35} />
          </svg>
        </div>

        {/* Ruby */}
        <div onClick={() => spawnItem("white-diamond", "gray")} style={objStyle} title="Ruby" {...hover(COLORS.ruby)}>
          <svg width={18} height={18} viewBox="0 0 18 18">
            <polygon points="5,3 13,3 17,9 9,17 1,9" fill={COLORS.ruby} stroke={COLORS.rubyStroke} strokeWidth={0.8} />
            <line x1={5} y1={3} x2={7} y2={9} stroke="rgba(255,255,255,0.45)" strokeWidth={0.6} />
            <line x1={13} y1={3} x2={11} y2={9} stroke="rgba(255,255,255,0.45)" strokeWidth={0.6} />
            <line x1={9} y1={3} x2={9} y2={9} stroke="rgba(255,255,255,0.45)" strokeWidth={0.6} />
            <line x1={4} y1={9} x2={9} y2={17} stroke="rgba(255,255,255,0.35)" strokeWidth={0.5} />
            <line x1={14} y1={9} x2={9} y2={17} stroke="rgba(255,255,255,0.35)" strokeWidth={0.5} />
            <polygon points="9,4 11,6 9,8 7,6" fill={COLORS.rubyHighlight} opacity={0.35} />
          </svg>
        </div>
      </div>

      </div>{/* end inner row */}
    </div>
  );
}
