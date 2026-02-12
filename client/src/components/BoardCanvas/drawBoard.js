/**
 * Main board rendering function.
 *
 * Pure function that draws the entire game board onto a canvas context.
 * Receives all data it needs as parameters — no React state, no side effects.
 * Called once per animation frame by BoardCanvas's render loop.
 *
 * Rendering order (back to front):
 *   1. Background + grid cells
 *   2. Walls (wood / stone textures)
 *   3. Doors
 *   4. Loot items (diamonds, keys)
 *   5. Poly movement pieces
 *   6. Units (player + enemy tokens)
 *   7. Ghost previews (placingUnit, placingPiece, drag snap)
 */

import { COLORS, PIECE_COLORS } from "../../constants/colors.js";
import { CELL_SIZE, CLASS_DATA } from "../../constants/gameConstants.js";
import {
  drawFacingArrow, drawWoodWall, drawStoneWall,
  drawGrass, drawDirt, drawWater, drawLava, drawCarpet,
  drawDoor, drawDiamond, drawKey,
  drawEmerald, drawRuby,
} from "./drawFunctions.js";

const WALL_RENDERERS = {
  stone: drawStoneWall, grass: drawGrass, dirt: drawDirt,
  water: drawWater, lava: drawLava, carpet: drawCarpet,
};

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} W          – canvas width in pixels
 * @param {number} H          – canvas height in pixels
 * @param {object} params     – all game-state slices needed for rendering
 */
export default function drawBoard(ctx, W, H, {
  camera, board, walls, polyPieces, items, doors,
  playerUnits, enemyUnits,
  drag, placingPiece, placingUnit,
}) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);

  const { zoom, x: camX, y: camY } = camera;
  const cellScreen = CELL_SIZE * zoom;

  /** Convert world coords to screen coords */
  const toScreen = (wx, wy) => ({
    sx: (wx - camX) * zoom + W / 2,
    sy: (wy - camY) * zoom + H / 2,
  });

  // Visible cell range (culling)
  const startC = Math.max(0, Math.floor((camX - W / 2 / zoom) / CELL_SIZE));
  const endC = Math.min(board.cols - 1, Math.ceil((camX + W / 2 / zoom) / CELL_SIZE));
  const startR = Math.max(0, Math.floor((camY - H / 2 / zoom) / CELL_SIZE));
  const endR = Math.min(board.rows - 1, Math.ceil((camY + H / 2 / zoom) / CELL_SIZE));

  // ── 1. Grid cells ──────────────────────────────────────────────
  for (let r = startR; r <= endR; r++) {
    for (let c = startC; c <= endC; c++) {
      const { sx, sy } = toScreen(c * CELL_SIZE, r * CELL_SIZE);
      ctx.fillStyle = COLORS.grid;
      ctx.fillRect(sx, sy, cellScreen, cellScreen);
      ctx.strokeStyle = COLORS.gridLine;
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + 0.5, sy + 0.5, cellScreen - 1, cellScreen - 1);
    }
  }

  // ── 2. Walls ───────────────────────────────────────────────────
  for (const key in walls) {
    const [rs, cs] = key.split(",").map(Number);
    if (rs < startR - 1 || rs > endR + 1 || cs < startC - 1 || cs > endC + 1) continue;
    const { sx, sy } = toScreen(cs * CELL_SIZE, rs * CELL_SIZE);
    const renderer = WALL_RENDERERS[walls[key]] || drawWoodWall;
    renderer(ctx, sx, sy, cellScreen);
  }

  // ── 3. Doors ───────────────────────────────────────────────────
  for (const door of doors) {
    const { r, c } = door.gridPos;
    const { sx, sy } = toScreen(c * CELL_SIZE, r * CELL_SIZE);
    drawDoor(ctx, door, sx, sy, cellScreen);
  }

  // ── 4. Loot items ──────────────────────────────────────────────
  for (const item of items) {
    if (drag && drag.type === "item" && drag.payload.id === item.id) continue;
    const { sx, sy } = toScreen(item.gridPos.c * CELL_SIZE, item.gridPos.r * CELL_SIZE);
    const cx = sx + cellScreen / 2;
    const cy = sy + cellScreen / 2;
    if (item.itemType === "key") {
      drawKey(ctx, cx, cy, cellScreen * 0.75);
    } else if (item.itemType === "silver-key") {
      drawKey(ctx, cx, cy, cellScreen * 0.75, "silver");
    } else if (item.itemType === "emerald") {
      drawEmerald(ctx, cx, cy, cellScreen * 0.38);
    } else if (item.itemType === "white-diamond") {
      drawRuby(ctx, cx, cy, cellScreen * 0.38);
    } else {
      drawDiamond(ctx, cx, cy, cellScreen * 0.38);
    }
  }

  // ── 5. Poly movement pieces ────────────────────────────────────
  for (const piece of polyPieces) {
    if (drag && drag.type === "poly" && drag.payload.id === piece.id) continue;
    const pc = PIECE_COLORS[piece.color] || PIECE_COLORS.enemy;
    for (const cell of piece.cells) {
      const { sx, sy } = toScreen(cell.c * CELL_SIZE, cell.r * CELL_SIZE);
      ctx.fillStyle = pc.fill;
      ctx.fillRect(sx + 1, sy + 1, cellScreen - 2, cellScreen - 2);
      ctx.strokeStyle = pc.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(sx + 1, sy + 1, cellScreen - 2, cellScreen - 2);
      const inset = cellScreen * 0.25;
      ctx.clearRect(sx + inset, sy + inset, cellScreen - inset * 2, cellScreen - inset * 2);
      ctx.fillStyle = COLORS.grid;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(sx + inset, sy + inset, cellScreen - inset * 2, cellScreen - inset * 2);
      ctx.globalAlpha = 1;
    }
  }

  // ── 6. Units (player + enemy) ──────────────────────────────────
  const allUnits = [
    ...playerUnits.filter((u) => u.gridPos).map((u) => ({ ...u, isPlayer: true })),
    ...enemyUnits.filter((u) => u.gridPos).map((u) => ({ ...u, isPlayer: false })),
  ];
  for (const unit of allUnits) {
    if (placingUnit && placingUnit.id === unit.id) continue;
    if (drag && drag.type === "unit" && drag.payload.id === unit.id) continue;
    const { sx, sy } = toScreen(unit.gridPos.c * CELL_SIZE, unit.gridPos.r * CELL_SIZE);
    const cx = sx + cellScreen / 2;
    const cy = sy + cellScreen / 2;
    const radius = cellScreen * 0.38;
    const facingAngle = (unit.facing || 0) * (Math.PI / 2);

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    if (unit.isPlayer) {
      const data = CLASS_DATA[unit.class];
      ctx.fillStyle = data.color;
      ctx.globalAlpha = 0.25;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = data.color;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = data.color;
      ctx.font = `${Math.round(cellScreen * 0.38)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(data.tokenIcon, cx, cy);
      drawFacingArrow(ctx, cx, cy, radius, facingAngle, data.darkerColor);
    } else {
      ctx.fillStyle = "rgba(255,68,68,0.25)";
      ctx.fill();
      ctx.strokeStyle = COLORS.enemy;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = COLORS.enemy;
      ctx.font = `${Math.round(cellScreen * 0.55)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("\u2620", cx, cy);
      drawFacingArrow(ctx, cx, cy, radius, facingAngle, COLORS.enemyDark);
    }
  }

  // ── 7. Ghost previews ──────────────────────────────────────────

  // Placing unit preview (dashed circle)
  if (placingUnit && placingUnit.snapCell) {
    const { sx, sy } = toScreen(placingUnit.snapCell.c * CELL_SIZE, placingUnit.snapCell.r * CELL_SIZE);
    const cx = sx + cellScreen / 2;
    const cy = sy + cellScreen / 2;
    const radius = cellScreen * 0.38;
    const facingAngle = (placingUnit.facing || 0) * (Math.PI / 2);
    const color = placingUnit.isPlayer ? CLASS_DATA[placingUnit.class]?.color || "#fff" : COLORS.enemy;
    const arrowColor = placingUnit.isPlayer ? CLASS_DATA[placingUnit.class]?.darkerColor || "#666" : COLORS.enemyDark;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    drawFacingArrow(ctx, cx, cy, radius, facingAngle, arrowColor);
  }

  // Placing piece preview (semi-transparent + dashed)
  if (placingPiece && placingPiece.snapCells) {
    const ppc = PIECE_COLORS[placingPiece.color] || PIECE_COLORS.enemy;
    for (const cell of placingPiece.snapCells) {
      const { sx, sy } = toScreen(cell.c * CELL_SIZE, cell.r * CELL_SIZE);
      ctx.fillStyle = ppc.fill;
      ctx.globalAlpha = 0.6;
      ctx.fillRect(sx + 1, sy + 1, cellScreen - 2, cellScreen - 2);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = ppc.border;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(sx + 1, sy + 1, cellScreen - 2, cellScreen - 2);
      ctx.setLineDash([]);
      // Draw item icon inside preview box
      const pcx = sx + cellScreen / 2;
      const pcy = sy + cellScreen / 2;
      const sh = placingPiece.shape;
      if (sh === "key") drawKey(ctx, pcx, pcy, cellScreen * 0.75);
      else if (sh === "silver-key") drawKey(ctx, pcx, pcy, cellScreen * 0.75, "silver");
      else if (sh === "emerald") drawEmerald(ctx, pcx, pcy, cellScreen * 0.38);
      else if (sh === "white-diamond") drawRuby(ctx, pcx, pcy, cellScreen * 0.38);
      else if (sh === "item") drawDiamond(ctx, pcx, pcy, cellScreen * 0.38);
    }
  }

  // Drag snap preview
  if (drag && drag.snapCells) {
    for (const cell of drag.snapCells) {
      const { sx, sy } = toScreen(cell.c * CELL_SIZE, cell.r * CELL_SIZE);
      ctx.fillStyle = COLORS.snap;
      ctx.fillRect(sx, sy, cellScreen, cellScreen);
      ctx.strokeStyle = COLORS.snapBorder;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(sx + 1, sy + 1, cellScreen - 2, cellScreen - 2);
      ctx.setLineDash([]);
    }
  }
}
