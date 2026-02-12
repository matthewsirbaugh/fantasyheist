import { useState, useReducer, useEffect, useCallback, useRef } from "react";
import { COLORS } from "./constants/colors.js";
import { CLASSES, MIN_ZOOM, MAX_ZOOM } from "./constants/gameConstants.js";
import gameReducer from "./state/gameReducer.js";
import { connectSocket, disconnectSocket, getSocket, shouldSync, shouldSnapshot } from "./socket/socketManager.js";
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

  // Color cycle tracking
  const colorCycleRef = useRef(0);

  // Multiplayer state
  const [roomCode, setRoomCode] = useState(null);
  const [peerCount, setPeerCount] = useState(0);
  const [lobbyError, setLobbyError] = useState(null);
  const [isInRoom, setIsInRoom] = useState(false);
  const snapshotNeeded = useRef(false);

  // --- Room lifecycle ---

  const handleCreateRoom = useCallback(() => {
    const socket = connectSocket();
    socket.emit("create-room", ({ code, peerCount: pc }) => {
      setRoomCode(code);
      setPeerCount(pc);
      setIsInRoom(true);
      setShowModal(true);
      setLobbyError(null);
    });
  }, []);

  const handleJoinRoom = useCallback((code) => {
    const socket = connectSocket();
    socket.emit("join-room", code, ({ error, code: rc, peerCount: pc, state: roomState }) => {
      if (error) {
        setLobbyError(error);
        return;
      }
      setRoomCode(rc);
      setPeerCount(pc);
      setIsInRoom(true);
      setLobbyError(null);
      if (roomState) {
        dispatch({ type: "LOAD_STATE", state: roomState });
        setShowModal(false);
      } else {
        setShowModal(true);
      }
    });
  }, []);

  const handleLeaveRoom = useCallback(() => {
    disconnectSocket();
    setRoomCode(null);
    setPeerCount(0);
    setIsInRoom(false);
    setShowModal(true);
  }, []);

  // --- Board selection (host) ---

  const handleSelectBoard = (cols, rows) => {
    wrappedDispatch({ type: "SET_BOARD", cols, rows });
    setShowModal(false);
  };

  // --- Dispatch wrapper: local + socket broadcast ---

  const wrappedDispatch = useCallback(
    (action) => {
      let finalAction = action;

      // Intercept item placement (diamond)
      if (action.type === "ADD_POLY" && placingPiece?.shape === "item") {
        finalAction = { type: "ADD_ITEM", pos: action.piece.anchor, itemType: "diamond" };
      }

      // Intercept key placement
      if (action.type === "ADD_POLY" && placingPiece?.shape === "key") {
        finalAction = { type: "ADD_ITEM", pos: action.piece.anchor, itemType: "key" };
      }

      // Intercept door placement
      if (action.type === "ADD_POLY" && (placingPiece?.shape === "door-closed" || placingPiece?.shape === "door-open")) {
        const doorType = placingPiece.shape === "door-open" ? "open" : "closed";
        finalAction = {
          type: "ADD_DOOR",
          pos: action.piece.anchor,
          orientation: action.piece.cells.some((c) => c.r !== action.piece.cells[0].r) ? "vertical" : "horizontal",
          doorType,
        };
      }

      dispatch(finalAction);

      if (isInRoom && shouldSync(finalAction)) {
        const socket = getSocket();
        socket.emit("game-action", finalAction);

        if (shouldSnapshot(finalAction)) {
          snapshotNeeded.current = true;
        }
      }
    },
    [placingPiece, isInRoom]
  );

  // --- Socket event listeners ---

  useEffect(() => {
    if (!isInRoom) return;
    const socket = getSocket();

    const handleRemoteAction = (action) => {
      dispatch(action);
      if (action.type === "SET_BOARD" || action.type === "LOAD_STATE") {
        setShowModal(false);
      }
    };

    const handlePeerJoined = ({ peerCount: pc }) => setPeerCount(pc);
    const handlePeerLeft = ({ peerCount: pc }) => setPeerCount(pc);

    socket.on("game-action", handleRemoteAction);
    socket.on("peer-joined", handlePeerJoined);
    socket.on("peer-left", handlePeerLeft);

    return () => {
      socket.off("game-action", handleRemoteAction);
      socket.off("peer-joined", handlePeerJoined);
      socket.off("peer-left", handlePeerLeft);
    };
  }, [isInRoom]);

  // --- State snapshot for late joiners ---

  useEffect(() => {
    if (!isInRoom || !state || !snapshotNeeded.current) return;
    const socket = getSocket();
    socket.emit("state-snapshot", state);
    snapshotNeeded.current = false;
  }, [state, isInRoom]);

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
        // Also update held piece color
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

  // --- Global mouse up ---

  useEffect(() => {
    const handleGlobalUp = () => {
      setPanelDrag(null);
    };
    window.addEventListener("mouseup", handleGlobalUp);
    return () => window.removeEventListener("mouseup", handleGlobalUp);
  }, []);

  // --- Panel drag ---

  useEffect(() => {
    if (!panelDrag) return;
    document.body.style.cursor = "grabbing";
    const handleMove = (e) => {
      const dx = e.clientX - panelDrag.startX;
      const dy = e.clientY - panelDrag.startY;
      if (panelDrag.panel === "piece") {
        setPiecePanelPos({ x: panelDrag.startLeft + dx, y: panelDrag.startTop + dy });
      } else if (panelDrag.panel === "terrain") {
        setTerrainPanelPos({ x: panelDrag.startLeft + dx, y: panelDrag.startTop + dy });
      } else {
        setEnemyPanelPos({ x: panelDrag.startLeft + dx, y: panelDrag.startTop + dy });
      }
    };
    window.addEventListener("mousemove", handleMove);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.body.style.cursor = "";
    };
  }, [panelDrag]);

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
          onDragStart={(e) => {
            e.preventDefault();
            setPanelDrag({
              panel: "piece",
              startX: e.clientX,
              startY: e.clientY,
              startLeft: piecePanelPos.x,
              startTop: piecePanelPos.y,
            });
          }}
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
          onDragStart={(e) => {
            e.preventDefault();
            setPanelDrag({
              panel: "terrain",
              startX: e.clientX,
              startY: e.clientY,
              startLeft: terrainPanelPos.x,
              startTop: terrainPanelPos.y,
            });
          }}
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
          onDragStart={(e) => {
            e.preventDefault();
            setPanelDrag({
              panel: "enemy",
              startX: e.clientX,
              startY: e.clientY,
              startLeft: enemyPanelPos.x,
              startTop: enemyPanelPos.y,
            });
          }}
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
            wrappedDispatch({ type: "CLEAR_POLYS" });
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
