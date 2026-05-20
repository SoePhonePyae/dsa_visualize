import type { PointerEvent as ReactPointerEvent } from 'react';
import { BubbleNode } from './BubbleNode';
import { ConnectionLayer } from './ConnectionLayer';
import type { BubbleNodeData, ConnectionData } from '../utils/bubbles';

interface BubbleCanvasProps {
  bubbles: BubbleNodeData[];
  connections: ConnectionData[];
  selectedSourceId: string | null;
  canvasWidth: number;
  canvasHeight: number;
  bubbleDiameter: number;
  connectionMode: boolean;
  onBubblePointerDown: (bubbleId: string, event: ReactPointerEvent<HTMLButtonElement>) => void;
  onBubbleClick: (bubbleId: string) => void;
  onBubbleDelete: (bubbleId: string) => void;
}

// This component only paints the board surface. The parent owns state; this layer just renders it.
export function BubbleCanvas({
  bubbles,
  connections,
  selectedSourceId,
  canvasWidth,
  canvasHeight,
  bubbleDiameter,
  connectionMode,
  onBubblePointerDown,
  onBubbleClick,
  onBubbleDelete,
}: BubbleCanvasProps) {
  return (
    <>
      <ConnectionLayer
        bubbles={bubbles}
        connections={connections}
        canvasWidth={canvasWidth}
        canvasHeight={canvasHeight}
        bubbleRadius={bubbleDiameter / 2}
      />

      <div className="bubbleLayer" aria-label="Draggable bubbles">
        {bubbles.map((bubble) => (
          <BubbleNode
            key={bubble.id}
            bubble={bubble}
            bubbleDiameter={bubbleDiameter}
            connectionMode={connectionMode}
            isSelected={selectedSourceId === bubble.id}
            onPointerDown={onBubblePointerDown}
            onClick={onBubbleClick}
            onDelete={onBubbleDelete}
          />
        ))}
      </div>
    </>
  );
}