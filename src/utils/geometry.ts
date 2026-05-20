import type { BubbleNodeData } from './bubbles';

interface ConnectionEndpoints {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

// Connector endpoints stop at the bubble perimeter so the line visually touches the node edge.
export function getConnectionEndpoints(
  source: BubbleNodeData,
  target: BubbleNodeData,
  bubbleRadius: number,
): ConnectionEndpoints {
  const deltaX = target.x - source.x;
  const deltaY = target.y - source.y;
  const distance = Math.hypot(deltaX, deltaY) || 1;
  const unitX = deltaX / distance;
  const unitY = deltaY / distance;

  return {
    x1: source.x + unitX * bubbleRadius,
    y1: source.y + unitY * bubbleRadius,
    x2: target.x - unitX * bubbleRadius,
    y2: target.y - unitY * bubbleRadius,
  };
}