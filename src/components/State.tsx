import type { Position, StateId } from "../types";
import { useRef, useState } from "react";
import Transition from "./Transition";

type Props = {
  label?: string;
  id: number;
  isFinal?: boolean;
  isSelected?: boolean;
  position: Position;
  onSelect: Function;
  onMoveState: Function;
  onTransitionStart: Function;
  onTransitionEnd: Function;
  onQuickAdd: Function;
  onMakeFinal: Function;
  size?: number;
};

export default function State({
  label,
  id,
  position,
  onSelect,
  onMoveState,
  onTransitionStart,
  onTransitionEnd,
  onQuickAdd,
  onMakeFinal,
  isSelected = false,
  isFinal = false,
  size = 30,
}: Props) {
  let fill = "white";
  if (isSelected) {
    fill = "blue";
  }

  const outerSize = size + 10;

  const xRef = useRef(0);
  const yRef = useRef(0);
  const moveRef = useRef(false);

  function handleMoveStart(e: React.PointerEvent<SVGCircleElement>) {
    moveRef.current = true;
    xRef.current = position.x - e.clientX;
    yRef.current = position.y - e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
    onSelect(id);
  }

  function handleMove(e: React.PointerEvent<SVGCircleElement>) {
    if (moveRef.current) {
      const newPosition = {
        x: e.clientX + xRef.current,
        y: e.clientY + yRef.current,
      };
      onMoveState(id, newPosition);
    }
  }

  function handleMoveEnd(e: React.PointerEvent<SVGCircleElement>) {
    moveRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  }

  const [isHovered, setHovered] = useState(false);
  function handleHover() {
    setHovered(true);
  }

  function handleEndHover() {
    setHovered(false);
  }

  const transitionAnchorRef = useRef("");
  function handleTransitionStart(anchorId: string) {
    transitionAnchorRef.current = anchorId;
    onTransitionStart(id);
  }

  function handleTransitionEnd(anchorId: string) {
    if (transitionAnchorRef.current === anchorId) {
      console.log("quick")
      onQuickAdd(id, anchorId);
    }
    else {
      console.log("trans")
      onTransitionEnd(id);
    }
  }

  return (
    <g onPointerEnter={handleHover} onPointerLeave={handleEndHover}>
      <circle
        r={outerSize}
        fill="transparent"
        cx={position.x}
        cy={position.y}
      />
      <g
        onPointerDown={handleMoveStart}
        onPointerMove={handleMove}
        onPointerUp={handleMoveEnd}
        onDoubleClick={() => onMakeFinal(id)}
      >
        <circle
          r={size}
          cx={position.x}
          cy={position.y}
          fill={fill}
          stroke="black"
          strokeWidth="1"
        />
        {isFinal && (
          <circle
            r={size - 3}
            cx={position.x}
            cy={position.y}
            fill={fill}
            stroke="black"
            strokeWidth="1"
          />
        )}
      </g>
      <text x={position.x} y={position.y}>
        {label}
      </text>
      {isHovered && !moveRef.current && (
        <>
          <circle
            r="4"
            cx={position.x}
            cy={position.y - outerSize}
            onPointerDown={() => handleTransitionStart("n")}
            onPointerUp={() => handleTransitionEnd("n")}
          />
          <circle
            r="4"
            cx={position.x + outerSize}
            cy={position.y}
            onPointerDown={() => handleTransitionStart("e")}
            onPointerUp={() => handleTransitionEnd("e")}
          />
          <circle
            r="4"
            cx={position.x}
            cy={position.y + outerSize}
            onPointerDown={() => handleTransitionStart("s")}
            onPointerUp={() => handleTransitionEnd("s")}
          />
          <circle
            r="4"
            cx={position.x - outerSize}
            cy={position.y}
            onPointerDown={() => handleTransitionStart("w")}
            onPointerUp={() => handleTransitionEnd("w")}
          />
        </>
      )}
    </g>
  );
}
