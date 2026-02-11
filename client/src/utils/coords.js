import { CELL_SIZE } from '../constants/gameConstants.js';

export function screenToWorld(sx, sy, camera, canvas) {
  const rect = canvas.getBoundingClientRect();
  const cx = sx - rect.left;
  const cy = sy - rect.top;
  const wx = (cx - rect.width / 2) / camera.zoom + camera.x;
  const wy = (cy - rect.height / 2) / camera.zoom + camera.y;
  return { wx, wy };
}

export function worldToGrid(wx, wy) {
  return { r: Math.floor(wy / CELL_SIZE), c: Math.floor(wx / CELL_SIZE) };
}

export function worldToScreen(wx, wy, camera, canvas) {
  const rect = canvas.getBoundingClientRect();
  const sx = (wx - camera.x) * camera.zoom + rect.width / 2;
  const sy = (wy - camera.y) * camera.zoom + rect.height / 2;
  return { sx, sy };
}
