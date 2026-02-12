/**
 * Manages draggable floating panel positions.
 *
 * Owns all three panel position states (piece, terrain, enemy) and
 * the shared drag logic. Returns current positions plus a factory
 * function for creating per-panel drag handlers.
 */

import { useState, useEffect } from "react";

export default function usePanelDrag() {
  const [piecePanelPos, setPiecePanelPos] = useState(() => ({
    x: 40,
    y: Math.round(window.innerHeight / 2 - 190),
  }));
  const [enemyPanelPos, setEnemyPanelPos] = useState(() => ({
    x: window.innerWidth - 240,
    y: Math.round(window.innerHeight / 2 - 160),
  }));
  const [terrainPanelPos, setTerrainPanelPos] = useState(() => ({
    x: Math.round(window.innerWidth / 2 - 200),
    y: 40,
  }));
  const [panelDrag, setPanelDrag] = useState(null);

  // Map panel names to their setters for the mousemove handler
  const setterMap = {
    piece: setPiecePanelPos,
    terrain: setTerrainPanelPos,
    enemy: setEnemyPanelPos,
  };

  // Global mouseup clears any active panel drag
  useEffect(() => {
    const handleGlobalUp = () => setPanelDrag(null);
    window.addEventListener("mouseup", handleGlobalUp);
    return () => window.removeEventListener("mouseup", handleGlobalUp);
  }, []);

  // While dragging, track mouse movement and update panel position
  useEffect(() => {
    if (!panelDrag) return;
    document.body.style.cursor = "grabbing";

    const setter = setterMap[panelDrag.panel];
    const handleMove = (e) => {
      const dx = e.clientX - panelDrag.startX;
      const dy = e.clientY - panelDrag.startY;
      setter({ x: panelDrag.startLeft + dx, y: panelDrag.startTop + dy });
    };

    window.addEventListener("mousemove", handleMove);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.body.style.cursor = "";
    };
  }, [panelDrag]);

  /**
   * Creates a mousedown handler for a specific panel's drag handle.
   * Call as: makePanelDragHandler("piece", piecePanelPos)
   */
  const makePanelDragHandler = (panelName, currentPos) => (e) => {
    e.preventDefault();
    setPanelDrag({
      panel: panelName,
      startX: e.clientX,
      startY: e.clientY,
      startLeft: currentPos.x,
      startTop: currentPos.y,
    });
  };

  return {
    piecePanelPos,
    enemyPanelPos,
    terrainPanelPos,
    makePanelDragHandler,
  };
}
