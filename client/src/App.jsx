import { useState, useReducer, useEffect, useRef } from "react";
import { COLORS } from "./constants/colors.js";
import { CLASSES, MIN_ZOOM, MAX_ZOOM } from "./constants/gameConstants.js";
import gameReducer from "./state/gameReducer.js";
import { SET_BOARD, SET_CAMERA, CLEAR_POLYS } from "./state/actionTypes.js";
import usePanelDrag from "./hooks/usePanelDrag.js";
import useMultiplayer from "./hooks/useMultiplayer.js";
import BoardCanvas from "./components/BoardCanvas/BoardCanvas.jsx";
import CharacterCard from "./components/CharacterCard/CharacterCard.jsx";
import EnemyPanel from "./components/EnemyPanel/EnemyPanel.jsx";
import PieceToolbar from "./components/PieceToolbar/PieceToolbar.jsx";
import TerrainPanel from "./components/TerrainPanel/TerrainPanel.jsx";
import BoardSizeModal from "./components/BoardSizeModal/BoardSizeModal.jsx";
import SaveLoadBar from "./components/SaveLoadBar/SaveLoadBar.jsx";
import HelpOverlay from "./components/HelpOverlay/HelpOverlay.jsx";
import Lobby from "./components/Lobby/Lobby.jsx";
import RoomBanner from "./components/RoomBanner/RoomBanner.jsx";

const COLOR_CYCLE = ["rogue", "ranger", "mage", "fighter"];

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, null);
  const [showModal, setShowModal] = useState(true);
  const [drag, setDrag] = useState(null);
  const [placingPiece, setPlacingPiece] = useState(null);
  const [placingUnit, setPlacingUnit] = useState(null);
  const [pieceColor, setPieceColor] = useState("none");
  const [wallPaintMode, setWallPaintMode] = useState(null); // "wood", "stone", or null
  const [showHelp, setShowHelp] = useState(false);

  // Color cycle tracking
  const colorCycleRef = useRef(0);

  // Draggable panel positions
  const { piecePanelPos, enemyPanelPos, terrainPanelPos, makePanelDragHandler } = usePanelDrag();

  // Multiplayer: room state, lifecycle, wrappedDispatch
  const {
    roomCode, peerCount, lobbyError, isInRoom,
    handleCreateRoom, handleJoinRoom, handleLeaveRoom,
    wrappedDispatch,
  } = useMultiplayer({ dispatch, state, placingPiece, setShowModal });

  // --- Board selection (host) ---

  const handleSelectBoard = (cols, rows) => {
    wrappedDispatch({ type: SET_BOARD, cols, rows });
    setShowModal(false);
  };

  // --- Keyboard shortcuts (?, L, P) ---

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "?") {
        setShowHelp((s) => !s);
        return;
      }
      if (e.key === "l" || e.key === "L") {
        const nextIndex = (colorCycleRef.current + 1) % COLOR_CYCLE.length;
        colorCycleRef.current = nextIndex;
        const nextColor = COLOR_CYCLE[nextIndex];
        setPieceColor(nextColor);
        setPlacingPiece((prev) => prev ? { ...prev, color: nextColor } : prev);
        return;
      }
      if (e.key === "p" || e.key === "P") {
        setPieceColor("enemy");
        setPlacingPiece((prev) => prev ? { ...prev, color: "enemy" } : prev);
        return;
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  // --- Render: Lobby ---

  if (!isInRoom) {
    return <Lobby onCreateRoom={handleCreateRoom} onJoinRoom={handleJoinRoom} error={lobbyError} />;
  }

  // --- Render: Board size modal (host picks, or joiner waits) ---

  if (showModal || !state) {
    return <BoardSizeModal onSelect={handleSelectBoard} />;
  }

  // --- Render: Game ---

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: COLORS.bg }}>
      <BoardCanvas
        state={state}
        dispatch={wrappedDispatch}
        drag={drag}
        setDrag={setDrag}
        placingPiece={placingPiece}
        setPlacingPiece={setPlacingPiece}
        placingUnit={placingUnit}
        setPlacingUnit={setPlacingUnit}
        wallPaintMode={wallPaintMode}
        setWallPaintMode={setWallPaintMode}
      />

      {/* Piece Toolbar */}
      <div
        style={{
          position: "fixed",
          left: piecePanelPos.x,
          top: piecePanelPos.y,
          zIndex: 30,
          boxShadow: "0 0 12px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08)",
          borderRadius: "10px 0 0 10px",
        }}
      >
        <PieceToolbar
          pieceColor={pieceColor}
          setPieceColor={setPieceColor}
          setPlacingPiece={setPlacingPiece}
          onDragStart={makePanelDragHandler("piece", piecePanelPos)}
        />
      </div>

      {/* Terrain Panel */}
      <div
        style={{
          position: "fixed",
          left: terrainPanelPos.x,
          top: terrainPanelPos.y,
          zIndex: 30,
          boxShadow: "0 0 12px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08)",
          borderRadius: "10px",
        }}
      >
        <TerrainPanel
          wallPaintMode={wallPaintMode}
          setWallPaintMode={setWallPaintMode}
          setPlacingPiece={setPlacingPiece}
          onDragStart={makePanelDragHandler("terrain", terrainPanelPos)}
        />
      </div>

      {/* Enemy Panel */}
      <div
        style={{
          position: "fixed",
          left: enemyPanelPos.x,
          top: enemyPanelPos.y,
          zIndex: 30,
          boxShadow: "0 0 12px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,68,68,0.15)",
          borderRadius: "10px 0 0 10px",
        }}
      >
        <EnemyPanel
          enemyUnits={state.enemyUnits}
          dispatch={wrappedDispatch}
          setPlacingUnit={setPlacingUnit}
          onDragStart={makePanelDragHandler("enemy", enemyPanelPos)}
        />
      </div>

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
            dispatch={wrappedDispatch}
            setPlacingUnit={setPlacingUnit}
            placingUnit={placingUnit}
          />
        ))}
      </div>

      <div style={{ position: "fixed", top: 8, right: 12, display: "flex", gap: 4, zIndex: 40, alignItems: "center" }}>
        <button
          onClick={() => dispatch({ type: SET_CAMERA, payload: { zoom: Math.max(MIN_ZOOM, state.camera.zoom / 1.2) } })}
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
          onClick={() => dispatch({ type: SET_CAMERA, payload: { zoom: Math.min(MAX_ZOOM, state.camera.zoom * 1.2) } })}
          style={{
            width: 30, height: 30, borderRadius: 6,
            background: "rgba(255,255,255,0.06)", border: "1px solid #ffffff15",
            color: "#94a3b8", cursor: "pointer", fontSize: 16, fontFamily: "monospace",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >+</button>
      </div>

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
        {state.board.cols}×{state.board.rows} · L=cycle color · P=enemy · [=rotate · ]=flip · ? for help
      </div>

      <SaveLoadBar state={state} dispatch={wrappedDispatch} onReset={() => setShowModal(true)} />
      <HelpOverlay show={showHelp} setShow={setShowHelp} />

      {roomCode && (
        <RoomBanner roomCode={roomCode} peerCount={peerCount} onLeave={handleLeaveRoom} />
      )}

      <div style={{ position: "fixed", bottom: 12, left: 12, display: "flex", gap: 6, zIndex: 40, alignItems: "center" }}>
        <button
          onClick={() => setShowHelp(true)}
          style={{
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
          }}
        >
          ?
        </button>
        <button
          onClick={() => {
            if (state.polyPieces.length === 0) return;
            wrappedDispatch({ type: CLEAR_POLYS });
          }}
          style={{
            height: 28,
            borderRadius: 6,
            background: "rgba(255,255,255,0.06)",
            border: "1px solid #ffffff15",
            color: "#94a3b8",
            fontSize: 10,
            cursor: "pointer",
            fontFamily: "monospace",
            padding: "0 10px",
            display: "flex",
            alignItems: "center",
            gap: 4,
            transition: "all 0.15s",
          }}
          onMouseOver={(e) => { e.currentTarget.style.background = "rgba(255,80,80,0.15)"; e.currentTarget.style.borderColor = "rgba(255,80,80,0.4)"; e.currentTarget.style.color = "#ff6b6b"; }}
          onMouseOut={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.borderColor = "#ffffff15"; e.currentTarget.style.color = "#94a3b8"; }}
          title="Remove all movement pieces from the board"
        >
          ✕ Clear Pieces
        </button>
      </div>
    </div>
  );
}
