import { CELL_SIZE, CLASSES } from '../constants/gameConstants.js';

export default function createInitialState(cols = 24, rows = 24) {
  return {
    board: { cols, rows },
    walls: {},
    camera: { x: (cols * CELL_SIZE) / 2, y: (rows * CELL_SIZE) / 2, zoom: 0.5 },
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
    abilityCharges: { Fighter: [true, true], Mage: [true, true], Rogue: [true, true], Ranger: [true, true] },
    polyPieces: [],
    items: [],
    doors: [],
    nextId: 1,
  };
}
