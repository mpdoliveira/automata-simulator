import { type Position, DIRECTIONS, DIRECTION_OFFSETS } from "../types";
import { addPositions, scalarPositions } from "../engine/operations";

type Props = {
  centerPosition: Position;
  radius?: number;
  onPointerDown: Function;
  onPointerUp: Function;
};

export default function TransitionHandles({
  centerPosition,
  radius: radious = 30,
  onPointerDown,
  onPointerUp,
}: Props) {
  return (
    <>
      {DIRECTIONS.map((direction) => {
        const pos = addPositions(
          centerPosition,
          scalarPositions(radious + 10, DIRECTION_OFFSETS[direction]),
        );
        return (
          <circle
           key={direction}
            r="4"
            cx={pos.x}
            cy={pos.y}
            onPointerDown={(e) => {
              e.stopPropagation();
              onPointerDown(direction)}}
            onPointerUp={(e) => {
              e.stopPropagation();
              onPointerUp(direction)}}
          />
        );
      })}
    </>
  );
}
