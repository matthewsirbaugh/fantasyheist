export const COLORS = {
  bg: "#080a0f",
  grid: "#2d3340",
  gridLine: "#1e2430",
  // Wood wall
  wall: "#6b4c2a",
  wallStroke: "#8b6940",
  wallHighlight: "rgba(210, 180, 130, 0.3)",
  wallGrain: "#5a3e20",
  // Stone wall
  stone: "#5a5e6b",
  stoneStroke: "#4b5563",
  stoneGrain: "#6b7280",
  stoneHighlight: "rgba(180, 185, 200, 0.2)",
  stoneMortar: "#3a3f4a",
  // Legacy
  blue: "rgba(56, 140, 255, 0.3)",
  blueBorder: "rgba(56, 140, 255, 0.7)",
  blueSolid: "#388fff",
  red: "rgba(255, 68, 68, 0.3)",
  redBorder: "rgba(255, 68, 68, 0.7)",
  redSolid: "#ff4444",
  item: "#9ca3af",
  itemBg: "rgba(156, 163, 175, 0.35)",
  snap: "rgba(255, 255, 100, 0.25)",
  snapBorder: "rgba(255, 255, 100, 0.6)",
  // Class colors
  fighter: "#e6a030",
  mage: "#7c3aed",
  rogue: "#22d3ee",
  ranger: "#4ade80",
  enemy: "#ff4444",
  none: "#9ca3af",
  // Darker shades for facing arrows
  fighterDark: "#7e5819",
  mageDark: "#5b21b6",
  rogueDark: "#127483",
  rangerDark: "#297a46",
  enemyDark: "#8c2525",
  // Door colors (gold theme)
  doorGold: "#FFD700",
  doorBrown: "#8B6914",
  doorBrownDark: "#6B4F10",
  doorOutline: "#4a3508",
  // Diamond loot
  diamond: "#60a5fa",
  diamondHighlight: "#bfdbfe",
  diamondStroke: "#3b82f6",
  text: "#e2e8f0",
  panelBg: "rgba(15, 17, 25, 0.92)",
  cardBg: "rgba(22, 26, 40, 0.95)",
  // Piece fill/border colors per class
  fighterPiece: "rgba(230, 160, 48, 0.3)",
  fighterPieceBorder: "rgba(230, 160, 48, 0.7)",
  magePiece: "rgba(124, 58, 237, 0.35)",
  magePieceBorder: "rgba(124, 58, 237, 0.8)",
  roguePiece: "rgba(34, 211, 238, 0.3)",
  roguePieceBorder: "rgba(34, 211, 238, 0.7)",
  rangerPiece: "rgba(74, 222, 128, 0.3)",
  rangerPieceBorder: "rgba(74, 222, 128, 0.7)",
};

export const PIECE_COLORS = {
  fighter: { fill: "rgba(230, 160, 48, 0.3)", border: "rgba(230, 160, 48, 0.7)", solid: "#e6a030" },
  mage:    { fill: "rgba(124, 58, 237, 0.35)", border: "rgba(124, 58, 237, 0.8)",  solid: "#7c3aed" },
  rogue:   { fill: "rgba(34, 211, 238, 0.3)", border: "rgba(34, 211, 238, 0.7)", solid: "#22d3ee" },
  ranger:  { fill: "rgba(74, 222, 128, 0.3)", border: "rgba(74, 222, 128, 0.7)", solid: "#4ade80" },
  enemy:   { fill: "rgba(255, 68, 68, 0.3)",  border: "rgba(255, 68, 68, 0.7)",  solid: "#ff4444" },
  none:    { fill: "rgba(156, 163, 175, 0.3)", border: "rgba(156, 163, 175, 0.7)", solid: "#9ca3af" },
  door:    { fill: "rgba(255, 215, 0, 0.3)",  border: "rgba(139, 105, 20, 0.7)", solid: "#FFD700" },
  // Legacy fallbacks
  blue:    { fill: "rgba(56, 140, 255, 0.3)", border: "rgba(56, 140, 255, 0.7)", solid: "#388fff" },
  red:     { fill: "rgba(255, 68, 68, 0.3)",  border: "rgba(255, 68, 68, 0.7)",  solid: "#ff4444" },
};
