import { useState, useReducer, useEffect, useRef, useCallback, useMemo } from "react";

// ─── CONSTANTS ───
const CELL_SIZE = 60;
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 3.0;

const COLORS = {
  bg: "#0f1119",
  grid: "#1e2233",
  gridLine: "#2a3050",
  wall: "#4a3728",
  wallStroke: "#6b5340",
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
  fighter: "#e6a030",
  mage: "#a855f7",
  rogue: "#22d3ee",
  ranger: "#4ade80",
  enemy: "#ff4444",
  text: "#e2e8f0",
  panelBg: "rgba(15, 17, 25, 0.92)",
  cardBg: "rgba(22, 26, 40, 0.95)",
};

// ─── SHAPE DEFINITIONS ───
const BASE_SHAPES = {
  "I-2": [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }],
  "I-3": [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }, { dr: 0, dc: 2 }],
  "I-4": [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }, { dr: 0, dc: 2 }, { dr: 0, dc: 3 }],
  "L-2": [{ dr: 0, dc: 0 }, { dr: 1, dc: 0 }],
  "L-3": [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }, { dr: 1, dc: 1 }],
  "L-4": [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }, { dr: 0, dc: 2 }, { dr: 1, dc: 2 }],
  "Z-4": [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }, { dr: 1, dc: 1 }, { dr: 1, dc: 2 }],
};

function rotateOffsets(offsets, times) {
  let result = offsets;
  for (let i = 0; i < (times % 4); i++) {
    result = result.map(({ dr, dc }) => ({ dr: dc, dc: -dr }));
  }
  return normalizeOffsets(result);
}

function flipOffsets(offsets) {
  return normalizeOffsets(offsets.map(({ dr, dc }) => ({ dr, dc: -dc })));
}

function normalizeOffsets(offsets) {
  const minR = Math.min(...offsets.map((o) => o.dr));
  const minC = Math.min(...offsets.map((o) => o.dc));
  return offsets.map(({ dr, dc }) => ({ dr: dr - minR, dc: dc - minC }));
}

function getCells(anchor, offsets) {
  return offsets.map(({ dr, dc }) => ({ r: anchor.r + dr, c: anchor.c + dc }));
}

// ─── CLASS DATA ───
const CLASS_DATA = {
  Fighter: {
    color: COLORS.fighter,
    icon: "⚔",
    movement: "Size 2 (I-2)",
    passive: "Heavy Lifter",
    passiveDesc: "No Large carry penalty",
    ability: "Shield Block",
    abilityIcon: "🛡",
    abilityDesc: "Negate all damage from one enemy attack.",
    shapes: ["I-2"],
  },
  Mage: {
    color: COLORS.mage,
    icon: "✦",
    movement: "Size 2 (I-2)",
    passive: "Arcane Focus",
    passiveDesc: "Cannot carry Large",
    ability: "Cantrips",
    abilityIcon: "🌀",
    abilityDesc: "Choose from cantrip menu. Teleport, Invisibility, or Enchanted Boots.",
    shapes: ["I-2"],
  },
  Rogue: {
    color: COLORS.rogue,
    icon: "🗡",
    movement: "Size 4 (I-4, L-4, Z-4)",
    passive: "Shadow Specialist",
    passiveDesc: "Z-4 access (unique)",
    ability: "Shadow Walk",
    abilityIcon: "⚔",
    abilityDesc: "End Pursuit. Immediately move using a Z-4 piece.",
    shapes: ["I-4", "L-4", "Z-4"],
  },
  Ranger: {
    color: COLORS.ranger,
    icon: "➤",
    movement: "Size 4 (I-4, L-4)",
    passive: "Marksman",
    passiveDesc: "Enemy manipulation",
    ability: "Distraction Shot",
    abilityIcon: "🏹",
    abilityDesc: "Redirect closest enemy: change facing, then move I-2 or L-2.",
    shapes: ["I-4", "L-4"],
  },
};

const CLASSES = ["Fighter", "Mage", "Rogue", "Ranger"];

// ─── INITIAL STATE ───
function createInitialState(cols = 24, rows = 24) {
  return {
    board: { cols, rows },
    walls: {},
    camera: { x: (cols * CELL_SIZE) / 2, y: (rows * CELL_SIZE) / 2, zoom: 1 },
    playerUnits: CLASSES.map((cls) => ({
      id: cls.toLowerCase(),
      class: cls,
      gridPos: null,
      inTray: true,
      facing: 0,
    })),
    enemyUnits: Array.from({ length: 6 }, (_, i) => ({
      id: `enemy-${i + 1}`,
      label: `Enemy ${i + 1}`,
      gridPos: null,
      inTray: true,
      facing: 0,
    })),
    abilityCharges: { Fighter: 2, Mage: 2, Rogue: 2, Ranger: 2 },
    polyPieces: [],
    items: [],
    nextId: 1,
  };
}

// ─── REDUCER ───
function gameReducer(state, action) {
  switch (action.type) {
    case "SET_BOARD":
      return createInitialState(action.cols, action.rows);
    case "SET_CAMERA":
      return { ...state, camera: { ...state.camera, ...action.payload } };
    case "TOGGLE_WALL": {
      const key = `${action.r},${action.c}`;
      const walls = { ...state.walls };
      if (walls[key]) delete walls[key];
      else walls[key] = true;
      return { ...state, walls };
    }
    case "SET_WALL": {
      const key = `${action.r},${action.c}`;
      const walls = { ...state.walls };
      if (action.value) walls[key] = true;
      else delete walls[key];
      return { ...state, walls };
    }
    case "PLACE_PLAYER_UNIT": {
      const units = state.playerUnits.map((u) =>
        u.id === action.id ? { ...u, gridPos: action.pos, inTray: false, facing: action.facing ?? u.facing } : u
      );
      return { ...state, playerUnits: units };
    }
    case "RETURN_PLAYER_UNIT": {
      const units = state.playerUnits.map((u) =>
        u.id === action.id ? { ...u, gridPos: null, inTray: true, facing: 0 } : u
      );
      return { ...state, playerUnits: units };
    }
    case "PLACE_ENEMY_UNIT": {
      const units = state.enemyUnits.map((u) =>
        u.id === action.id ? { ...u, gridPos: action.pos, inTray: false, facing: action.facing ?? u.facing } : u
      );
      return { ...state, enemyUnits: units };
    }
    case "RETURN_ENEMY_UNIT": {
      const units = state.enemyUnits.map((u) =>
        u.id === action.id ? { ...u, gridPos: null, inTray: true, facing: 0 } : u
      );
      return { ...state, enemyUnits: units };
    }
    case "ADD_POLY": {
      return {
        ...state,
        polyPieces: [...state.polyPieces, { ...action.piece, id: state.nextId }],
        nextId: state.nextId + 1,
      };
    }
    case "REMOVE_POLY": {
      return { ...state, polyPieces: state.polyPieces.filter((p) => p.id !== action.id) };
    }
    case "MOVE_POLY": {
      return {
        ...state,
        polyPieces: state.polyPieces.map((p) =>
          p.id === action.id ? { ...p, cells: action.cells, anchor: action.anchor } : p
        ),
      };
    }
    case "ADD_ITEM": {
      return {
        ...state,
        items: [...state.items, { id: state.nextId, gridPos: action.pos }],
        nextId: state.nextId + 1,
      };
    }
    case "REMOVE_ITEM": {
      return { ...state, items: state.items.filter((i) => i.id !== action.id) };
    }
    case "MOVE_ITEM": {
      return {
        ...state,
        items: state.items.map((i) => (i.id === action.id ? { ...i, gridPos: action.pos } : i)),
      };
    }
    case "SET_ABILITY": {
      return {
        ...state,
        abilityCharges: { ...state.abilityCharges, [action.cls]: action.charges },
      };
    }
    case "LOAD_STATE":
      return { ...action.state, nextId: action.state.nextId || 1 };
    default:
      return state;
  }
}

// ─── COORDINATE UTILS ───
function screenToWorld(sx, sy, camera, canvas) {
  const rect = canvas.getBoundingClientRect();
  const cx = sx - rect.left;
  const cy = sy - rect.top;
  const wx = (cx - rect.width / 2) / camera.zoom + camera.x;
  const wy = (cy - rect.height / 2) / camera.zoom + camera.y;
  return { wx, wy };
}

function worldToGrid(wx, wy) {
  return { r: Math.floor(wy / CELL_SIZE), c: Math.floor(wx / CELL_SIZE) };
}

function worldToScreen(wx, wy, camera, canvas) {
  const rect = canvas.getBoundingClientRect();
  const sx = (wx - camera.x) * camera.zoom + rect.width / 2;
  const sy = (wy - camera.y) * camera.zoom + rect.height / 2;
  return { sx, sy };
}

// ─── BOARD CANVAS COMPONENT ───
function BoardCanvas({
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

  const { board, walls, camera, playerUnits, enemyUnits, polyPieces, items } = state;

  // Helper to draw a facing arrow on a unit token
  const drawFacingArrow = (ctx, cx, cy, radius, angle, color) => {
    const tipDist = radius + 5;
    const tipX = cx + Math.cos(angle) * tipDist;
    const tipY = cy + Math.sin(angle) * tipDist;
    const baseAngle = 0.5;
    const baseDist = radius * 0.55;
    const lx = cx + Math.cos(angle - baseAngle) * baseDist;
    const ly = cy + Math.sin(angle - baseAngle) * baseDist;
    const rx = cx + Math.cos(angle + baseAngle) * baseDist;
    const ry = cy + Math.sin(angle + baseAngle) * baseDist;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(lx, ly);
    ctx.lineTo(rx, ry);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };

  // ─── DRAW LOOP ───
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

    // Visible range
    const startC = Math.max(0, Math.floor((camX - W / 2 / zoom) / CELL_SIZE));
    const endC = Math.min(board.cols - 1, Math.ceil((camX + W / 2 / zoom) / CELL_SIZE));
    const startR = Math.max(0, Math.floor((camY - H / 2 / zoom) / CELL_SIZE));
    const endR = Math.min(board.rows - 1, Math.ceil((camY + H / 2 / zoom) / CELL_SIZE));

    // Layer 1: Grid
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

    // Layer 2: Walls
    for (const key in walls) {
      const [rs, cs] = key.split(",").map(Number);
      if (rs < startR - 1 || rs > endR + 1 || cs < startC - 1 || cs > endC + 1) continue;
      const { sx, sy } = toScreen(cs * CELL_SIZE, rs * CELL_SIZE);
      ctx.fillStyle = COLORS.wall;
      ctx.fillRect(sx, sy, cellScreen, cellScreen);
      ctx.strokeStyle = COLORS.wallStroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + 0.5, sy + 0.5, cellScreen - 1, cellScreen - 1);
    }

    // Layer 3: Poly pieces
    for (const piece of polyPieces) {
      if (drag && drag.type === "poly" && drag.payload.id === piece.id) continue;
      const fill = piece.color === "blue" ? COLORS.blue : COLORS.red;
      const stroke = piece.color === "blue" ? COLORS.blueBorder : COLORS.redBorder;
      for (const cell of piece.cells) {
        const { sx, sy } = toScreen(cell.c * CELL_SIZE, cell.r * CELL_SIZE);
        ctx.fillStyle = fill;
        ctx.fillRect(sx + 1, sy + 1, cellScreen - 2, cellScreen - 2);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2;
        ctx.strokeRect(sx + 1, sy + 1, cellScreen - 2, cellScreen - 2);
        // Window cutout
        const inset = cellScreen * 0.25;
        ctx.clearRect(sx + inset, sy + inset, cellScreen - inset * 2, cellScreen - inset * 2);
        ctx.fillStyle = COLORS.grid;
        ctx.globalAlpha = 0.5;
        ctx.fillRect(sx + inset, sy + inset, cellScreen - inset * 2, cellScreen - inset * 2);
        ctx.globalAlpha = 1;
      }
    }

    // Layer 4: Items
    for (const item of items) {
      if (drag && drag.type === "item" && drag.payload.id === item.id) continue;
      const { sx, sy } = toScreen(item.gridPos.c * CELL_SIZE, item.gridPos.r * CELL_SIZE);
      const cx = sx + cellScreen / 2;
      const cy = sy + cellScreen / 2;
      const s = cellScreen * 0.3;
      ctx.fillStyle = COLORS.itemBg;
      ctx.beginPath();
      ctx.moveTo(cx, cy - s);
      ctx.lineTo(cx + s, cy);
      ctx.lineTo(cx, cy + s);
      ctx.lineTo(cx - s, cy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = COLORS.item;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Layer 5: Units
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
      const radius = cellScreen * 0.35;
      const facing = unit.facing || 0;
      const facingAngle = facing * (Math.PI / 2); // 0=right, 1=down, 2=left, 3=up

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
        ctx.font = `${Math.round(cellScreen * 0.26)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(data.icon, cx, cy);
        // Facing arrow
        drawFacingArrow(ctx, cx, cy, radius, facingAngle, data.color);
      } else {
        ctx.fillStyle = "rgba(255,68,68,0.25)";
        ctx.fill();
        ctx.strokeStyle = COLORS.enemy;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = COLORS.enemy;
        ctx.font = `bold ${Math.round(cellScreen * 0.18)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const num = unit.id.replace("enemy-", "");
        ctx.fillText(num, cx, cy);
        // Facing arrow
        drawFacingArrow(ctx, cx, cy, radius, facingAngle, COLORS.enemy);
      }
    }

    // Placing unit preview
    if (placingUnit && placingUnit.snapCell) {
      const { sx, sy } = toScreen(placingUnit.snapCell.c * CELL_SIZE, placingUnit.snapCell.r * CELL_SIZE);
      const cx = sx + cellScreen / 2;
      const cy = sy + cellScreen / 2;
      const radius = cellScreen * 0.35;
      const facingAngle = (placingUnit.facing || 0) * (Math.PI / 2);
      const color = placingUnit.isPlayer ? CLASS_DATA[placingUnit.class]?.color || "#fff" : COLORS.enemy;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      drawFacingArrow(ctx, cx, cy, radius, facingAngle, color);
      ctx.globalAlpha = 1;
    }

    // Layer 6: Snap preview
    if (placingPiece && placingPiece.snapCells) {
      for (const cell of placingPiece.snapCells) {
        const { sx, sy } = toScreen(cell.c * CELL_SIZE, cell.r * CELL_SIZE);
        const fill = placingPiece.color === "blue" ? COLORS.blue : COLORS.red;
        const stroke = placingPiece.color === "blue" ? COLORS.blueBorder : COLORS.redBorder;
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
  }, [camera, board, walls, polyPieces, items, playerUnits, enemyUnits, drag, placingPiece, placingUnit]);

  // Animation loop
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

  // ─── EVENTS ───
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
      // Middle mouse drag
      if (midDragRef.current) {
        const dx = (e.clientX - midDragRef.current.x) / camera.zoom;
        const dy = (e.clientY - midDragRef.current.y) / camera.zoom;
        dispatch({ type: "SET_CAMERA", payload: { x: camera.x - dx, y: camera.y - dy } });
        midDragRef.current = { x: e.clientX, y: e.clientY };
        return;
      }

      // Placing unit preview
      if (placingUnit) {
        const { wx, wy } = screenToWorld(e.clientX, e.clientY, camera, canvas);
        const grid = worldToGrid(wx, wy);
        setPlacingUnit((prev) => (prev ? { ...prev, snapCell: grid } : prev));
        return;
      }

      // Placing piece preview
      if (placingPiece) {
        const { wx, wy } = screenToWorld(e.clientX, e.clientY, camera, canvas);
        const grid = worldToGrid(wx, wy);
        const cells = getCells(grid, placingPiece.offsets);
        setPlacingPiece((prev) => (prev ? { ...prev, snapCells: cells, snapAnchor: grid } : prev));
        return;
      }

      // Dragging poly or item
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

      // Wall paint drag
      if (wallPaintMode !== null) {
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

      // Middle mouse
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

      // Placing unit - commit on click
      if (placingUnit) {
        if (inBounds && !onWall) {
          if (placingUnit.isPlayer) {
            dispatch({ type: "PLACE_PLAYER_UNIT", id: placingUnit.id, pos: grid, facing: placingUnit.facing || 0 });
          } else {
            dispatch({ type: "PLACE_ENEMY_UNIT", id: placingUnit.id, pos: grid, facing: placingUnit.facing || 0 });
          }
        } else {
          // Off map or on wall → return to tray
          if (placingUnit.isPlayer) dispatch({ type: "RETURN_PLAYER_UNIT", id: placingUnit.id });
          else dispatch({ type: "RETURN_ENEMY_UNIT", id: placingUnit.id });
        }
        setPlacingUnit(null);
        return;
      }

      // Placing piece - commit
      if (placingPiece && placingPiece.snapCells) {
        const blocked = placingPiece.snapCells.some(
          (cell) => cell.r < 0 || cell.r >= board.rows || cell.c < 0 || cell.c >= board.cols || walls[`${cell.r},${cell.c}`]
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
          setPlacingPiece(null);
        }
        return;
      }

      if (!inBounds) return;

      // Check for unit under cursor → pick up into placingUnit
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

      // Check for poly piece → drag
      const hitPoly = polyPieces.find((p) => p.cells.some((c) => c.r === grid.r && c.c === grid.c));
      if (hitPoly) {
        setDrag({
          type: "poly",
          payload: hitPoly,
          screenPos: { x: e.clientX, y: e.clientY },
          snapCells: hitPoly.cells,
          snapAnchor: hitPoly.anchor,
        });
        return;
      }

      // Check for item → drag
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

      // Wall toggle
      const isWall = !!walls[`${grid.r},${grid.c}`];
      setWallPaintMode(!isWall);
      dispatch({ type: "TOGGLE_WALL", r: grid.r, c: grid.c });
    },
    [camera, board, walls, playerUnits, enemyUnits, polyPieces, items, placingPiece, placingUnit, dispatch, setDrag, setPlacingPiece, setPlacingUnit, setWallPaintMode]
  );

  const handleMouseUp = useCallback(
    (e) => {
      midDragRef.current = null;
      setWallPaintMode(null);

      if (!drag) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const { wx, wy } = screenToWorld(e.clientX, e.clientY, camera, canvas);
      const grid = worldToGrid(wx, wy);
      const inBounds = grid.r >= 0 && grid.r < board.rows && grid.c >= 0 && grid.c < board.cols;
      const onWall = inBounds && walls[`${grid.r},${grid.c}`];

      // Check if dropped over toolbar area (top 70px = destroy zone)
      const rect = canvas.getBoundingClientRect();
      const inToolbar = e.clientY - rect.top < 70;

      if (drag.type === "poly") {
        // Destroy if off-map, on toolbar, or blocked
        if (inToolbar || !inBounds) {
          dispatch({ type: "REMOVE_POLY", id: drag.payload.id });
        } else if (drag.snapAnchor) {
          const cells = getCells(drag.snapAnchor, drag.payload.offsets);
          const blocked = cells.some(
            (c) => c.r < 0 || c.r >= board.rows || c.c < 0 || c.c >= board.cols || walls[`${c.r},${c.c}`]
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
    [drag, camera, board, walls, dispatch, setDrag, setWallPaintMode]
  );

  const handleContextMenu = useCallback(
    (e) => {
      e.preventDefault();
      if (placingUnit) {
        // Cancel: return unit to original position or tray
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
      }
    },
    [placingUnit, placingPiece, drag, dispatch, setDrag, setPlacingPiece, setPlacingUnit]
  );

  const handleKeyDown = useCallback(
    (e) => {
      // Arrow key panning (step-wise: 1 cell per press)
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
      // Zoom with + / - keys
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
      // [ = Rotate
      if (e.key === "[") {
        if (placingUnit) {
          setPlacingUnit((prev) => prev ? { ...prev, facing: ((prev.facing || 0) + 1) % 4 } : prev);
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
      // ] = Flip
      if (e.key === "]") {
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
      style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", cursor: placingUnit ? "crosshair" : placingPiece ? "crosshair" : drag ? "grabbing" : "default" }}
    />
  );
}

// ─── CHARACTER CARD ───
function CharacterCard({ cls, unit, charges, dispatch, setPlacingUnit, placingUnit }) {
  const data = CLASS_DATA[cls];
  const [tooltip, setTooltip] = useState(false);

  const handleSpendCharge = () => {
    if (charges > 0) dispatch({ type: "SET_ABILITY", cls, charges: charges - 1 });
  };

  const handleRestoreCharge = (e) => {
    e.preventDefault();
    if (charges < 2) dispatch({ type: "SET_ABILITY", cls, charges: charges + 1 });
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
        padding: "10px 14px",
        width: 200,
        minHeight: 170,
        display: "flex",
        flexDirection: "column",
        gap: 4,
        backdropFilter: "blur(12px)",
        position: "relative",
        zIndex: tooltip ? 50 : 1,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 20 }}>{data.icon}</span>
        <span style={{ color: data.color, fontWeight: 700, fontSize: 14, letterSpacing: 1, textTransform: "uppercase", fontFamily: "'Courier New', monospace" }}>{cls}</span>
      </div>
      <div style={{ color: "#94a3b8", fontSize: 11, fontFamily: "monospace" }}>
        Move: {data.movement}
      </div>
      <div style={{ color: "#64748b", fontSize: 10, fontFamily: "monospace" }}>
        {data.passive}: {data.passiveDesc}
      </div>
      <div style={{ borderTop: "1px solid #ffffff10", margin: "4px 0" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ color: COLORS.text, fontSize: 11, fontWeight: 600, fontFamily: "monospace" }}>{data.ability}</span>
        <div
          style={{ display: "flex", gap: 4, marginLeft: "auto", position: "relative" }}
          onMouseEnter={() => setTooltip(true)}
          onMouseLeave={() => setTooltip(false)}
        >
          {[0, 1].map((i) => (
            <button
              key={i}
              onClick={i < charges ? handleSpendCharge : undefined}
              onContextMenu={i >= charges ? handleRestoreCharge : (e) => e.preventDefault()}
              style={{
                width: 28,
                height: 28,
                borderRadius: 6,
                border: `1px solid ${data.color}50`,
                background: i < charges ? `${data.color}20` : "transparent",
                color: i < charges ? data.color : "#333",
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
          {tooltip && (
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
      {/* Token inlay */}
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          border: `2px dashed ${unit.inTray ? data.color + "60" : "#333"}`,
          margin: "6px auto 0",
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
          <span style={{ color: data.color, fontSize: 18 }}>{data.icon}</span>
        )}
      </div>
    </div>
  );
}

// ─── ENEMY PANEL ───
function EnemyPanel({ enemyUnits, dispatch, setPlacingUnit, hovered }) {
  return (
    <div
      style={{
        overflow: "hidden",
        maxWidth: hovered ? 200 : 0,
        transition: "max-width 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
    <div
      style={{
        width: 200,
        background: COLORS.panelBg,
        backdropFilter: "blur(12px)",
        borderLeft: `1px solid ${COLORS.redSolid}30`,
        borderRadius: "10px 0 0 10px",
        padding: "16px 12px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div
        style={{
          color: COLORS.redSolid,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 1.5,
          textTransform: "uppercase",
          fontFamily: "'Courier New', monospace",
          textAlign: "center",
        }}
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
            <span style={{ color: COLORS.redSolid, fontSize: 14 }}>▶</span>
          </div>
          <span style={{ color: "#94a3b8", fontSize: 12, fontFamily: "monospace" }}>{unit.label}</span>
        </div>
      ))}
    </div>
    </div>
  );
}

// ─── PIECE TOOLBAR ───
function PieceToolbar({ hovered, pieceColor, setPieceColor, setPlacingPiece, placingPiece }) {
  const shapes = ["I-2", "I-3", "I-4", "L-2", "L-3", "L-4", "Z-4"];
  const isOpen = hovered || !!placingPiece;

  const spawnPiece = (shape) => {
    const offsets = [...BASE_SHAPES[shape]];
    setPlacingPiece({
      shape,
      color: pieceColor,
      offsets,
      snapCells: null,
      snapAnchor: null,
    });
  };

  const spawnItem = () => {
    setPlacingPiece({
      shape: "item",
      color: "gray",
      offsets: [{ dr: 0, dc: 0 }],
      snapCells: null,
      snapAnchor: null,
    });
  };

  return (
    <div
      style={{
        overflow: "hidden",
        maxHeight: isOpen ? 70 : 0,
        transition: "max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      <div
        style={{
          background: COLORS.panelBg,
          backdropFilter: "blur(12px)",
          borderBottom: `1px solid #ffffff15`,
          borderRadius: "0 0 10px 10px",
          padding: "10px 20px",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
      {shapes.map((shape) => (
        <button
          key={shape}
          onClick={() => spawnPiece(shape)}
          title={shape}
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid #ffffff15",
            borderRadius: 6,
            padding: "6px 10px",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            transition: "all 0.15s",
          }}
          onMouseOver={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
          onMouseOut={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.05)")}
        >
          <ShapeThumbnail shape={shape} color={pieceColor} />
          <span style={{ fontSize: 9, color: "#94a3b8", fontFamily: "monospace" }}>{shape}</span>
        </button>
      ))}
      <div style={{ width: 1, height: 36, background: "#ffffff15" }} />
      <button
        onClick={spawnItem}
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid #ffffff15",
          borderRadius: 6,
          padding: "6px 12px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 4,
          transition: "all 0.15s",
        }}
        onMouseOver={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
        onMouseOut={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.05)")}
      >
        <span style={{ color: COLORS.item, fontSize: 16 }}>◆</span>
        <span style={{ fontSize: 9, color: "#94a3b8", fontFamily: "monospace" }}>Item</span>
      </button>
      <div style={{ width: 1, height: 36, background: "#ffffff15" }} />
      <button
        onClick={() => setPieceColor(pieceColor === "blue" ? "red" : "blue")}
        style={{
          background: pieceColor === "blue" ? "rgba(56,140,255,0.15)" : "rgba(255,68,68,0.15)",
          border: `1px solid ${pieceColor === "blue" ? COLORS.blueBorder : COLORS.redBorder}`,
          borderRadius: 6,
          padding: "6px 12px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 6,
          transition: "all 0.2s",
        }}
      >
        <div
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            background: pieceColor === "blue" ? COLORS.blueSolid : COLORS.redSolid,
          }}
        />
        <span style={{ fontSize: 10, color: COLORS.text, fontFamily: "monospace", textTransform: "uppercase" }}>
          {pieceColor}
        </span>
      </button>
      </div>
    </div>
  );
}

function ShapeThumbnail({ shape, color }) {
  const offsets = BASE_SHAPES[shape];
  const maxR = Math.max(...offsets.map((o) => o.dr));
  const maxC = Math.max(...offsets.map((o) => o.dc));
  const s = 7;
  const g = 1;
  const w = (maxC + 1) * (s + g);
  const h = (maxR + 1) * (s + g);
  const fill = color === "blue" ? COLORS.blueSolid : COLORS.redSolid;

  return (
    <svg width={w} height={h}>
      {offsets.map(({ dr, dc }, i) => (
        <rect key={i} x={dc * (s + g)} y={dr * (s + g)} width={s} height={s} fill={fill} rx={1} />
      ))}
    </svg>
  );
}

// ─── BOARD SIZE MODAL ───
function BoardSizeModal({ onSelect }) {
  const [custom, setCustom] = useState({ cols: 24, rows: 24 });
  const presets = [
    { label: "24 × 24", cols: 24, rows: 24 },
    { label: "24 × 36", cols: 36, rows: 24 },
    { label: "30 × 30", cols: 30, rows: 30 },
    { label: "36 × 36", cols: 36, rows: 36 },
  ];

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <div
        style={{
          background: COLORS.cardBg,
          border: "1px solid #334155",
          borderRadius: 14,
          padding: "32px 40px",
          maxWidth: 420,
          width: "90%",
          backdropFilter: "blur(16px)",
        }}
      >
        <h2 style={{ color: COLORS.text, margin: "0 0 4px", fontSize: 20, fontFamily: "'Courier New', monospace", fontWeight: 700 }}>
          UNTITLED HEIST GAME
        </h2>
        <p style={{ color: "#64748b", fontSize: 12, fontFamily: "monospace", margin: "0 0 20px" }}>
          Board Prototype — Select grid size
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
          {presets.map((p) => (
            <button
              key={p.label}
              onClick={() => onSelect(p.cols, p.rows)}
              style={{
                background: "rgba(56,140,255,0.1)",
                border: "1px solid rgba(56,140,255,0.3)",
                borderRadius: 8,
                padding: "10px 18px",
                color: COLORS.blueSolid,
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "monospace",
                fontWeight: 600,
                transition: "all 0.15s",
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = "rgba(56,140,255,0.2)")}
              onMouseOut={(e) => (e.currentTarget.style.background = "rgba(56,140,255,0.1)")}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div style={{ borderTop: "1px solid #ffffff10", paddingTop: 12, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: "#64748b", fontSize: 11, fontFamily: "monospace" }}>Custom:</span>
          <input
            type="number"
            value={custom.cols}
            onChange={(e) => setCustom({ ...custom, cols: Math.max(4, Math.min(60, parseInt(e.target.value) || 4)) })}
            style={{
              width: 52,
              background: "#0f1119",
              border: "1px solid #334155",
              borderRadius: 4,
              color: COLORS.text,
              padding: "4px 8px",
              fontSize: 12,
              fontFamily: "monospace",
              textAlign: "center",
            }}
          />
          <span style={{ color: "#475569" }}>×</span>
          <input
            type="number"
            value={custom.rows}
            onChange={(e) => setCustom({ ...custom, rows: Math.max(4, Math.min(60, parseInt(e.target.value) || 4)) })}
            style={{
              width: 52,
              background: "#0f1119",
              border: "1px solid #334155",
              borderRadius: 4,
              color: COLORS.text,
              padding: "4px 8px",
              fontSize: 12,
              fontFamily: "monospace",
              textAlign: "center",
            }}
          />
          <button
            onClick={() => onSelect(custom.cols, custom.rows)}
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid #475569",
              borderRadius: 6,
              padding: "6px 14px",
              color: COLORS.text,
              cursor: "pointer",
              fontSize: 11,
              fontFamily: "monospace",
            }}
          >
            Go
          </button>
        </div>
        <div style={{ marginTop: 16, color: "#475569", fontSize: 10, fontFamily: "monospace", lineHeight: 1.6 }}>
          Controls: +/− = zoom · Arrows = pan · [ = rotate · ] = flip · Click to place/pick up · Right-click = cancel
        </div>
      </div>
    </div>
  );
}

// ─── SAVE/LOAD ───
function SaveLoadBar({ state, dispatch }) {
  const handleSave = () => {
    const data = JSON.stringify(state, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `heist-map-${state.board.cols}x${state.board.rows}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoad = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          dispatch({ type: "LOAD_STATE", state: data });
        } catch {
          alert("Invalid map file");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div style={{ position: "fixed", bottom: 12, right: 12, display: "flex", gap: 6, zIndex: 40 }}>
      <button
        onClick={handleSave}
        style={{
          background: "rgba(255,255,255,0.06)",
          border: "1px solid #ffffff15",
          borderRadius: 6,
          padding: "5px 12px",
          color: "#94a3b8",
          cursor: "pointer",
          fontSize: 10,
          fontFamily: "monospace",
        }}
      >
        💾 Save
      </button>
      <button
        onClick={handleLoad}
        style={{
          background: "rgba(255,255,255,0.06)",
          border: "1px solid #ffffff15",
          borderRadius: 6,
          padding: "5px 12px",
          color: "#94a3b8",
          cursor: "pointer",
          fontSize: 10,
          fontFamily: "monospace",
        }}
      >
        📂 Load
      </button>
    </div>
  );
}

// ─── HELP OVERLAY ───
function HelpOverlay({ show, setShow }) {
  if (!show) return null;
  return (
    <div
      onClick={() => setShow(false)}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.8)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        cursor: "pointer",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: COLORS.cardBg,
          border: "1px solid #334155",
          borderRadius: 12,
          padding: "24px 32px",
          maxWidth: 460,
          fontFamily: "monospace",
          color: "#94a3b8",
          fontSize: 12,
          lineHeight: 2,
        }}
      >
        <h3 style={{ color: COLORS.text, margin: "0 0 12px", fontSize: 16 }}>Keyboard Shortcuts</h3>
        <div><strong style={{ color: COLORS.text }}>Scroll wheel</strong> — Rotate piece/unit while placing</div>
        <div><strong style={{ color: COLORS.text }}>Arrow keys</strong> — Pan camera (1 cell per press, hold to repeat)</div>
        <div><strong style={{ color: COLORS.text }}>+ / −</strong> — Zoom in / out (keys or buttons)</div>
        <div><strong style={{ color: COLORS.text }}>Middle-click drag</strong> — Pan camera</div>
        <div><strong style={{ color: COLORS.text }}>Left-click grid</strong> — Toggle wall</div>
        <div><strong style={{ color: COLORS.text }}>Left-click + drag</strong> — Paint walls</div>
        <div><strong style={{ color: COLORS.text }}>[</strong> — Rotate piece or unit while placing</div>
        <div><strong style={{ color: COLORS.text }}>]</strong> — Flip piece while placing</div>
        <div><strong style={{ color: COLORS.text }}>Right-click / Esc</strong> — Cancel placement</div>
        <div><strong style={{ color: COLORS.text }}>?</strong> — This help</div>
        <div style={{ marginTop: 8, color: "#475569" }}>
          Click unit tokens in cards/panel to pick up, click on map to place. Click units on the map to pick up and reposition.
        </div>
        <div style={{ marginTop: 4, color: "#475569" }}>
          Drag poly pieces off-map or to toolbar to destroy. Left-click ability icons to spend charges, right-click to restore.
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ───
export default function HeistPrototype() {
  const [state, dispatch] = useReducer(gameReducer, null);
  const [showModal, setShowModal] = useState(true);
  const [drag, setDrag] = useState(null);
  const [placingPiece, setPlacingPiece] = useState(null);
  const [placingUnit, setPlacingUnit] = useState(null);
  const [pieceColor, setPieceColor] = useState("blue");
  const [topHover, setTopHover] = useState(false);
  const [rightHover, setRightHover] = useState(false);
  const [wallPaintMode, setWallPaintMode] = useState(null);
  const [showHelp, setShowHelp] = useState(false);

  // Handle placing items (they use the placing flow but dispatch differently)
  const originalSetPlacing = setPlacingPiece;
  const wrappedSetPlacing = useCallback(
    (val) => {
      originalSetPlacing(val);
    },
    [originalSetPlacing]
  );

  // Intercept placing piece commit for items
  const boardHandlePlacing = useMemo(() => {
    if (!placingPiece) return null;
    if (placingPiece.shape === "item") {
      return {
        ...placingPiece,
        onCommit: (anchor, state) => {
          dispatch({ type: "ADD_ITEM", pos: anchor });
        },
      };
    }
    return placingPiece;
  }, [placingPiece]);

  const handleSelectBoard = (cols, rows) => {
    dispatch({ type: "SET_BOARD", cols, rows });
    setShowModal(false);
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "?") setShowHelp((s) => !s);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  // Global mouseup to handle drops outside canvas
  useEffect(() => {
    const handleGlobalUp = () => {
      setWallPaintMode(null);
    };
    window.addEventListener("mouseup", handleGlobalUp);
    return () => window.removeEventListener("mouseup", handleGlobalUp);
  }, []);

  if (showModal || !state) {
    return <BoardSizeModal onSelect={handleSelectBoard} />;
  }

  // Override placing commit for items
  const handleCanvasPlacingPiece = placingPiece;
  const handleSetPlacingPiece = (val) => {
    if (typeof val === "function") {
      setPlacingPiece(val);
      return;
    }
    setPlacingPiece(val);
  };

  // Custom board mousedown handler for item placement
  const actualPlacingPiece = placingPiece;

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: COLORS.bg }}>
      <BoardCanvas
        state={state}
        dispatch={(action) => {
          // Intercept ADD_POLY to handle item vs poly
          if (action.type === "ADD_POLY" && actualPlacingPiece && actualPlacingPiece.shape === "item") {
            dispatch({ type: "ADD_ITEM", pos: action.piece.anchor });
            return;
          }
          dispatch(action);
        }}
        drag={drag}
        setDrag={setDrag}
        placingPiece={placingPiece}
        setPlacingPiece={handleSetPlacingPiece}
        placingUnit={placingUnit}
        setPlacingUnit={setPlacingUnit}
        wallPaintMode={wallPaintMode}
        setWallPaintMode={setWallPaintMode}
      />

      {/* Top toolbar zone */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 30,
        }}
        onMouseEnter={() => setTopHover(true)}
        onMouseLeave={() => setTopHover(false)}
      >
        {/* Invisible trigger strip */}
        <div style={{ height: 12, width: 300 }} />
        <PieceToolbar
          hovered={topHover}
          pieceColor={pieceColor}
          setPieceColor={setPieceColor}
          setPlacingPiece={setPlacingPiece}
          placingPiece={placingPiece}
        />
      </div>

      {/* Right enemy panel zone */}
      <div
        style={{
          position: "fixed",
          top: "50%",
          right: 0,
          transform: "translateY(-50%)",
          zIndex: 30,
          display: "flex",
          alignItems: "center",
        }}
        onMouseEnter={() => setRightHover(true)}
        onMouseLeave={() => setRightHover(false)}
      >
        {/* Invisible trigger strip */}
        <div style={{ width: 14, height: 200 }} />
        <EnemyPanel
          enemyUnits={state.enemyUnits}
          dispatch={dispatch}
          setPlacingUnit={setPlacingUnit}
          hovered={rightHover}
        />
      </div>

      {/* Character Cards */}
      <div
        style={{
          position: "fixed",
          bottom: 12,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          gap: 10,
          zIndex: 30,
        }}
      >
        {CLASSES.map((cls) => (
          <CharacterCard
            key={cls}
            cls={cls}
            unit={state.playerUnits.find((u) => u.class === cls)}
            charges={state.abilityCharges[cls]}
            dispatch={dispatch}
            setPlacingUnit={setPlacingUnit}
            placingUnit={placingUnit}
          />
        ))}
      </div>

      {/* Zoom controls */}
      <div style={{ position: "fixed", top: 8, right: 12, display: "flex", gap: 4, zIndex: 40, alignItems: "center" }}>
        <button
          onClick={() => dispatch({ type: "SET_CAMERA", payload: { zoom: Math.max(MIN_ZOOM, state.camera.zoom / 1.2) } })}
          style={{
            width: 30, height: 30, borderRadius: 6,
            background: "rgba(255,255,255,0.06)", border: "1px solid #ffffff15",
            color: "#94a3b8", cursor: "pointer", fontSize: 16, fontFamily: "monospace",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >−</button>
        <span style={{ color: "#64748b", fontSize: 11, fontFamily: "monospace", minWidth: 40, textAlign: "center" }}>
          {(state.camera.zoom * 100).toFixed(0)}%
        </span>
        <button
          onClick={() => dispatch({ type: "SET_CAMERA", payload: { zoom: Math.min(MAX_ZOOM, state.camera.zoom * 1.2) } })}
          style={{
            width: 30, height: 30, borderRadius: 6,
            background: "rgba(255,255,255,0.06)", border: "1px solid #ffffff15",
            color: "#94a3b8", cursor: "pointer", fontSize: 16, fontFamily: "monospace",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >+</button>
      </div>

      {/* Info bar */}
      <div
        style={{
          position: "fixed",
          top: 8,
          left: 12,
          color: "#475569",
          fontSize: 10,
          fontFamily: "monospace",
          zIndex: 20,
        }}
      >
        {state.board.cols}×{state.board.rows} · Arrows=pan · +/−=zoom · [=rotate · ]=flip · ? for help
      </div>

      <SaveLoadBar state={state} dispatch={dispatch} />
      <HelpOverlay show={showHelp} setShow={setShowHelp} />

      {/* Help button */}
      <button
        onClick={() => setShowHelp(true)}
        style={{
          position: "fixed",
          bottom: 12,
          left: 12,
          width: 28,
          height: 28,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.06)",
          border: "1px solid #ffffff15",
          color: "#64748b",
          fontSize: 13,
          cursor: "pointer",
          fontFamily: "monospace",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 40,
        }}
      >
        ?
      </button>
    </div>
  );
}
