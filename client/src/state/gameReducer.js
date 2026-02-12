import createInitialState from './initialState.js';
import {
  SET_BOARD, SET_CAMERA, TOGGLE_WALL, SET_WALL,
  PLACE_PLAYER_UNIT, RETURN_PLAYER_UNIT,
  PLACE_ENEMY_UNIT, RETURN_ENEMY_UNIT,
  ADD_POLY, REMOVE_POLY, CLEAR_POLYS, MOVE_POLY,
  ADD_ITEM, REMOVE_ITEM, MOVE_ITEM,
  ADD_DOOR, REMOVE_DOOR, TOGGLE_DOOR, MOVE_DOOR,
  SET_ABILITY_SLOT, LOAD_STATE,
} from './actionTypes.js';

export default function gameReducer(state, action) {
  switch (action.type) {
    case SET_BOARD:
      return createInitialState(action.cols, action.rows);
    case SET_CAMERA:
      return { ...state, camera: { ...state.camera, ...action.payload } };
    case TOGGLE_WALL: {
      const key = `${action.r},${action.c}`;
      const walls = { ...state.walls };
      if (walls[key]) delete walls[key];
      else walls[key] = action.texture || "wood";
      return { ...state, walls };
    }
    case SET_WALL: {
      const key = `${action.r},${action.c}`;
      const walls = { ...state.walls };
      if (action.value) walls[key] = typeof action.value === "string" ? action.value : "wood";
      else delete walls[key];
      return { ...state, walls };
    }
    case PLACE_PLAYER_UNIT: {
      const units = state.playerUnits.map((u) =>
        u.id === action.id ? { ...u, gridPos: action.pos, inTray: false, facing: action.facing ?? u.facing } : u
      );
      return { ...state, playerUnits: units };
    }
    case RETURN_PLAYER_UNIT: {
      const units = state.playerUnits.map((u) =>
        u.id === action.id ? { ...u, gridPos: null, inTray: true, facing: 0 } : u
      );
      return { ...state, playerUnits: units };
    }
    case PLACE_ENEMY_UNIT: {
      const units = state.enemyUnits.map((u) =>
        u.id === action.id ? { ...u, gridPos: action.pos, inTray: false, facing: action.facing ?? u.facing } : u
      );
      return { ...state, enemyUnits: units };
    }
    case RETURN_ENEMY_UNIT: {
      const units = state.enemyUnits.map((u) =>
        u.id === action.id ? { ...u, gridPos: null, inTray: true, facing: 0 } : u
      );
      return { ...state, enemyUnits: units };
    }
    case ADD_POLY: {
      return {
        ...state,
        polyPieces: [...state.polyPieces, { ...action.piece, id: state.nextId }],
        nextId: state.nextId + 1,
      };
    }
    case REMOVE_POLY: {
      return { ...state, polyPieces: state.polyPieces.filter((p) => p.id !== action.id) };
    }
    case CLEAR_POLYS: {
      return { ...state, polyPieces: [] };
    }
    case MOVE_POLY: {
      return {
        ...state,
        polyPieces: state.polyPieces.map((p) =>
          p.id === action.id ? { ...p, cells: action.cells, anchor: action.anchor } : p
        ),
      };
    }
    case ADD_ITEM: {
      return {
        ...state,
        items: [...state.items, { id: state.nextId, gridPos: action.pos, itemType: action.itemType || "diamond" }],
        nextId: state.nextId + 1,
      };
    }
    case REMOVE_ITEM: {
      return { ...state, items: state.items.filter((i) => i.id !== action.id) };
    }
    case MOVE_ITEM: {
      return {
        ...state,
        items: state.items.map((i) => (i.id === action.id ? { ...i, gridPos: action.pos } : i)),
      };
    }
    case ADD_DOOR: {
      return {
        ...state,
        doors: [...(state.doors || []), {
          id: state.nextId,
          gridPos: action.pos,
          orientation: action.orientation || "horizontal",
          doorType: action.doorType || "closed",
          doorColor: action.doorColor || "gold",
        }],
        nextId: state.nextId + 1,
      };
    }
    case REMOVE_DOOR: {
      return { ...state, doors: (state.doors || []).filter((d) => d.id !== action.id) };
    }
    case TOGGLE_DOOR: {
      return {
        ...state,
        doors: (state.doors || []).map((d) =>
          d.id === action.id ? { ...d, doorType: d.doorType === "closed" ? "open" : "closed" } : d
        ),
      };
    }
    case MOVE_DOOR: {
      return {
        ...state,
        doors: (state.doors || []).map((d) =>
          d.id === action.id ? { ...d, gridPos: action.pos } : d
        ),
      };
    }
    case SET_ABILITY_SLOT: {
      const slots = [...(state.abilityCharges[action.cls] || [true, true])];
      slots[action.slotIndex] = !slots[action.slotIndex];
      return {
        ...state,
        abilityCharges: { ...state.abilityCharges, [action.cls]: slots },
      };
    }
    case LOAD_STATE: {
      const loaded = action.state;
      const abilityCharges = { ...loaded.abilityCharges };
      for (const cls of Object.keys(abilityCharges)) {
        const v = abilityCharges[cls];
        if (typeof v === "number") {
          abilityCharges[cls] = v >= 2 ? [true, true] : v >= 1 ? [true, false] : [false, false];
        }
      }
      // Backward compat: walls that are `true` become "wood"
      const walls = { ...loaded.walls };
      for (const key of Object.keys(walls)) {
        if (walls[key] === true) walls[key] = "wood";
      }
      // Backward compat: doors with `open` boolean → doorType
      const doors = (loaded.doors || []).map((d) => {
        if (d.doorType) return d;
        return { ...d, doorType: d.open ? "open" : "closed" };
      });
      // Backward compat: items without itemType default to "diamond"
      const items = (loaded.items || []).map((i) => i.itemType ? i : { ...i, itemType: "diamond" });
      return { ...loaded, nextId: loaded.nextId || 1, abilityCharges, walls, doors, items };
    }
    default:
      return state;
  }
}
