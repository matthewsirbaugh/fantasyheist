import createInitialState from './initialState.js';

export default function gameReducer(state, action) {
  switch (action.type) {
    case "SET_BOARD":
      return createInitialState(action.cols, action.rows);
    case "SET_CAMERA":
      return { ...state, camera: { ...state.camera, ...action.payload } };
    case "TOGGLE_WALL": {
      const key = `${action.r},${action.c}`;
      const walls = { ...state.walls };
      if (walls[key]) delete walls[key];
      else walls[key] = true;
      return { ...state, walls };
    }
    case "SET_WALL": {
      const key = `${action.r},${action.c}`;
      const walls = { ...state.walls };
      if (action.value) walls[key] = true;
      else delete walls[key];
      return { ...state, walls };
    }
    case "PLACE_PLAYER_UNIT": {
      const units = state.playerUnits.map((u) =>
        u.id === action.id ? { ...u, gridPos: action.pos, inTray: false, facing: action.facing ?? u.facing } : u
      );
      return { ...state, playerUnits: units };
    }
    case "RETURN_PLAYER_UNIT": {
      const units = state.playerUnits.map((u) =>
        u.id === action.id ? { ...u, gridPos: null, inTray: true, facing: 0 } : u
      );
      return { ...state, playerUnits: units };
    }
    case "PLACE_ENEMY_UNIT": {
      const units = state.enemyUnits.map((u) =>
        u.id === action.id ? { ...u, gridPos: action.pos, inTray: false, facing: action.facing ?? u.facing } : u
      );
      return { ...state, enemyUnits: units };
    }
    case "RETURN_ENEMY_UNIT": {
      const units = state.enemyUnits.map((u) =>
        u.id === action.id ? { ...u, gridPos: null, inTray: true, facing: 0 } : u
      );
      return { ...state, enemyUnits: units };
    }
    case "ADD_POLY": {
      return {
        ...state,
        polyPieces: [...state.polyPieces, { ...action.piece, id: state.nextId }],
        nextId: state.nextId + 1,
      };
    }
    case "REMOVE_POLY": {
      return { ...state, polyPieces: state.polyPieces.filter((p) => p.id !== action.id) };
    }
    case "CLEAR_POLYS": {
      return { ...state, polyPieces: [] };
    }
    case "MOVE_POLY": {
      return {
        ...state,
        polyPieces: state.polyPieces.map((p) =>
          p.id === action.id ? { ...p, cells: action.cells, anchor: action.anchor } : p
        ),
      };
    }
    case "ADD_ITEM": {
      return {
        ...state,
        items: [...state.items, { id: state.nextId, gridPos: action.pos }],
        nextId: state.nextId + 1,
      };
    }
    case "REMOVE_ITEM": {
      return { ...state, items: state.items.filter((i) => i.id !== action.id) };
    }
    case "MOVE_ITEM": {
      return {
        ...state,
        items: state.items.map((i) => (i.id === action.id ? { ...i, gridPos: action.pos } : i)),
      };
    }
    case "SET_ABILITY_SLOT": {
      const slots = [...(state.abilityCharges[action.cls] || [true, true])];
      slots[action.slotIndex] = !slots[action.slotIndex];
      return {
        ...state,
        abilityCharges: { ...state.abilityCharges, [action.cls]: slots },
      };
    }
    case "LOAD_STATE": {
      const loaded = action.state;
      const abilityCharges = { ...loaded.abilityCharges };
      for (const cls of Object.keys(abilityCharges)) {
        const v = abilityCharges[cls];
        if (typeof v === "number") {
          abilityCharges[cls] = v >= 2 ? [true, true] : v >= 1 ? [true, false] : [false, false];
        }
      }
      return { ...loaded, nextId: loaded.nextId || 1, abilityCharges };
    }
    default:
      return state;
  }
}
