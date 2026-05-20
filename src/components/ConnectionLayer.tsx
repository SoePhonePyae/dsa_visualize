import { getConnectionEndpoints } from '../utils/geometry';
import type { BubbleNodeData, ConnectionData } from '../utils/bubbles';

interface ConnectionLayerProps {
  bubbles: BubbleNodeData[];
  connections: ConnectionData[];
  canvasWidth: number;
  canvasHeight: number;
  bubbleRadius: number;
}

// The SVG overlay keeps connector lines separate from the DOM nodes so the tutor can drag freely.
export function ConnectionLayer({
  bubbles,
  connections,
  canvasWidth,
  canvasHeight,
  bubbleRadius,
}: ConnectionLayerProps) {
  const bubbleMap = new Map(bubbles.map((bubble) => [bubble.id, bubble]));

  return (
    <svg
      className="connectionLayer"
      width={canvasWidth}
      height={canvasHeight}
      viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
      aria-hidden="true"
    >
      <defs>
        <marker
          id="connectionArrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
        </marker>
      </defs>

      {connections.map((connection) => {
        const source = bubbleMap.get(connection.fromId);
        const target = bubbleMap.get(connection.toId);

        if (!source || !target) {
          return null;
        }

        const endpoints = getConnectionEndpoints(source, target, bubbleRadius);

        return (
          <line
            key={connection.id}
            className={`connectionLayer__line${connection.directed ? ' connectionLayer__line--directed' : ''}`}
            x1={endpoints.x1}
            y1={endpoints.y1}
            x2={endpoints.x2}
            y2={endpoints.y2}
            markerEnd={connection.directed ? 'url(#connectionArrow)' : undefined}
          />
        );
      })}
    </svg>
  );
}