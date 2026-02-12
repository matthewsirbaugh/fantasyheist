/**
 * BoardCanvas — the primary game board component.
 *
 * Renders a full-viewport <canvas> and owns all mouse / keyboard
 * interaction for placing, moving, and manipulating game objects.
 * Actual pixel drawing is delegated to drawBoard() (see drawBoard.js).
 *
 * Responsibilities:
 *   - requestAnimationFrame render loop
 *   - Camera pan (middle-drag, arrow keys), zoom (+/−, scroll)
 *   - Placing & picking up units, poly pieces, items, doors
 *   - Wall painting mode
 *   - Piece rotation ([) and flip (])
 */

import { useEffect, useRef, useCallback } from "react";
import { CELL_SIZE, MIN_ZOOM, MAX_ZOOM } from "../../constants/gameConstants.js";
import { screenToWorld, worldToGrid } from "../../utils/coords.js";
import { rotateOffsets, flipOffsets, getCells } from "../../utils/shapes.js";
import {
  SET_CAMERA, SET_WALL,
  PLACE_PLAYER_UNIT, RETURN_PLAYER_UNIT,
  PLACE_ENEMY_UNIT, RETURN_ENEMY_UNIT,
  ADD_POLY, REMOVE_POLY, MOVE_POLY,
  REMOVE_ITEM, MOVE_ITEM,
  REMOVE_DOOR, TOGGLE_DOOR,
} from "../../state/actionTypes.js";
import getDoorCells from "./getDoorCells.js";
import drawBoard from "./drawBoard.js";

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
  const paintValueRef = useRef(null); // tracks paint vs erase for current stroke

  const { board, walls, camera, playerUnits, enemyUnits, polyPieces, items } = state;
  const doors = state.doors || [];

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    drawBoard(ctx, canvas.width, canvas.height, {
      camera, board, walls, polyPieces, items, doors,
      playerUnits, enemyUnits,
      drag, placingPiece, placingUnit,
    });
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
        dispatch({ type: SET_CAMERA, payload: { x: camera.x - dx, y: camera.y - dy } });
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
          dispatch({ type: SET_WALL, r: grid.r, c: grid.c, value: paintValueRef.current });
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
        if (inBounds) {
          if (placingUnit.isPlayer) {
            dispatch({ type: PLACE_PLAYER_UNIT, id: placingUnit.id, pos: grid, facing: placingUnit.facing || 0 });
          } else {
            dispatch({ type: PLACE_ENEMY_UNIT, id: placingUnit.id, pos: grid, facing: placingUnit.facing || 0 });
          }
        } else {
          if (placingUnit.isPlayer) dispatch({ type: RETURN_PLAYER_UNIT, id: placingUnit.id });
          else dispatch({ type: RETURN_ENEMY_UNIT, id: placingUnit.id });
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
            type: ADD_POLY,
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
        // Decide paint vs erase for the entire stroke based on first cell
        paintValueRef.current = walls[key] ? false : wallPaintMode;
        dispatch({ type: SET_WALL, r: grid.r, c: grid.c, value: paintValueRef.current });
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
        dispatch({ type: REMOVE_POLY, id: hitPoly.id });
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
        dispatch({ type: REMOVE_ITEM, id: hitItem.id });
        const ITEM_PICKUP = {
          diamond:         { shape: "item",          color: "gray" },
          key:             { shape: "key",           color: "door" },
          "silver-key":    { shape: "silver-key",    color: "silver" },
          emerald:         { shape: "emerald",       color: "gray" },
          "white-diamond": { shape: "white-diamond", color: "gray" },
        };
        const pickup = ITEM_PICKUP[hitItem.itemType] || ITEM_PICKUP.diamond;
        setPlacingPiece({
          shape: pickup.shape,
          color: pickup.color,
          offsets: [{ dr: 0, dc: 0 }],
          snapCells: [grid],
          snapAnchor: grid,
        });
        return;
      }

      // Hit door — pick up for repositioning
      const hitDoor = doors.find((d) => {
        const cells = getDoorCells(d);
        return cells.some((cell) => cell.r === grid.r && cell.c === grid.c);
      });
      if (hitDoor) {
        dispatch({ type: REMOVE_DOOR, id: hitDoor.id });
        const doorType = hitDoor.doorType || "closed";
        const isSilver = hitDoor.doorColor === "silver";
        const prefix = isSilver ? "silver-" : "";
        const offsets = hitDoor.orientation === "horizontal"
          ? [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }]
          : [{ dr: 0, dc: 0 }, { dr: 1, dc: 0 }];
        setPlacingPiece({
          shape: `${prefix}door-${doorType === "open" ? "open" : "closed"}`,
          color: isSilver ? "silver" : "door",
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
          dispatch({ type: REMOVE_POLY, id: drag.payload.id });
        } else if (drag.snapAnchor) {
          const cells = getCells(drag.snapAnchor, drag.payload.offsets);
          const blocked = cells.some(
            (c) => c.r < 0 || c.r >= board.rows || c.c < 0 || c.c >= board.cols
          );
          if (blocked) {
            dispatch({ type: REMOVE_POLY, id: drag.payload.id });
          } else {
            dispatch({ type: MOVE_POLY, id: drag.payload.id, cells, anchor: drag.snapAnchor });
          }
        }
      } else if (drag.type === "item") {
        if (inToolbar || !inBounds) {
          dispatch({ type: REMOVE_ITEM, id: drag.payload.id });
        } else if (!onWall) {
          dispatch({ type: MOVE_ITEM, id: drag.payload.id, pos: grid });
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
          if (placingUnit.isPlayer) dispatch({ type: PLACE_PLAYER_UNIT, id: placingUnit.id, pos: placingUnit.origGridPos, facing: placingUnit.origFacing || 0 });
          else dispatch({ type: PLACE_ENEMY_UNIT, id: placingUnit.id, pos: placingUnit.origGridPos, facing: placingUnit.origFacing || 0 });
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
          dispatch({ type: MOVE_POLY, id: drag.payload.id, cells: drag.payload.cells, anchor: drag.payload.anchor });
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
        dispatch({ type: TOGGLE_DOOR, id: hitDoor.id });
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
        dispatch({ type: SET_CAMERA, payload: { x: camera.x + dx, y: camera.y + dy } });
        return;
      }
      if (e.key === "=" || e.key === "+") {
        e.preventDefault();
        const newZoom = Math.min(MAX_ZOOM, camera.zoom * 1.15);
        dispatch({ type: SET_CAMERA, payload: { zoom: newZoom } });
        return;
      }
      if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        const newZoom = Math.max(MIN_ZOOM, camera.zoom / 1.15);
        dispatch({ type: SET_CAMERA, payload: { zoom: newZoom } });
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
            if (placingUnit.isPlayer) dispatch({ type: PLACE_PLAYER_UNIT, id: placingUnit.id, pos: placingUnit.origGridPos, facing: placingUnit.origFacing || 0 });
            else dispatch({ type: PLACE_ENEMY_UNIT, id: placingUnit.id, pos: placingUnit.origGridPos, facing: placingUnit.origFacing || 0 });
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
