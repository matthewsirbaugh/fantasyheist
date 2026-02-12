/**
 * Action type constants for the game state reducer.
 *
 * Every dispatch call in the app should reference one of these
 * constants instead of a raw string. This gives us a single
 * source of truth, enables IDE auto-complete, and turns typos
 * into loud import errors rather than silent no-ops.
 */

// Board
export const SET_BOARD = "SET_BOARD";

// Camera
export const SET_CAMERA = "SET_CAMERA";

// Walls
export const TOGGLE_WALL = "TOGGLE_WALL";
export const SET_WALL = "SET_WALL";

// Player units
export const PLACE_PLAYER_UNIT = "PLACE_PLAYER_UNIT";
export const RETURN_PLAYER_UNIT = "RETURN_PLAYER_UNIT";

// Enemy units
export const PLACE_ENEMY_UNIT = "PLACE_ENEMY_UNIT";
export const RETURN_ENEMY_UNIT = "RETURN_ENEMY_UNIT";

// Poly pieces (movement shapes)
export const ADD_POLY = "ADD_POLY";
export const REMOVE_POLY = "REMOVE_POLY";
export const CLEAR_POLYS = "CLEAR_POLYS";
export const MOVE_POLY = "MOVE_POLY";

// Items (diamonds, keys)
export const ADD_ITEM = "ADD_ITEM";
export const REMOVE_ITEM = "REMOVE_ITEM";
export const MOVE_ITEM = "MOVE_ITEM";

// Doors
export const ADD_DOOR = "ADD_DOOR";
export const REMOVE_DOOR = "REMOVE_DOOR";
export const TOGGLE_DOOR = "TOGGLE_DOOR";
export const MOVE_DOOR = "MOVE_DOOR";

// Abilities
export const SET_ABILITY_SLOT = "SET_ABILITY_SLOT";

// Network / persistence
export const LOAD_STATE = "LOAD_STATE";
