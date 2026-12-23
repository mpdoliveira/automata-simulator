
// types for readability
export type Symbol = string;
export type StateId = number;
export type Position = {
    x : number;
    y : number;
}

// types for eficient operation
export type State = {
    label: string;
    transitions : Map<Symbol, Set<StateId>>;
}

export type Automaton = {
    name : string;
    alphabet?: Set<Symbol>;
    states : Map<StateId, State>;
    statePositions: Map<StateId, Position>;
    nextId : number;
    initialStates : Set<StateId>;
    finalStates : Set<StateId>;
}

// types for execution management

export type Transition = {
    source : StateId;
    target : StateId;
    symbol : Symbol;
}

export type Step = {
    type : "symbol" | "epsilon";
    symbol?: Symbol;
    before : StateId[];
    transitions : Transition[];
    after : StateId[];
}

export type RunResult = {
    accepted : boolean;
    steps?: Step[];
    error?: string;
}

export type Direction = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw";

export const DIRECTIONS = [
  "n",
  "ne",
  "e",
  "se",
  "s",
  "sw",
  "w",
  "nw",
] as const satisfies readonly Direction[];

const diag = 0.70710678118;

export const DIRECTION_OFFSETS: Record<Direction, Position> = {
    n: {x: 0, y: -1},
    ne: {x: diag, y:-diag},
    e: {x: 1, y: 0},
    se: {x: diag, y: diag},
    s: {x: 0, y: 1},
    sw: {x: -diag, y: diag},
    w: {x: -1, y: 0},
    nw: {x: -diag, y: -diag},
}