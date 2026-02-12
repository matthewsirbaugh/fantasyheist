import { useEffect, useRef, useCallback } from "react";
import { COLORS, PIECE_COLORS } from "../../constants/colors.js";
import { CELL_SIZE, MIN_ZOOM, MAX_ZOOM, CLASS_DATA } from "../../constants/gameConstants.js";
import { screenToWorld, worldToGrid } from "../../utils/coords.js";
import { rotateOffsets, flipOffsets, getCells } from "../../utils/shapes.js";

function getDoorCells(door) {
  const { r, c } = door.gridPos;
  if (door.orientation === "horizontal") return [{ r, c }, { r, c: c + 1 }];
  return [{ r, c }, { r: r + 1, c }];
}

export default function BoardCanvas({
  state,
  dispatch,
  drag,
  setDrag,
  placingPiece,
  setPlacingPiece,
  placingUnit,
  setPlacingUnit,
  wallPaintMode,
  setWallPaintMode,
}) {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const midDragRef = useRef(null);
  const isPaintingRef = useRef(false);

  const { board, walls, camera, playerUnits, enemyUnits, polyPieces, items } = state;
  const doors = state.doors || [];

  const drawFacingArrow = (ctx, cx, cy, radius, angle, color) => {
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
  };

  const drawWoodWall = (ctx, sx, sy, cellScreen) => {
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
  };

  const drawStoneWall = (ctx, sx, sy, cellScreen) => {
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
  };

  const drawDoor = (ctx, door, sx, sy, cellScreen) => {
    const isH = door.orientation === "horizontal";
    const totalW = isH ? 2 * cellScreen : cellScreen;
    const totalH = isH ? cellScreen : 2 * cellScreen;
    const isClosed = (door.doorType || "closed") === "closed";
    const panelFrac = 0.4; // fraction of one cell for end panels

    if (isH) {
      const panelW = cellScreen * panelFrac;
      const panelH = cellScreen * 0.7;
      const panelY = sy + (cellScreen - panelH) / 2;
      // Left end panel
      ctx.fillStyle = COLORS.doorBrown;
      ctx.fillRect(sx + 1, panelY, panelW, panelH);
      ctx.strokeStyle = COLORS.doorOutline;
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + 1, panelY, panelW, panelH);
      // Right end panel
      ctx.fillStyle = COLORS.doorBrown;
      ctx.fillRect(sx + totalW - panelW - 1, panelY, panelW, panelH);
      ctx.strokeStyle = COLORS.doorOutline;
      ctx.strokeRect(sx + totalW - panelW - 1, panelY, panelW, panelH);
      // Gold bar (closed only)
      if (isClosed) {
        const barH = cellScreen * 0.35;
        const barY = sy + (cellScreen - barH) / 2;
        ctx.fillStyle = COLORS.doorGold;
        ctx.fillRect(sx + panelW, barY, totalW - 2 * panelW, barH);
        ctx.strokeStyle = COLORS.doorBrownDark;
        ctx.lineWidth = 1;
        ctx.strokeRect(sx + panelW, barY, totalW - 2 * panelW, barH);
      }
    } else {
      const panelH = cellScreen * panelFrac;
      const panelW = cellScreen * 0.7;
      const panelX = sx + (cellScreen - panelW) / 2;
      // Top end panel
      ctx.fillStyle = COLORS.doorBrown;
      ctx.fillRect(panelX, sy + 1, panelW, panelH);
      ctx.strokeStyle = COLORS.doorOutline;
      ctx.lineWidth = 1;
      ctx.strokeRect(panelX, sy + 1, panelW, panelH);
      // Bottom end panel
      ctx.fillStyle = COLORS.doorBrown;
      ctx.fillRect(panelX, sy + totalH - panelH - 1, panelW, panelH);
      ctx.strokeStyle = COLORS.doorOutline;
      ctx.strokeRect(panelX, sy + totalH - panelH - 1, panelW, panelH);
      // Gold bar (closed only)
      if (isClosed) {
        const barW = cellScreen * 0.35;
        const barX = sx + (cellScreen - barW) / 2;
        ctx.fillStyle = COLORS.doorGold;
        ctx.fillRect(barX, sy + panelH, barW, totalH - 2 * panelH);
        ctx.strokeStyle = COLORS.doorBrownDark;
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, sy + panelH, barW, totalH - 2 * panelH);
      }
    }
  };

  const drawDiamond = (ctx, cx, cy, size) => {
    // Gem-cut diamond: flat crown top, angled sides, pointed pavilion bottom
    const w = size;          // half-width at girdle (widest)
    const crownW = w * 0.55; // half-width of flat top
    const crownH = size * 0.55; // crown height (top section)
    const pavilionH = size * 1.1; // pavilion height (bottom section)
    const topY = cy - crownH - size * 0.1;
    const girdleY = topY + crownH;
    const bottomY = girdleY + pavilionH;

    // Outer silhouette
    ctx.beginPath();
    ctx.moveTo(cx - crownW, topY);         // top-left
    ctx.lineTo(cx + crownW, topY);         // top-right
    ctx.lineTo(cx + w, girdleY);           // girdle-right
    ctx.lineTo(cx, bottomY);               // bottom point
    ctx.lineTo(cx - w, girdleY);           // girdle-left
    ctx.closePath();
    ctx.fillStyle = COLORS.diamond;
    ctx.fill();
    ctx.strokeStyle = COLORS.diamondStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Facet lines (white, subtle)
    ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
    ctx.lineWidth = 1;

    // Crown facets: lines from top corners to girdle edges
    ctx.beginPath();
    ctx.moveTo(cx - crownW, topY);
    ctx.lineTo(cx - w * 0.2, girdleY);
    ctx.moveTo(cx + crownW, topY);
    ctx.lineTo(cx + w * 0.2, girdleY);
    // Crown center vertical
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx, girdleY);
    ctx.stroke();

    // Pavilion facets: lines from girdle to bottom point
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.6, girdleY);
    ctx.lineTo(cx, bottomY);
    ctx.moveTo(cx + w * 0.6, girdleY);
    ctx.lineTo(cx, bottomY);
    ctx.stroke();

    // Crown highlight rhombus
    const hW = crownW * 0.45;
    const hH = crownH * 0.55;
    const hCy = topY + crownH * 0.45;
    ctx.beginPath();
    ctx.moveTo(cx, hCy - hH);
    ctx.lineTo(cx + hW, hCy);
    ctx.lineTo(cx, hCy + hH);
    ctx.lineTo(cx - hW, hCy);
    ctx.closePath();
    ctx.fillStyle = COLORS.diamondHighlight;
    ctx.globalAlpha = 0.35;
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  const drawKey = (ctx, cx, cy, size) => {
    // Ornate golden key matching reference image style
    const bowR = size * 0.38;            // bow (head) outer radius
    const bowCy = cy - size * 0.22;      // bow center Y
    const holeR = bowR * 0.4;            // inner hole radius
    const collarW = size * 0.28;         // collar width (wider than shaft)
    const collarH = size * 0.08;         // collar height
    const shaftW = size * 0.18;          // shaft width
    const shaftTop = bowCy + bowR * 0.65;
    const shaftBottom = cy + size * 0.58;
    const toothW = size * 0.28;          // longest tooth width
    const toothH = size * 0.09;          // tooth height
    const toothGap = size * 0.04;        // gap between teeth

    const strokeC = COLORS.doorBrownDark;
    const fillC = COLORS.doorGold;

    // --- Bow (outer ring) ---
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
    ctx.strokeStyle = "rgba(255, 255, 220, 0.45)";
    ctx.lineWidth = Math.max(1.5, size * 0.04);
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.lineCap = "butt";

    // --- Collar (wider piece between bow and shaft) ---
    ctx.fillStyle = fillC;
    ctx.fillRect(cx - collarW / 2, shaftTop - collarH * 0.3, collarW, collarH);
    ctx.strokeStyle = strokeC;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - collarW / 2, shaftTop - collarH * 0.3, collarW, collarH);

    // --- Shaft ---
    const shaftL = cx - shaftW / 2;
    const shaftLen = shaftBottom - shaftTop;
    ctx.fillStyle = fillC;
    ctx.fillRect(shaftL, shaftTop, shaftW, shaftLen);
    ctx.strokeStyle = strokeC;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(shaftL, shaftTop, shaftW, shaftLen);

    // --- Shaft center line (subtle detail) ---
    ctx.beginPath();
    ctx.moveTo(cx, shaftTop + collarH);
    ctx.lineTo(cx, shaftBottom - toothH * 0.5);
    ctx.strokeStyle = "rgba(139, 105, 20, 0.3)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // --- Teeth (3 stepped rectangles, right side of shaft bottom) ---
    const teethX = cx + shaftW / 2 - 0.5;
    const tooth3Y = shaftBottom - toothH;
    const tooth2Y = tooth3Y - toothH - toothGap;
    const tooth1Y = tooth2Y - toothH - toothGap;

    ctx.fillStyle = fillC;
    ctx.strokeStyle = strokeC;
    ctx.lineWidth = 1.2;
    ctx.lineJoin = "round";

    // Tooth 1 (top, shortest)
    ctx.fillRect(teethX, tooth1Y, toothW * 0.5, toothH);
    ctx.strokeRect(teethX, tooth1Y, toothW * 0.5, toothH);
    // Tooth 2 (middle)
    ctx.fillRect(teethX, tooth2Y, toothW * 0.75, toothH);
    ctx.strokeRect(teethX, tooth2Y, toothW * 0.75, toothH);
    // Tooth 3 (bottom, longest)
    ctx.fillRect(teethX, tooth3Y, toothW, toothH);
    ctx.strokeRect(teethX, tooth3Y, toothW, toothH);
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, W, H);

    const { zoom, x: camX, y: camY } = camera;

    function toScreen(wx, wy) {
      return { sx: (wx - camX) * zoom + W / 2, sy: (wy - camY) * zoom + H / 2 };
    }

    const cellScreen = CELL_SIZE * zoom;

    const startC = Math.max(0, Math.floor((camX - W / 2 / zoom) / CELL_SIZE));
    const endC = Math.min(board.cols - 1, Math.ceil((camX + W / 2 / zoom) / CELL_SIZE));
    const startR = Math.max(0, Math.floor((camY - H / 2 / zoom) / CELL_SIZE));
    const endR = Math.min(board.rows - 1, Math.ceil((camY + H / 2 / zoom) / CELL_SIZE));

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

    // --- Walls (wood or stone) ---
    for (const key in walls) {
      const [rs, cs] = key.split(",").map(Number);
      if (rs < startR - 1 || rs > endR + 1 || cs < startC - 1 || cs > endC + 1) continue;
      const { sx, sy } = toScreen(cs * CELL_SIZE, rs * CELL_SIZE);
      const texture = walls[key];
      if (texture === "stone") {
        drawStoneWall(ctx, sx, sy, cellScreen);
      } else {
        drawWoodWall(ctx, sx, sy, cellScreen);
      }
    }

    // --- Doors (gold) ---
    for (const door of doors) {
      const { r, c } = door.gridPos;
      const { sx, sy } = toScreen(c * CELL_SIZE, r * CELL_SIZE);
      drawDoor(ctx, door, sx, sy, cellScreen);
    }

    // --- Loot (diamonds + keys) ---
    for (const item of items) {
      if (drag && drag.type === "item" && drag.payload.id === item.id) continue;
      const { sx, sy } = toScreen(item.gridPos.c * CELL_SIZE, item.gridPos.r * CELL_SIZE);
      const cx = sx + cellScreen / 2;
      const cy = sy + cellScreen / 2;
      if (item.itemType === "key") {
        drawKey(ctx, cx, cy, cellScreen * 0.55);
      } else {
        drawDiamond(ctx, cx, cy, cellScreen * 0.38);
      }
    }

    for (const piece of polyPieces) {
      if (drag && drag.type === "poly" && drag.payload.id === piece.id) continue;
      const pc = PIECE_COLORS[piece.color] || PIECE_COLORS.enemy;
      const fill = pc.fill;
      const stroke = pc.border;
      for (const cell of piece.cells) {
        const { sx, sy } = toScreen(cell.c * CELL_SIZE, cell.r * CELL_SIZE);
        ctx.fillStyle = fill;
        ctx.fillRect(sx + 1, sy + 1, cellScreen - 2, cellScreen - 2);
        ctx.strokeStyle = stroke;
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
      const facing = unit.facing || 0;
      const facingAngle = facing * (Math.PI / 2);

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
        ctx.font = `${Math.round(cellScreen * 0.38)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("\u2620", cx, cy);
        drawFacingArrow(ctx, cx, cy, radius, facingAngle, COLORS.enemyDark);
      }
    }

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

    if (placingPiece && placingPiece.snapCells) {
      for (const cell of placingPiece.snapCells) {
        const { sx, sy } = toScreen(cell.c * CELL_SIZE, cell.r * CELL_SIZE);
        const ppc = PIECE_COLORS[placingPiece.color] || PIECE_COLORS.enemy;
        const fill = ppc.fill;
        const stroke = ppc.border;
        ctx.fillStyle = fill;
        ctx.globalAlpha = 0.6;
        ctx.fillRect(sx + 1, sy + 1, cellScreen - 2, cellScreen - 2);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(sx + 1, sy + 1, cellScreen - 2, cellScreen - 2);
        ctx.setLineDash([]);
      }
    }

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
  }, [camera, board, walls, polyPieces, items, doors, playerUnits, enemyUnits, drag, placingPiece, placingUnit]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    let running = true;
    const loop = () => {
      if (!running) return;
      draw();
      animFrameRef.current = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      running = false;
      window.removeEventListener("resize", handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [draw]);

  const handleWheel = useCallback(
    (e) => {
      if (placingUnit) {
        e.preventDefault();
        setPlacingUnit((prev) => prev ? { ...prev, facing: ((prev.facing || 0) + (e.deltaY > 0 ? 1 : 3)) % 4 } : prev);
        return;
      }
      if (placingPiece) {
        e.preventDefault();
        const dir = e.deltaY > 0 ? 1 : 3;
        setPlacingPiece((prev) => {
          if (!prev) return prev;
          const newOffsets = rotateOffsets(prev.offsets, dir);
          const anchor = prev.snapAnchor || { r: 0, c: 0 };
          return { ...prev, offsets: newOffsets, snapCells: getCells(anchor, newOffsets) };
        });
      }
    },
    [placingPiece, placingUnit, setPlacingPiece, setPlacingUnit]
  );

  const handleMouseMove = useCallback(
    (e) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      if (midDragRef.current) {
        const dx = (e.clientX - midDragRef.current.x) / camera.zoom;
        const dy = (e.clientY - midDragRef.current.y) / camera.zoom;
        dispatch({ type: "SET_CAMERA", payload: { x: camera.x - dx, y: camera.y - dy } });
        midDragRef.current = { x: e.clientX, y: e.clientY };
        return;
      }

      if (placingUnit) {
        const { wx, wy } = screenToWorld(e.clientX, e.clientY, camera, canvas);
        const grid = worldToGrid(wx, wy);
        setPlacingUnit((prev) => (prev ? { ...prev, snapCell: grid } : prev));
        return;
      }

      if (placingPiece) {
        const { wx, wy } = screenToWorld(e.clientX, e.clientY, camera, canvas);
        const grid = worldToGrid(wx, wy);
        const cells = getCells(grid, placingPiece.offsets);
        setPlacingPiece((prev) => (prev ? { ...prev, snapCells: cells, snapAnchor: grid } : prev));
        return;
      }

      if (drag) {
        const { wx, wy } = screenToWorld(e.clientX, e.clientY, camera, canvas);
        const grid = worldToGrid(wx, wy);
        if (drag.type === "poly") {
          const cells = getCells(grid, drag.payload.offsets);
          setDrag((prev) => (prev ? { ...prev, screenPos: { x: e.clientX, y: e.clientY }, snapCells: cells, snapAnchor: grid } : prev));
        } else if (drag.type === "item") {
          setDrag((prev) => (prev ? { ...prev, screenPos: { x: e.clientX, y: e.clientY }, snapCells: [grid] } : prev));
        }
      }

      // Only paint walls while mouse is held down and no object is being placed/dragged
      if (isPaintingRef.current && wallPaintMode !== null && !placingPiece && !placingUnit && !drag) {
        const { wx, wy } = screenToWorld(e.clientX, e.clientY, camera, canvas);
        const grid = worldToGrid(wx, wy);
        if (grid.r >= 0 && grid.r < board.rows && grid.c >= 0 && grid.c < board.cols) {
          dispatch({ type: "SET_WALL", r: grid.r, c: grid.c, value: wallPaintMode });
        }
      }
    },
    [camera, dispatch, drag, setDrag, placingPiece, setPlacingPiece, placingUnit, setPlacingUnit, wallPaintMode, board]
  );

  const handleMouseDown = useCallback(
    (e) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      if (e.button === 1) {
        e.preventDefault();
        midDragRef.current = { x: e.clientX, y: e.clientY };
        return;
      }

      if (e.button !== 0) return;

      const { wx, wy } = screenToWorld(e.clientX, e.clientY, camera, canvas);
      const grid = worldToGrid(wx, wy);
      const inBounds = grid.r >= 0 && grid.r < board.rows && grid.c >= 0 && grid.c < board.cols;
      const onWall = inBounds && walls[`${grid.r},${grid.c}`];

      if (placingUnit) {
        if (inBounds && !onWall) {
          if (placingUnit.isPlayer) {
            dispatch({ type: "PLACE_PLAYER_UNIT", id: placingUnit.id, pos: grid, facing: placingUnit.facing || 0 });
          } else {
            dispatch({ type: "PLACE_ENEMY_UNIT", id: placingUnit.id, pos: grid, facing: placingUnit.facing || 0 });
          }
        } else {
          if (placingUnit.isPlayer) dispatch({ type: "RETURN_PLAYER_UNIT", id: placingUnit.id });
          else dispatch({ type: "RETURN_ENEMY_UNIT", id: placingUnit.id });
        }
        setPlacingUnit(null);
        return;
      }

      if (placingPiece && placingPiece.snapCells) {
        const blocked = placingPiece.snapCells.some(
          (cell) => cell.r < 0 || cell.r >= board.rows || cell.c < 0 || cell.c >= board.cols
        );
        if (!blocked) {
          dispatch({
            type: "ADD_POLY",
            piece: {
              color: placingPiece.color,
              shape: placingPiece.shape,
              cells: placingPiece.snapCells,
              anchor: placingPiece.snapAnchor,
              offsets: placingPiece.offsets,
            },
          });
        }
        setPlacingPiece(null);
        return;
      }

      if (!inBounds) return;

      // If a paint mode is active and not holding another object, paint on click
      if (wallPaintMode && !placingPiece && !placingUnit && !drag) {
        isPaintingRef.current = true;
        const key = `${grid.r},${grid.c}`;
        if (walls[key]) {
          // Clicking existing wall removes it
          dispatch({ type: "SET_WALL", r: grid.r, c: grid.c, value: false });
        } else {
          dispatch({ type: "SET_WALL", r: grid.r, c: grid.c, value: wallPaintMode });
        }
        return;
      }

      const allBoardUnits = [
        ...playerUnits.filter((u) => u.gridPos).map((u) => ({ ...u, isPlayer: true })),
        ...enemyUnits.filter((u) => u.gridPos).map((u) => ({ ...u, isPlayer: false })),
      ];
      const hitUnit = allBoardUnits.find((u) => u.gridPos.r === grid.r && u.gridPos.c === grid.c);
      if (hitUnit) {
        setPlacingUnit({
          ...hitUnit,
          snapCell: grid,
          facing: hitUnit.facing || 0,
          origGridPos: hitUnit.gridPos,
          origFacing: hitUnit.facing || 0,
        });
        return;
      }

      const hitPoly = polyPieces.find((p) => p.cells.some((c) => c.r === grid.r && c.c === grid.c));
      if (hitPoly) {
        dispatch({ type: "REMOVE_POLY", id: hitPoly.id });
        setPlacingPiece({
          shape: hitPoly.shape,
          color: hitPoly.color,
          offsets: hitPoly.offsets,
          snapCells: hitPoly.cells,
          snapAnchor: hitPoly.anchor,
        });
        return;
      }

      const hitItem = items.find((i) => i.gridPos.r === grid.r && i.gridPos.c === grid.c);
      if (hitItem) {
        setDrag({
          type: "item",
          payload: hitItem,
          screenPos: { x: e.clientX, y: e.clientY },
          snapCells: [grid],
        });
        return;
      }

      // Hit door — pick up for repositioning
      const hitDoor = doors.find((d) => {
        const cells = getDoorCells(d);
        return cells.some((cell) => cell.r === grid.r && cell.c === grid.c);
      });
      if (hitDoor) {
        dispatch({ type: "REMOVE_DOOR", id: hitDoor.id });
        const doorType = hitDoor.doorType || "closed";
        const offsets = hitDoor.orientation === "horizontal"
          ? [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }]
          : [{ dr: 0, dc: 0 }, { dr: 1, dc: 0 }];
        setPlacingPiece({
          shape: doorType === "open" ? "door-open" : "door-closed",
          color: "door",
          offsets,
          snapCells: getDoorCells(hitDoor),
          snapAnchor: hitDoor.gridPos,
        });
        return;
      }
    },
    [camera, board, walls, playerUnits, enemyUnits, polyPieces, items, doors, placingPiece, placingUnit, wallPaintMode, dispatch, setDrag, setPlacingPiece, setPlacingUnit, setWallPaintMode]
  );

  const handleMouseUp = useCallback(
    (e) => {
      midDragRef.current = null;
      isPaintingRef.current = false;

      if (!drag) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const { wx, wy } = screenToWorld(e.clientX, e.clientY, camera, canvas);
      const grid = worldToGrid(wx, wy);
      const inBounds = grid.r >= 0 && grid.r < board.rows && grid.c >= 0 && grid.c < board.cols;
      const onWall = inBounds && walls[`${grid.r},${grid.c}`];

      const rect = canvas.getBoundingClientRect();
      const inToolbar = e.clientY - rect.top < 70;

      if (drag.type === "poly") {
        if (inToolbar || !inBounds) {
          dispatch({ type: "REMOVE_POLY", id: drag.payload.id });
        } else if (drag.snapAnchor) {
          const cells = getCells(drag.snapAnchor, drag.payload.offsets);
          const blocked = cells.some(
            (c) => c.r < 0 || c.r >= board.rows || c.c < 0 || c.c >= board.cols
          );
          if (blocked) {
            dispatch({ type: "REMOVE_POLY", id: drag.payload.id });
          } else {
            dispatch({ type: "MOVE_POLY", id: drag.payload.id, cells, anchor: drag.snapAnchor });
          }
        }
      } else if (drag.type === "item") {
        if (inToolbar || !inBounds) {
          dispatch({ type: "REMOVE_ITEM", id: drag.payload.id });
        } else if (!onWall) {
          dispatch({ type: "MOVE_ITEM", id: drag.payload.id, pos: grid });
        }
      }

      setDrag(null);
    },
    [drag, camera, board, walls, dispatch, setDrag]
  );

  const handleContextMenu = useCallback(
    (e) => {
      e.preventDefault();
      if (placingUnit) {
        if (placingUnit.origGridPos) {
          if (placingUnit.isPlayer) dispatch({ type: "PLACE_PLAYER_UNIT", id: placingUnit.id, pos: placingUnit.origGridPos, facing: placingUnit.origFacing || 0 });
          else dispatch({ type: "PLACE_ENEMY_UNIT", id: placingUnit.id, pos: placingUnit.origGridPos, facing: placingUnit.origFacing || 0 });
        }
        setPlacingUnit(null);
        return;
      }
      if (placingPiece) {
        setPlacingPiece(null);
        return;
      }
      if (drag) {
        if (drag.type === "poly") {
          dispatch({ type: "MOVE_POLY", id: drag.payload.id, cells: drag.payload.cells, anchor: drag.payload.anchor });
        }
        setDrag(null);
        return;
      }
      // Right-click on door to toggle open/close
      const canvas = canvasRef.current;
      if (!canvas) return;
      const { wx, wy } = screenToWorld(e.clientX, e.clientY, camera, canvas);
      const grid = worldToGrid(wx, wy);
      const hitDoor = doors.find((d) => {
        const cells = getDoorCells(d);
        return cells.some((cell) => cell.r === grid.r && cell.c === grid.c);
      });
      if (hitDoor) {
        dispatch({ type: "TOGGLE_DOOR", id: hitDoor.id });
      }
    },
    [placingUnit, placingPiece, drag, doors, camera, dispatch, setDrag, setPlacingPiece, setPlacingUnit]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        const step = CELL_SIZE;
        let dx = 0, dy = 0;
        if (e.key === "ArrowLeft") dx = -step;
        if (e.key === "ArrowRight") dx = step;
        if (e.key === "ArrowUp") dy = -step;
        if (e.key === "ArrowDown") dy = step;
        dispatch({ type: "SET_CAMERA", payload: { x: camera.x + dx, y: camera.y + dy } });
        return;
      }
      if (e.key === "=" || e.key === "+") {
        e.preventDefault();
        const newZoom = Math.min(MAX_ZOOM, camera.zoom * 1.15);
        dispatch({ type: "SET_CAMERA", payload: { zoom: newZoom } });
        return;
      }
      if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        const newZoom = Math.max(MIN_ZOOM, camera.zoom / 1.15);
        dispatch({ type: "SET_CAMERA", payload: { zoom: newZoom } });
        return;
      }
      if (e.key === "[") {
        // Counter-clockwise for units, rotate for pieces
        if (placingUnit) {
          setPlacingUnit((prev) => prev ? { ...prev, facing: ((prev.facing || 0) + 3) % 4 } : prev);
        }
        if (placingPiece) {
          setPlacingPiece((prev) => {
            if (!prev) return prev;
            const newOffsets = rotateOffsets(prev.offsets, 1);
            const anchor = prev.snapAnchor || { r: 0, c: 0 };
            return { ...prev, offsets: newOffsets, snapCells: getCells(anchor, newOffsets) };
          });
        }
        if (drag && drag.type === "poly") {
          setDrag((prev) => {
            if (!prev) return prev;
            const newOffsets = rotateOffsets(prev.payload.offsets, 1);
            const anchor = prev.snapAnchor || { r: 0, c: 0 };
            return {
              ...prev,
              payload: { ...prev.payload, offsets: newOffsets },
              snapCells: getCells(anchor, newOffsets),
            };
          });
        }
      }
      if (e.key === "]") {
        // Clockwise for units, flip for pieces
        if (placingUnit) {
          setPlacingUnit((prev) => prev ? { ...prev, facing: ((prev.facing || 0) + 1) % 4 } : prev);
        }
        if (placingPiece) {
          setPlacingPiece((prev) => {
            if (!prev) return prev;
            const newOffsets = flipOffsets(prev.offsets);
            const anchor = prev.snapAnchor || { r: 0, c: 0 };
            return { ...prev, offsets: newOffsets, snapCells: getCells(anchor, newOffsets) };
          });
        }
        if (drag && drag.type === "poly") {
          setDrag((prev) => {
            if (!prev) return prev;
            const newOffsets = flipOffsets(prev.payload.offsets);
            const anchor = prev.snapAnchor || { r: 0, c: 0 };
            return {
              ...prev,
              payload: { ...prev.payload, offsets: newOffsets },
              snapCells: getCells(anchor, newOffsets),
            };
          });
        }
      }
      if (e.key === "Escape") {
        if (placingUnit) {
          if (placingUnit.origGridPos) {
            if (placingUnit.isPlayer) dispatch({ type: "PLACE_PLAYER_UNIT", id: placingUnit.id, pos: placingUnit.origGridPos, facing: placingUnit.origFacing || 0 });
            else dispatch({ type: "PLACE_ENEMY_UNIT", id: placingUnit.id, pos: placingUnit.origGridPos, facing: placingUnit.origFacing || 0 });
          }
          setPlacingUnit(null);
        }
        setPlacingPiece(null);
        setDrag(null);
      }
    },
    [placingPiece, placingUnit, drag, setPlacingPiece, setPlacingUnit, setDrag, camera, dispatch]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown]);

  return (
    <canvas
      ref={canvasRef}
      onWheel={handleWheel}
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onContextMenu={handleContextMenu}
      style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 1, cursor: placingUnit || placingPiece || drag ? "none" : "default" }}
    />
  );
}
