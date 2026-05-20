import type { PointerEvent as ReactPointerEvent } from 'react';
import type { BubbleNodeData } from '../utils/bubbles';

interface BubbleNodeProps {
  bubble: BubbleNodeData;
  bubbleDiameter: number;
  connectionMode: boolean;
  isSelected: boolean;
  onPointerDown: (bubbleId: string, event: ReactPointerEvent<HTMLButtonElement>) => void;
  onClick: (bubbleId: string) => void;
  onDelete: (bubbleId: string) => void;
}

// A bubble is a single draggable node. It owns presentation only; the parent keeps the state.
export function BubbleNode({
  bubble,
  bubbleDiameter,
  connectionMode,
  isSelected,
  onPointerDown,
  onClick,
  onDelete,
}: BubbleNodeProps) {
  return (
    <div
      className={`bubbleNode${isSelected ? ' bubbleNode--selected' : ''}`}
      style={{
        left: bubble.x,
        top: bubble.y,
        width: bubbleDiameter,
        height: bubbleDiameter,
      }}
    >
      <button
        type="button"
        className={`bubbleNode__bubble${connectionMode ? ' bubbleNode__bubble--connectionMode' : ''}`}
        style={{ background: bubble.color }}
        onPointerDown={(event) => onPointerDown(bubble.id, event)}
        onClick={() => {
          // Temporary trace: if connection clicks are not reaching the parent handler,
          // this log shows whether the bubble click handler fires at the node boundary.
          console.debug('[BubbleNode] bubble click', {
            bubbleId: bubble.id,
            bubbleValue: bubble.value,
            connectionMode,
            selected: isSelected,
          });
          onClick(bubble.id);
        }}
        aria-label={`Bubble ${bubble.value}`}
      >
        <span className="bubbleNode__value">{bubble.value}</span>
      </button>

      <button
        type="button"
        className="bubbleNode__delete"
        onClick={(event) => {
          // The delete affordance should never trigger drag or connection selection.
          event.stopPropagation();
          onDelete(bubble.id);
        }}
        aria-label={`Delete bubble ${bubble.value}`}
      >
        ×
      </button>
    </div>
  );
}