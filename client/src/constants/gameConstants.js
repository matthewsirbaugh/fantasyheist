import { COLORS } from './colors.js';

export const CELL_SIZE = 60;
export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 3.0;

export const BASE_SHAPES = {
  "I-2": [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }],
  "I-3": [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }, { dr: 0, dc: 2 }],
  "I-4": [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }, { dr: 0, dc: 2 }, { dr: 0, dc: 3 }],
  "L-2": [{ dr: 0, dc: 0 }, { dr: 1, dc: 0 }],
  "L-3": [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }, { dr: 1, dc: 1 }],
  "L-4": [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }, { dr: 0, dc: 2 }, { dr: 1, dc: 2 }],
  "Z-4": [{ dr: 0, dc: 0 }, { dr: 0, dc: 1 }, { dr: 1, dc: 1 }, { dr: 1, dc: 2 }],
};

export const CLASS_DATA = {
  Fighter: {
    color: COLORS.fighter,
    darkerColor: COLORS.fighterDark,
    icon: "🛡",
    tokenIcon: "🛡",
    movement: "I-2, L-3",
    passive: "Heavy Lifter",
    passiveDesc: "No penalty for carrying Large loot",
    ability: "Shield Block",
    abilityIcon: "🛡",
    abilityDesc: "Shield: Negate all damage from one enemy attack.",
    shapes: ["I-2", "L-3"],
  },
  Mage: {
    color: COLORS.mage,
    darkerColor: COLORS.mageDark,
    icon: "🌀",
    tokenIcon: "🌀",
    movement: "I-2, L-3",
    passive: "Arcane Focus",
    passiveDesc: "Cannot carry Large loot",
    ability: "Cantrips",
    abilityIcon: "🌀",
    abilityDesc: "Teleport: Move without placing a movement piece.",
    shapes: ["I-2", "L-3"],
  },
  Rogue: {
    color: COLORS.rogue,
    darkerColor: COLORS.rogueDark,
    icon: "🗡",
    tokenIcon: "🗡",
    iconOffset: -2,
    movement: "I-4, L-4, Z-4",
    passive: "Shadow Specialist",
    passiveDesc: "Unique Z-4 movement access",
    ability: "Shadow Walk",
    abilityIcon: "🗡",
    abilityDesc: "Shadow Walk: End a pursuit and move Z-4.",
    shapes: ["I-4", "L-4", "Z-4"],
  },
  Ranger: {
    color: COLORS.ranger,
    darkerColor: COLORS.rangerDark,
    icon: "🏹",
    tokenIcon: "🏹",
    movement: "I-4, L-4",
    passive: "Marksman",
    passiveDesc: "Can redirect enemy movement",
    ability: "Distraction Shot",
    abilityIcon: "🏹",
    abilityDesc: "Distraction: Choose a new direction for one enemy and move them I-2 or L-2 in that direction.",
    shapes: ["I-4", "L-4"],
  },
};

export const CLASSES = ["Fighter", "Mage", "Rogue", "Ranger"];
