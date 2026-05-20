import { assignGradientColors } from './colorGradient';

export interface BubbleNodeData {
  id: string;
  value: number;
  x: number;
  y: number;
  defaultX: number;
  defaultY: number;
  color: string;
}

export interface ConnectionData {
  id: string;
  fromId: string;
  toId: string;
  directed: boolean;
}

export interface CanvasSize {
  width: number;
  height: number;
}

// The parser accepts the common tutor input styles: commas, spaces, or new lines.
export function parseNumberInput(rawInput: string): number[] {
  return rawInput
    .split(/[,\s]+/)
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => Number(token))
    .filter((value) => Number.isFinite(value));
}

// Bubble placement uses an even row across the current board width so the initial state is readable.
// Colors are assigned by value rank: the smallest value gets the start color (cool),
// and the largest value gets the end color (warm), creating a visible gradient spectrum.
export function buildBubbleNodes(
  values: number[],
  canvasSize: CanvasSize,
  bubbleDiameter: number,
  _palette: string[], // palette param kept for API compatibility but not used
): BubbleNodeData[] {
  const safeWidth = Math.max(canvasSize.width, bubbleDiameter * 4);
  const safeHeight = Math.max(canvasSize.height, bubbleDiameter * 4);
  const horizontalPadding = Math.max(96, bubbleDiameter * 1.25);
  const rowY = Math.min(
    safeHeight - horizontalPadding,
    Math.max(horizontalPadding, Math.round(safeHeight * 0.42)),
  );
  const startX = horizontalPadding;
  const endX = Math.max(startX, safeWidth - horizontalPadding);
  const gap = values.length > 1 ? (endX - startX) / (values.length - 1) : 0;

  // Compute gradient colors based on the rank of each value in ascending order.
  const colorMap = assignGradientColors(values);

  return values.map((value, index) => {
    const x = values.length === 1 ? safeWidth / 2 : startX + gap * index;

    return {
      id: `bubble-${Date.now()}-${index}-${Math.abs(Math.round(value * 1000))}`,
      value,
      x,
      y: rowY,
      defaultX: x,
      defaultY: rowY,
      color: colorMap.get(value) || '#7c3aed', // Fallback to purple if not found
    };
  });
}

// The board stores bubble centers, so clamping keeps the center point inside the visible frame.
export function clampBubbleCenter(
  center: { x: number; y: number },
  canvasSize: CanvasSize,
  bubbleDiameter: number,
): { x: number; y: number } {
  const radius = bubbleDiameter / 2;
  const maxX = Math.max(radius, canvasSize.width - radius);
  const maxY = Math.max(radius, canvasSize.height - radius);

  return {
    x: Math.min(maxX, Math.max(radius, center.x)),
    y: Math.min(maxY, Math.max(radius, center.y)),
  };
}

// A tiny helper keeps connection ids stable and readable while the tutor adds links.
export function createConnectionId(sequenceNumber: number): string {
  return `connection-${sequenceNumber}`;
}