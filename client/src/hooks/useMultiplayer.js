/**
 * Manages all multiplayer state and Socket.io room lifecycle.
 *
 * Owns:
 * - Room connection state (roomCode, peerCount, isInRoom, lobbyError)
 * - Room lifecycle handlers (create, join, leave)
 * - wrappedDispatch: intercepts special actions (item/key/door placement)
 *   and broadcasts non-local actions to peers via Socket.io
 * - Socket event listeners (remote actions, peer join/leave)
 * - State snapshot emission for late joiners
 *
 * Accepts:
 *   dispatch      – raw useReducer dispatch (local state only)
 *   state         – current game state (used for snapshots)
 *   placingPiece  – current piece being placed (used for action interception)
 *   setShowModal  – callback to toggle the board-size modal from room events
 *
 * Returns:
 *   roomCode, peerCount, lobbyError, isInRoom,
 *   handleCreateRoom, handleJoinRoom, handleLeaveRoom,
 *   wrappedDispatch
 */

import { useState, useCallback, useEffect, useRef } from "react";
import {
  SET_BOARD, LOAD_STATE,
  ADD_POLY, ADD_ITEM, ADD_DOOR,
} from "../state/actionTypes.js";
import {
  connectSocket, disconnectSocket, getSocket,
  shouldSync, shouldSnapshot,
} from "../socket/socketManager.js";

// ── Pure helper: intercept special piece placements ────────────
/**
 * Converts a generic ADD_POLY action into the correct domain action
 * when the player is placing an item, key, or door.
 *
 * @param {object} action   – the original dispatched action
 * @param {object|null} placingPiece – current placingPiece state
 * @returns {object} – the (possibly transformed) action
 */
export function interceptAction(action, placingPiece) {
  if (action.type !== ADD_POLY || !placingPiece) return action;

  // Item placements (diamond, emerald, white-diamond, key, silver-key)
  const ITEM_SHAPES = { item: "diamond", emerald: "emerald", "white-diamond": "white-diamond", key: "key", "silver-key": "silver-key" };
  if (ITEM_SHAPES[placingPiece.shape]) {
    return { type: ADD_ITEM, pos: action.piece.anchor, itemType: ITEM_SHAPES[placingPiece.shape] };
  }

  // Door placement (gold or silver, open or closed)
  const doorMatch = placingPiece.shape.match(/^(silver-)?door-(closed|open)$/);
  if (doorMatch) {
    return {
      type: ADD_DOOR,
      pos: action.piece.anchor,
      orientation: action.piece.cells.some((c) => c.r !== action.piece.cells[0].r)
        ? "vertical"
        : "horizontal",
      doorType: doorMatch[2],
      doorColor: doorMatch[1] ? "silver" : "gold",
    };
  }

  return action;
}

// ── Hook ───────────────────────────────────────────────────────

export default function useMultiplayer({ dispatch, state, placingPiece, setShowModal }) {
  // Room state
  const [roomCode, setRoomCode] = useState(null);
  const [peerCount, setPeerCount] = useState(0);
  const [lobbyError, setLobbyError] = useState(null);
  const [isInRoom, setIsInRoom] = useState(false);
  const snapshotNeeded = useRef(false);

  // --- Room lifecycle handlers ---

  const handleCreateRoom = useCallback(() => {
    const socket = connectSocket();
    socket.emit("create-room", ({ code, peerCount: pc }) => {
      setRoomCode(code);
      setPeerCount(pc);
      setIsInRoom(true);
      setShowModal(true);
      setLobbyError(null);
    });
  }, [setShowModal]);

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
        dispatch({ type: LOAD_STATE, state: roomState });
        setShowModal(false);
      } else {
        setShowModal(true);
      }
    });
  }, [dispatch, setShowModal]);

  const handleLeaveRoom = useCallback(() => {
    disconnectSocket();
    setRoomCode(null);
    setPeerCount(0);
    setIsInRoom(false);
    setShowModal(true);
  }, [setShowModal]);

  // --- Dispatch wrapper: intercept + local dispatch + socket broadcast ---

  const wrappedDispatch = useCallback(
    (action) => {
      const finalAction = interceptAction(action, placingPiece);

      dispatch(finalAction);

      if (isInRoom && shouldSync(finalAction)) {
        const socket = getSocket();
        socket.emit("game-action", finalAction);

        if (shouldSnapshot(finalAction)) {
          snapshotNeeded.current = true;
        }
      }
    },
    [placingPiece, isInRoom, dispatch]
  );

  // --- Socket event listeners ---

  useEffect(() => {
    if (!isInRoom) return;
    const socket = getSocket();

    const handleRemoteAction = (action) => {
      dispatch(action);
      if (action.type === SET_BOARD || action.type === LOAD_STATE) {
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
  }, [isInRoom, dispatch, setShowModal]);

  // --- State snapshot for late joiners ---

  useEffect(() => {
    if (!isInRoom || !state || !snapshotNeeded.current) return;
    const socket = getSocket();
    socket.emit("state-snapshot", state);
    snapshotNeeded.current = false;
  }, [state, isInRoom]);

  return {
    roomCode,
    peerCount,
    lobbyError,
    isInRoom,
    handleCreateRoom,
    handleJoinRoom,
    handleLeaveRoom,
    wrappedDispatch,
  };
}
