/**
 * Pure canvas drawing functions for the game board.
 *
 * Each function receives a CanvasRenderingContext2D and the data
 * it needs to render. None of them depend on React state — they
 * are stateless, side-effect-free (except for ctx mutations),
 * and trivially testable.
 */

import { COLORS } from "../../constants/colors.js";

// ── Unit facing arrow ─────────────────────────────────────────
export function drawFacingArrow(ctx, cx, cy, radius, angle, color) {
  const tipDist = radius + 8;
  const tipX = cx + Math.cos(angle) * tipDist;
  const tipY = cy + Math.sin(angle) * tipDist;
  const baseAngle = 0.55;
  const baseDist = radius * 0.7;
  const lx = cx + Math.cos(angle - baseAngle) * baseDist;
  const ly = cy + Math.sin(angle - baseAngle) * baseDist;
  const rx = cx + Math.cos(angle + baseAngle) * baseDist;
  const ry = cy + Math.sin(angle + baseAngle) * baseDist;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(lx, ly);
  ctx.lineTo(rx, ry);
  ctx.closePath();
  // Dark outline
  ctx.strokeStyle = "rgba(0, 0, 0, 0.7)";
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.stroke();
  // Fill
  ctx.fillStyle = color;
  ctx.fill();
}

// ── Wood wall texture ─────────────────────────────────────────
export function drawWoodWall(ctx, sx, sy, cellScreen) {
  ctx.fillStyle = COLORS.wall;
  ctx.fillRect(sx, sy, cellScreen, cellScreen);
  ctx.strokeStyle = COLORS.wallGrain;
  ctx.lineWidth = Math.max(0.5, cellScreen * 0.015);
  const grainSpacing = cellScreen / 5;
  for (let i = 1; i < 5; i++) {
    const gy = sy + grainSpacing * i;
    ctx.beginPath();
    ctx.moveTo(sx + 2, gy);
    ctx.bezierCurveTo(sx + cellScreen * 0.3, gy - cellScreen * 0.02, sx + cellScreen * 0.7, gy + cellScreen * 0.02, sx + cellScreen - 2, gy);
    ctx.stroke();
  }
  ctx.fillStyle = COLORS.wallHighlight;
  ctx.fillRect(sx, sy, cellScreen, Math.max(1, cellScreen * 0.07));
  ctx.fillRect(sx, sy, Math.max(1, cellScreen * 0.07), cellScreen);
  ctx.fillStyle = "rgba(30, 20, 10, 0.25)";
  ctx.fillRect(sx, sy + cellScreen - Math.max(1, cellScreen * 0.07), cellScreen, Math.max(1, cellScreen * 0.07));
  ctx.fillRect(sx + cellScreen - Math.max(1, cellScreen * 0.07), sy, Math.max(1, cellScreen * 0.07), cellScreen);
  ctx.strokeStyle = COLORS.wallStroke;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(sx + 0.5, sy + 0.5, cellScreen - 1, cellScreen - 1);
}

// ── Stone wall texture ────────────────────────────────────────
export function drawStoneWall(ctx, sx, sy, cellScreen) {
  ctx.fillStyle = COLORS.stone;
  ctx.fillRect(sx, sy, cellScreen, cellScreen);
  // Mortar lines (brick pattern)
  ctx.strokeStyle = COLORS.stoneMortar;
  ctx.lineWidth = Math.max(1, cellScreen * 0.025);
  const rowH = cellScreen / 3;
  // Horizontal mortar
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(sx, sy + rowH * i);
    ctx.lineTo(sx + cellScreen, sy + rowH * i);
    ctx.stroke();
  }
  // Vertical mortar (staggered)
  const offsets = [0.5, 0.33, 0.66];
  for (let i = 0; i < 3; i++) {
    const vx = sx + cellScreen * offsets[i];
    ctx.beginPath();
    ctx.moveTo(vx, sy + rowH * i);
    ctx.lineTo(vx, sy + rowH * (i + 1));
    ctx.stroke();
  }
  // Highlight
  ctx.fillStyle = COLORS.stoneHighlight;
  ctx.fillRect(sx, sy, cellScreen, Math.max(1, cellScreen * 0.05));
  ctx.fillRect(sx, sy, Math.max(1, cellScreen * 0.05), cellScreen);
  // Shadow
  ctx.fillStyle = "rgba(20, 20, 30, 0.2)";
  ctx.fillRect(sx, sy + cellScreen - Math.max(1, cellScreen * 0.05), cellScreen, Math.max(1, cellScreen * 0.05));
  ctx.fillRect(sx + cellScreen - Math.max(1, cellScreen * 0.05), sy, Math.max(1, cellScreen * 0.05), cellScreen);
  // Border
  ctx.strokeStyle = COLORS.stoneStroke;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(sx + 0.5, sy + 0.5, cellScreen - 1, cellScreen - 1);
}

// ── Grass texture ─────────────────────────────────────────────
export function drawGrass(ctx, sx, sy, s) {
  ctx.fillStyle = COLORS.grass;
  ctx.fillRect(sx, sy, s, s);
  ctx.strokeStyle = COLORS.grassStroke;
  ctx.lineWidth = Math.max(0.5, s * 0.012);
  for (let i = 0; i < 8; i++) {
    const bx = sx + ((i * 37 + 11) % s);
    const by = sy + ((i * 53 + 7) % s);
    ctx.beginPath();
    ctx.moveTo(bx, by + s * 0.12);
    ctx.quadraticCurveTo(bx + s * 0.03, by, bx - s * 0.02, by - s * 0.06);
    ctx.stroke();
  }
  ctx.fillStyle = COLORS.grassHighlight;
  ctx.fillRect(sx, sy, s, Math.max(1, s * 0.05));
  ctx.strokeStyle = COLORS.grassStroke;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(sx + 0.5, sy + 0.5, s - 1, s - 1);
}

// ── Dirt texture ──────────────────────────────────────────────
export function drawDirt(ctx, sx, sy, s) {
  ctx.fillStyle = COLORS.dirt;
  ctx.fillRect(sx, sy, s, s);
  ctx.fillStyle = COLORS.dirtStroke;
  for (let i = 0; i < 10; i++) {
    const dx = sx + ((i * 41 + 5) % (s - 4)) + 2;
    const dy = sy + ((i * 59 + 13) % (s - 4)) + 2;
    ctx.beginPath();
    ctx.arc(dx, dy, Math.max(1, s * 0.02), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = COLORS.dirtHighlight;
  ctx.fillRect(sx, sy, s, Math.max(1, s * 0.05));
  ctx.strokeStyle = COLORS.dirtStroke;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(sx + 0.5, sy + 0.5, s - 1, s - 1);
}

// ── Water texture ─────────────────────────────────────────────
export function drawWater(ctx, sx, sy, s) {
  ctx.fillStyle = COLORS.water;
  ctx.fillRect(sx, sy, s, s);
  ctx.strokeStyle = COLORS.waterHighlight;
  ctx.lineWidth = Math.max(0.5, s * 0.015);
  for (let i = 1; i <= 3; i++) {
    const wy = sy + (s * i) / 4;
    ctx.beginPath();
    ctx.moveTo(sx + 2, wy);
    ctx.bezierCurveTo(sx + s * 0.25, wy - s * 0.04, sx + s * 0.5, wy + s * 0.04, sx + s - 2, wy);
    ctx.stroke();
  }
  ctx.fillStyle = COLORS.waterHighlight;
  ctx.fillRect(sx, sy, s, Math.max(1, s * 0.05));
  ctx.strokeStyle = COLORS.waterStroke;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(sx + 0.5, sy + 0.5, s - 1, s - 1);
}

// ── Lava texture ──────────────────────────────────────────────
export function drawLava(ctx, sx, sy, s) {
  ctx.fillStyle = COLORS.lava;
  ctx.fillRect(sx, sy, s, s);
  ctx.strokeStyle = COLORS.lavaHighlight;
  ctx.lineWidth = Math.max(1, s * 0.02);
  // Glowing cracks
  ctx.beginPath();
  ctx.moveTo(sx + s * 0.2, sy + s * 0.1);
  ctx.lineTo(sx + s * 0.5, sy + s * 0.45);
  ctx.lineTo(sx + s * 0.8, sy + s * 0.3);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sx + s * 0.1, sy + s * 0.7);
  ctx.lineTo(sx + s * 0.45, sy + s * 0.55);
  ctx.lineTo(sx + s * 0.9, sy + s * 0.85);
  ctx.stroke();
  ctx.fillStyle = COLORS.lavaHighlight;
  ctx.fillRect(sx, sy, s, Math.max(1, s * 0.05));
  ctx.strokeStyle = COLORS.lavaStroke;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(sx + 0.5, sy + 0.5, s - 1, s - 1);
}

// ── Maroon carpet texture ─────────────────────────────────────
export function drawCarpet(ctx, sx, sy, s) {
  ctx.fillStyle = COLORS.carpet;
  ctx.fillRect(sx, sy, s, s);
  // Diamond pattern
  ctx.strokeStyle = COLORS.carpetHighlight;
  ctx.lineWidth = Math.max(0.5, s * 0.012);
  const step = s / 4;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(sx + step * i, sy);
    ctx.lineTo(sx + s, sy + step * i);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx, sy + step * i);
    ctx.lineTo(sx + step * i, sy + s);
    ctx.stroke();
  }
  ctx.fillStyle = COLORS.carpetHighlight;
  ctx.fillRect(sx, sy, s, Math.max(1, s * 0.05));
  ctx.strokeStyle = COLORS.carpetStroke;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(sx + 0.5, sy + 0.5, s - 1, s - 1);
}

// ── Door color themes ─────────────────────────────────────────
const DOOR_THEMES = {
  gold:   { bar: COLORS.doorGold,   barStroke: COLORS.doorBrownDark,     panel: COLORS.doorBrown,       outline: COLORS.doorOutline },
  silver: { bar: COLORS.doorSilver, barStroke: COLORS.doorSilverDark,    panel: COLORS.doorSilverBrown, outline: COLORS.doorSilverOutline },
};

// ── Door (horizontal or vertical, open or closed) ─────────────
export function drawDoor(ctx, door, sx, sy, cellScreen) {
  const isHorizontal = door.orientation === "horizontal";
  const totalW = isHorizontal ? 2 * cellScreen : cellScreen;
  const totalH = isHorizontal ? cellScreen : 2 * cellScreen;
  const isClosed = (door.doorType || "closed") === "closed";
  const panelFrac = 0.4;
  const theme = DOOR_THEMES[door.doorColor || "gold"] || DOOR_THEMES.gold;

  if (isHorizontal) {
    const panelW = cellScreen * panelFrac;
    const panelH = cellScreen * 0.7;
    const panelY = sy + (cellScreen - panelH) / 2;
    ctx.fillStyle = theme.panel;
    ctx.fillRect(sx + 1, panelY, panelW, panelH);
    ctx.strokeStyle = theme.outline;
    ctx.lineWidth = 1;
    ctx.strokeRect(sx + 1, panelY, panelW, panelH);
    ctx.fillStyle = theme.panel;
    ctx.fillRect(sx + totalW - panelW - 1, panelY, panelW, panelH);
    ctx.strokeStyle = theme.outline;
    ctx.strokeRect(sx + totalW - panelW - 1, panelY, panelW, panelH);
    if (isClosed) {
      const barH = cellScreen * 0.35;
      const barY = sy + (cellScreen - barH) / 2;
      ctx.fillStyle = theme.bar;
      ctx.fillRect(sx + panelW, barY, totalW - 2 * panelW, barH);
      ctx.strokeStyle = theme.barStroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + panelW, barY, totalW - 2 * panelW, barH);
    }
  } else {
    const panelH = cellScreen * panelFrac;
    const panelW = cellScreen * 0.7;
    const panelX = sx + (cellScreen - panelW) / 2;
    ctx.fillStyle = theme.panel;
    ctx.fillRect(panelX, sy + 1, panelW, panelH);
    ctx.strokeStyle = theme.outline;
    ctx.lineWidth = 1;
    ctx.strokeRect(panelX, sy + 1, panelW, panelH);
    ctx.fillStyle = theme.panel;
    ctx.fillRect(panelX, sy + totalH - panelH - 1, panelW, panelH);
    ctx.strokeStyle = theme.outline;
    ctx.strokeRect(panelX, sy + totalH - panelH - 1, panelW, panelH);
    if (isClosed) {
      const barW = cellScreen * 0.35;
      const barX = sx + (cellScreen - barW) / 2;
      ctx.fillStyle = theme.bar;
      ctx.fillRect(barX, sy + panelH, barW, totalH - 2 * panelH);
      ctx.strokeStyle = theme.barStroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, sy + panelH, barW, totalH - 2 * panelH);
    }
  }
}

// ── Gem-cut diamond (parameterized colors) ───────────────────
export function drawDiamond(ctx, cx, cy, size, fill = COLORS.diamond, stroke = COLORS.diamondStroke, highlight = COLORS.diamondHighlight) {
  const w = size;
  const crownW = w * 0.55;
  const crownH = size * 0.55;
  const pavilionH = size * 1.1;
  const topY = cy - crownH - size * 0.1;
  const girdleY = topY + crownH;
  const bottomY = girdleY + pavilionH;

  ctx.beginPath();
  ctx.moveTo(cx - crownW, topY);
  ctx.lineTo(cx + crownW, topY);
  ctx.lineTo(cx + w, girdleY);
  ctx.lineTo(cx, bottomY);
  ctx.lineTo(cx - w, girdleY);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - crownW, topY);
  ctx.lineTo(cx - w * 0.2, girdleY);
  ctx.moveTo(cx + crownW, topY);
  ctx.lineTo(cx + w * 0.2, girdleY);
  ctx.moveTo(cx, topY);
  ctx.lineTo(cx, girdleY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - w * 0.6, girdleY);
  ctx.lineTo(cx, bottomY);
  ctx.moveTo(cx + w * 0.6, girdleY);
  ctx.lineTo(cx, bottomY);
  ctx.stroke();

  const hW = crownW * 0.45;
  const hH = crownH * 0.55;
  const hCy = topY + crownH * 0.45;
  ctx.beginPath();
  ctx.moveTo(cx, hCy - hH);
  ctx.lineTo(cx + hW, hCy);
  ctx.lineTo(cx, hCy + hH);
  ctx.lineTo(cx - hW, hCy);
  ctx.closePath();
  ctx.fillStyle = highlight;
  ctx.globalAlpha = 0.35;
  ctx.fill();
  ctx.globalAlpha = 1;
}

// ── Emerald (green gem) ──────────────────────────────────────
export function drawEmerald(ctx, cx, cy, size) {
  drawDiamond(ctx, cx, cy, size, COLORS.emerald, COLORS.emeraldStroke, COLORS.emeraldHighlight);
}

// ── White diamond ────────────────────────────────────────────
export function drawRuby(ctx, cx, cy, size) {
  drawDiamond(ctx, cx, cy, size, COLORS.ruby, COLORS.rubyStroke, COLORS.rubyHighlight);
}

// ── Key color themes ──────────────────────────────────────────
const KEY_THEMES = {
  gold:   { fill: COLORS.doorGold,   stroke: COLORS.doorBrownDark,    shine: "rgba(255, 255, 220, 0.45)" },
  silver: { fill: COLORS.doorSilver, stroke: COLORS.doorSilverDark,   shine: "rgba(255, 255, 255, 0.45)" },
};

// ── Ornate key (gold or silver) ──────────────────────────────
export function drawKey(ctx, cx, cy, size, colorKey = "gold") {
  const bowR = size * 0.34;
  const bowCy = cy - size * 0.22;
  const holeR = bowR * 0.4;
  const collarW = size * 0.28;
  const collarH = size * 0.08;
  const shaftW = size * 0.18;
  const shaftTop = bowCy + bowR * 0.65;
  const shaftBottom = cy + size * 0.58;
  const toothW = size * 0.28;
  const toothH = size * 0.09;
  const toothGap = size * 0.04;

  const theme = KEY_THEMES[colorKey] || KEY_THEMES.gold;
  const strokeC = theme.stroke;
  const fillC = theme.fill;

  // --- Teeth (drawn first, behind everything) ---
  const teethX = cx + shaftW / 2 - 0.5;
  const tooth3Y = shaftBottom - toothH;
  const tooth2Y = tooth3Y - toothH - toothGap;
  const tooth1Y = tooth2Y - toothH - toothGap;

  ctx.fillStyle = fillC;
  ctx.strokeStyle = strokeC;
  ctx.lineWidth = 1.2;
  ctx.lineJoin = "round";

  ctx.fillRect(teethX, tooth1Y, toothW * 0.5, toothH);
  ctx.strokeRect(teethX, tooth1Y, toothW * 0.5, toothH);
  ctx.fillRect(teethX, tooth2Y, toothW * 0.75, toothH);
  ctx.strokeRect(teethX, tooth2Y, toothW * 0.75, toothH);
  ctx.fillRect(teethX, tooth3Y, toothW, toothH);
  ctx.strokeRect(teethX, tooth3Y, toothW, toothH);

  // --- Shaft (behind collar and bow) ---
  const shaftL = cx - shaftW / 2;
  const shaftLen = shaftBottom - shaftTop;
  ctx.fillStyle = fillC;
  ctx.fillRect(shaftL, shaftTop, shaftW, shaftLen);
  ctx.strokeStyle = strokeC;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(shaftL, shaftTop, shaftW, shaftLen);

  // --- Shaft center line ---
  ctx.beginPath();
  ctx.moveTo(cx, shaftTop + collarH);
  ctx.lineTo(cx, shaftBottom - toothH * 0.5);
  ctx.strokeStyle = "rgba(139, 105, 20, 0.3)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // --- Collar (behind bow) ---
  ctx.fillStyle = fillC;
  ctx.fillRect(cx - collarW / 2, shaftTop - collarH * 0.3, collarW, collarH);
  ctx.strokeStyle = strokeC;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(cx - collarW / 2, shaftTop - collarH * 0.3, collarW, collarH);

  // --- Bow (outer ring, on top) ---
  ctx.beginPath();
  ctx.arc(cx, bowCy, bowR, 0, Math.PI * 2);
  ctx.fillStyle = fillC;
  ctx.fill();
  ctx.strokeStyle = strokeC;
  ctx.lineWidth = 2;
  ctx.stroke();

  // --- Bow inner hole ---
  ctx.beginPath();
  ctx.arc(cx, bowCy, holeR, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.bg || "#080a0f";
  ctx.fill();
  ctx.strokeStyle = strokeC;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // --- Bow highlight (shine arc) ---
  ctx.beginPath();
  ctx.arc(cx, bowCy, bowR * 0.72, -Math.PI * 0.85, -Math.PI * 0.35);
  ctx.strokeStyle = theme.shine;
  ctx.lineWidth = Math.max(1.5, size * 0.04);
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.lineCap = "butt";
}
