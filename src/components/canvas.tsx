import { useRef } from "react";

import type { Automaton, StateId, Position, Direction } from "../types.tsx";

import State from "./State.tsx";
import Transition from "./Transition.tsx";
import {
  getPosition,
  getCombinedTransitions,
  getStates,
  directedPosition,
} from "../engine/operations.ts";

type Props = {
  automaton: Automaton;
  selectedStates: Set<StateId>;
  onSelect: Function;
  onDelete: Function;
  onMoveState: Function;
  onAddTransition: Function;
  onQuickAdd: Function;
  onMakeFinal: Function;
  onUpdateSymbols: Function;
};

export default function Canvas({
  automaton,
  selectedStates,
  onSelect,
  onDelete,
  onMoveState,
  onAddTransition,
  onQuickAdd,
  onMakeFinal,
  onUpdateSymbols,
}: Props) {
  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Delete") {
      onDelete();
    }
  }

  const sourceIdRef = useRef<StateId | null>(null);

  function handleTransitionStart(sourceId: StateId) {
    sourceIdRef.current = sourceId;
  }

  function handleTransitionEnd(targetId: StateId) {
    onAddTransition(sourceIdRef.current, targetId);
  }

  const targetPosition = useRef<Position | null>(null);
  function handleQuickAdd(sourceId: StateId, direction: Direction) {
    const pos = directedPosition(automaton, sourceId, direction);
    if (!pos) return;
    targetPosition.current = pos;

    console.log(targetPosition.current);

    onQuickAdd(sourceId, targetPosition.current);
    targetPosition.current = null;
  }

  return (
    <div tabIndex={0} onKeyDown={handleKeyDown}>
      <svg width="100%" height="100%">
        {getCombinedTransitions(automaton).map((transition) => {
          const sourcePosition = getPosition(automaton, transition.source);
          const targetPosition = getPosition(automaton, transition.target);

          if (!sourcePosition || !targetPosition) return null;

          return (
            <Transition
              sourcePosition={sourcePosition}
              symbol={transition.symbol}
              targetPosition={targetPosition}
              onUpdateSymbols={(symbols: string) =>
                onUpdateSymbols(transition.source, transition.target, symbols)
              }
            />
          );
        })}
        {Array.from(automaton.initialStates).map((stateId) => {
          const targetPosition = getPosition(automaton, stateId);
          if (!targetPosition) return null;
          return <Transition targetPosition={targetPosition} />;
        })}
        {getStates(automaton).map(([stateId, state]) => {
          const pos = getPosition(automaton, stateId);
          if (!pos) return null;

          return (
            <State
              label={state.label}
              id={stateId}
              isFinal={automaton.finalStates.has(stateId)}
              isSelected={selectedStates.has(stateId)}
              position={pos}
              onSelect={onSelect}
              onMoveState={onMoveState}
              onTransitionStart={handleTransitionStart}
              onTransitionEnd={handleTransitionEnd}
              onQuickAdd={handleQuickAdd}
              onMakeFinal={onMakeFinal}
            />
          );
        })}
      </svg>
    </div>
  );
}
