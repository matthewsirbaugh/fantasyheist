import { io } from "socket.io-client";
import { SET_CAMERA, SET_BOARD, LOAD_STATE } from "../state/actionTypes.js";

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io({ autoConnect: false });
  }
  return socket;
}

export function connectSocket() {
  const s = getSocket();
  if (!s.connected) s.connect();
  return s;
}

export function disconnectSocket() {
  if (socket && socket.connected) {
    socket.disconnect();
  }
}

const LOCAL_ONLY_ACTIONS = new Set([SET_CAMERA]);

export function shouldSync(action) {
  return !LOCAL_ONLY_ACTIONS.has(action.type);
}

const SNAPSHOT_ACTIONS = new Set([SET_BOARD, LOAD_STATE]);

export function shouldSnapshot(action) {
  return SNAPSHOT_ACTIONS.has(action.type);
}
