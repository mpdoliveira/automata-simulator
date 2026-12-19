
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

export type Direction = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw"

export const DIRECTION_OFFSETS: Record<Direction, Position> = {
    n: {x: 0, y: -150},
    ne: {x: 150, y:-150},
    e: {x: 150, y: 0},
    se: {x: 150, y: 150},
    s: {x: 0, y: 150},
    sw: {x: -150, y: 150},
    w: {x: -150, y: 0},
    nw: {x: -150, y: -150},
}