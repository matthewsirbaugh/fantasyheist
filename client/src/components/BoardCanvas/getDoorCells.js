/**
 * Returns the grid cells occupied by a door based on its position
 * and orientation. A door always spans exactly two cells.
 *
 * @param {{ gridPos: { r: number, c: number }, orientation: string }} door
 * @returns {{ r: number, c: number }[]}
 */
export default function getDoorCells(door) {
  const { r, c } = door.gridPos;
  if (door.orientation === "horizontal") return [{ r, c }, { r, c: c + 1 }];
  return [{ r, c }, { r: r + 1, c }];
}
