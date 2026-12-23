import {
    type Automaton,
    type State,
    type StateId, 
    type Symbol,
    type Transition,
    type Position,
    type Direction,
    DIRECTION_OFFSETS
} from "../types.ts";


// Automata handling

export function initAutomaton (
    name : string = "Default",
    alphabet?: Set<Symbol>,
    states : Map<StateId, State> = new Map<StateId, State>(),
    statePositions : Map<StateId, Position> = new Map<StateId, Position>(),
    initialStates : Set<StateId> = new Set<StateId>(),
    finalStates : Set<StateId> = new Set<StateId>()
) : Automaton {

    let nextId = 0;
    for (const id of states.keys())  {
        if (id >= nextId) {
            nextId = id + 1;
        }
    }

    return {
        name: name,
        alphabet: alphabet,
        states: states,
        statePositions: statePositions,
        nextId: nextId,
        initialStates: initialStates,
        finalStates: finalStates
    }
}

// State handling

export function makeFinal(automaton: Automaton, stateId: StateId) : Automaton {
    if (!automaton.states.has(stateId)) return automaton;

    const newFinalStates = new Set(automaton.finalStates);
    
    if (newFinalStates.has(stateId)) {
        newFinalStates.delete(stateId)
    }
    else {
        newFinalStates.add(stateId);
    }

    return {
        ...automaton,
        finalStates: newFinalStates
    }
}

export function makeInitial(automaton: Automaton, stateId: StateId) : Automaton {
    if (!automaton.states.has(stateId)) return automaton;

    const newInitialStates = new Set(automaton.initialStates);

    if (newInitialStates.has(stateId)) {
        newInitialStates.delete(stateId);
    }
    else {
        newInitialStates.add(stateId);
    }

    return {
        ...automaton,
        initialStates: newInitialStates
    }
}

export function addState(
    automaton : Automaton = initAutomaton(),
    position?: Position,
    label?: string,
): Automaton {
    const currId = automaton.nextId;

    const newStates = new Map(automaton.states);

    if (!label) {
        label = "q" + currId
        // Possibly add a default label function to allow config preference
    }

    if (!position) {
        position = {x: 100, y: 100}
    }

    newStates.set(
        currId, 
        {
            label: label,
            transitions: new Map<Symbol, Set<StateId>>()
        }
    )

    const newStatePositions = new Map(automaton.statePositions);
    newStatePositions.set(currId, position)

    return {
        ...automaton,
        states: newStates,
        statePositions: newStatePositions,
        nextId: currId + 1
    }
}

export function rmState (
    automaton : Automaton,
    rmId : StateId
): Automaton {

    if (!automaton.states.has(rmId)) {
        return automaton;
    }

    const newStates = new Map(automaton.states);

    newStates.delete(rmId);

    for (const [id, state] of newStates) {
        const newTransitions = new Map(state.transitions);

        for (const [symbol, targets] of newTransitions) {
            const newTargets = new Set(targets)
            
            if (targets.has(rmId)) {
                newTargets.delete(rmId);

                newTransitions.set(
                    symbol,
                    newTargets
                );
            }
        }

        newStates.set(
            id,
            {
                ...state,
                transitions: newTransitions
            }
        )

    }

    const newInitialStates = new Set(automaton.initialStates)
    newInitialStates.delete(rmId);

    const newFinalStates = new Set(automaton.finalStates)
    newFinalStates.delete(rmId)

    const newStatePositions = new Map(automaton.statePositions);
    newStatePositions.delete(rmId);

    return {
        ...automaton,
        states: newStates,
        statePositions: newStatePositions,
        initialStates: newInitialStates,
        finalStates: newFinalStates
    };
}


export function mvState(
    automaton : Automaton, 
    mvId : StateId,
    position : Position
): Automaton {
    const newStatePositions = new Map(automaton.statePositions);
    newStatePositions.set(mvId, position)

    return {
        ...automaton,
        statePositions : newStatePositions
    }
}

// Transition handling

export function addTransition(
    automaton : Automaton,
    sourceId : StateId,
    symbol : Symbol,
    targetId : StateId
): Automaton | undefined {
    if (automaton.alphabet && !automaton.alphabet.has(symbol)) return undefined;

    if (!automaton.states.has(sourceId) || !automaton.states.has(targetId)) return undefined;

    const newStates = new Map(automaton.states);

    const existingState = newStates.get(sourceId);
    if (!existingState) return undefined;

    const newState = {
        ...existingState
    };

    const newTransitions = new Map(newState.transitions);
    
    const newTargets = new Set<StateId>(
        newTransitions.get(symbol) ?? []
    );

    newTargets.add(targetId);

    newTransitions.set(
        symbol,
        newTargets
    );

    newState.transitions = newTransitions;

    newStates.set(
        sourceId,
        newState
    );

    return {
        ...automaton,
        states: newStates
    }
}

export function rmTransition(
    automaton : Automaton,
    sourceId : StateId,
    symbol : Symbol,
    targetId : StateId,
): Automaton | undefined {
    if (!automaton.states.has(sourceId) || !automaton.states.has(targetId)) return undefined;

    const newStates = new Map(automaton.states);

    const existingState = newStates.get(sourceId);
    if (!existingState) return undefined;

    const newState = {
        ...existingState
    }

    const newTransitions = new Map(newState.transitions);

    if (!newTransitions.has(symbol)) return undefined;

    const newTargets = new Set(newTransitions.get(symbol));

    newTargets.delete(targetId);

    newTransitions.set(
        symbol,
        newTargets
    );

    newState.transitions = newTransitions;

    newStates.set(
        sourceId,
        newState
    );

    return {
        ...automaton,
        states: newStates
    }
}

export function stringToSymbols(raw: string) {
    return new Set(
          raw
            .split(",")
            .map((symbol) => symbol.trim())
            .filter(Boolean),
        )
}

export function upTransitionSymbols(
    automaton : Automaton,
    sourceId: StateId,
    targetId: StateId,
    symbols: Set<Symbol>
): Automaton {
    const newStates = new Map(automaton.states);
    const state = newStates.get(sourceId);

    if (!state) return automaton;

    const remainingSymbols = new Set(symbols);
    if (remainingSymbols.size === 0) {
        remainingSymbols.add("");
    }

    const newTransitions = new Map(state.transitions)

    for (const [symbol, targets] of newTransitions) {
        const newTargets = new Set(targets)
        if (remainingSymbols.has(symbol)) {
            newTargets.add(targetId);
            newTransitions.set(symbol, newTargets);
            remainingSymbols.delete(symbol)
        }
        else {
            newTargets.delete(targetId);
            if (newTargets.size === 0) {
                newTransitions.delete(symbol)
            }
            else {
                newTransitions.set(symbol, newTargets);
            }
        }
    }

    if (remainingSymbols.size !== 0) {
        for (const symbol of remainingSymbols) {
            const newTargets = new Set<StateId>()
            newTargets.add(targetId);
            newTransitions.set(symbol, newTargets);
        }
    }

    newStates.set(sourceId, {
        ...state,
        transitions: newTransitions
    });

    return {
        ...automaton,
        states: newStates
    }
}

// Get data helper function
// Some are meant to improve readability and keep the code stylistically consistent

export function getStates(automaton : Automaton): [StateId, State][] {
    return Array.from(automaton.states);
}

export function getTransitions(automaton : Automaton): Transition[] {
    const transitions:Transition[] = []
    for (const [sourceId, state] of automaton.states) {
        for (const [symbol, targets] of state.transitions) {
            for (const targetId of targets) {
                transitions.push({
                    source : sourceId,
                    symbol : symbol,
                    target : targetId
                })
            }
        }
    }
    return transitions;
}

export function getCombinedTransitions(automaton : Automaton): Transition[] {
    const combined = new Map<string, Transition>

    for (const transition of getTransitions(automaton)) {
        const key = JSON.stringify([
            transition.source,
            transition.target       
        ]);

        const existing = combined.get(key)

        if (existing) {
            existing.symbol += `, ${transition.symbol}`;
        }
        else {
            combined.set(key, {
                ...transition
            });
        }
    }
    return Array.from(combined.values());
}

export function getPosition(automaton : Automaton, stateId : StateId): Position | undefined {
    const position = automaton.statePositions.get(stateId);
    return position ? {x: position.x, y: position.y} : undefined;
}

export function addPositions(pos1 : Position, pos2 : Position): Position {
    return {
        x: pos1.x + pos2.x,
        y: pos1.y + pos2.y
    }
}

export function scalarPositions(scalar: number, pos : Position): Position {
    return {
        x: scalar * pos.x,
        y: scalar * pos.y
    }
}

export function directedPosition(
    automaton : Automaton,
    sourceId : StateId,
    direction : Direction,
    scalar?: number
): Position | undefined {
    const sourcePosition = getPosition(automaton, sourceId);
    if (!sourcePosition) return undefined;

    if (!scalar) scalar = 150;

    return addPositions(
        sourcePosition,
        scalarPositions(scalar, DIRECTION_OFFSETS[direction])
    );
}

export function getLastState(automaton : Automaton): StateId {
    return automaton.nextId - 1;
}

export function getSymbols(automaton : Automaton, sourceId : StateId, targetId: StateId) : Set<Symbol> {
    const symbols = new Set<Symbol>();
    const state = automaton.states.get(sourceId);

    if (!state) return symbols;

    for (const [symbol, targets] of state.transitions) {
        if (targets.has(targetId)) {
            symbols.add(symbol);
        }
    }

    return symbols;
}
