import { useEffect, useRef, useState } from 'react';
import { BubbleCanvas } from './components/BubbleCanvas';
import { ControlPanel } from './components/ControlPanel';
import { useElementSize } from './hooks/useElementSize';
import {
  buildBubbleNodes,
  clampBubbleCenter,
  createConnectionId,
  parseNumberInput,
  type BubbleNodeData,
  type ConnectionData,
} from './utils/bubbles';
import './App.css';

const BUBBLE_DIAMETER = 76;
const BUBBLE_PALETTE = [
  '#7c3aed',
  '#0f766e',
  '#ea580c',
  '#dc2626',
  '#2563eb',
  '#db2777',
  '#16a34a',
  '#ca8a04',
];
const DEFAULT_INPUT = '5, 3, 9, 1, 7';

function App() {
  // All board state stays local so the tutor can regenerate or clear the board instantly.
  const [inputText, setInputText] = useState(DEFAULT_INPUT);
  const [bubbles, setBubbles] = useState<BubbleNodeData[]>([]);
  const [connections, setConnections] = useState<ConnectionData[]>([]);
  const [connectionMode, setConnectionMode] = useState(false);
  const [directedMode, setDirectedMode] = useState(true);
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{
    bubbleId: string;
    pointerId: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const hasSeededInitialLayout = useRef(false);
  const connectionCounter = useRef(1);
  const canvasSize = useElementSize(canvasRef);

  // The first row is generated only after the board reports a real size, which keeps the layout centered.
  useEffect(() => {
    if (hasSeededInitialLayout.current) {
      return;
    }

    if (canvasSize.width === 0 || canvasSize.height === 0) {
      return;
    }

    // The warning came from seeding bubbles synchronously inside the effect body; deferring the
    // update to a microtask keeps the initial layout behavior while avoiding a cascading render.
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled || hasSeededInitialLayout.current) {
        return;
      }

      setBubbles(buildBubbleNodes(parseNumberInput(DEFAULT_INPUT), canvasSize, BUBBLE_DIAMETER, BUBBLE_PALETTE));
      hasSeededInitialLayout.current = true;
    });

    return () => {
      cancelled = true;
    };
  }, [canvasSize]);

  // Pointer events keep drag movement smooth while still letting the board stay fully native and dependency-free.
  useEffect(() => {
    if (!dragState) {
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerId !== dragState.pointerId) {
        return;
      }

      setBubbles((currentBubbles) =>
        currentBubbles.map((bubble) => {
          if (bubble.id !== dragState.bubbleId) {
            return bubble;
          }

          const nextCenter = clampBubbleCenter(
            {
              x: event.clientX - dragState.offsetX,
              y: event.clientY - dragState.offsetY,
            },
            canvasSize,
            BUBBLE_DIAMETER,
          );

          return {
            ...bubble,
            x: nextCenter.x,
            y: nextCenter.y,
          };
        }),
      );
    };

    const stopDragging = (event: PointerEvent) => {
      if (event.pointerId !== dragState.pointerId) {
        return;
      }

      setDragState(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', stopDragging);
    window.addEventListener('pointercancel', stopDragging);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', stopDragging);
      window.removeEventListener('pointercancel', stopDragging);
    };
  }, [canvasSize, dragState]);

  const generateBubbles = () => {
    const values = parseNumberInput(inputText);

    if (values.length === 0) {
      return;
    }

    // A fresh generation intentionally clears the previous canvas so the tutor starts from a clean state.
    setBubbles(buildBubbleNodes(values, canvasSize, BUBBLE_DIAMETER, BUBBLE_PALETTE));
    setConnections([]);
    setSelectedSourceId(null);
    setConnectionMode(false);
  };

  const clearCanvas = () => {
    setBubbles([]);
    setConnections([]);
    setSelectedSourceId(null);
    setConnectionMode(false);
  };

  const resetPositions = () => {
    setBubbles((currentBubbles) =>
      currentBubbles.map((bubble) => ({
        ...bubble,
        x: bubble.defaultX,
        y: bubble.defaultY,
      })),
    );
  };

  const clearConnections = () => {
    setConnections([]);
    setSelectedSourceId(null);
  };

  const removeBubble = (bubbleId: string) => {
    setBubbles((currentBubbles) => currentBubbles.filter((bubble) => bubble.id !== bubbleId));
    setConnections((currentConnections) =>
      currentConnections.filter(
        (connection) => connection.fromId !== bubbleId && connection.toId !== bubbleId,
      ),
    );

    if (selectedSourceId === bubbleId) {
      setSelectedSourceId(null);
    }
  };

  const startDragging = (
    bubbleId: string,
    event: React.PointerEvent<HTMLButtonElement>,
  ) => {
    if (connectionMode || event.button !== 0) {
      return;
    }

    const bubble = bubbles.find((candidate) => candidate.id === bubbleId);

    if (!bubble) {
      return;
    }

    setDragState({
      bubbleId,
      pointerId: event.pointerId,
      offsetX: event.clientX - bubble.x,
      offsetY: event.clientY - bubble.y,
    });

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const finishConnection = (bubbleId: string) => {
    // Temporary trace: this confirms whether click-to-connect reaches the parent state machine
    // and whether it is selecting an origin node or committing a new connection.
    console.debug('[App] finishConnection', {
      bubbleId,
      connectionMode,
      selectedSourceId,
      directedMode,
      connectionCount: connections.length,
    });

    if (!connectionMode) {
      return;
    }

    if (!selectedSourceId) {
      setSelectedSourceId(bubbleId);
      return;
    }

    if (selectedSourceId === bubbleId) {
      setSelectedSourceId(null);
      return;
    }

    setConnections((currentConnections) => {
      const alreadyExists = currentConnections.some(
        (connection) =>
          connection.fromId === selectedSourceId &&
          connection.toId === bubbleId &&
          connection.directed === directedMode,
      );

      if (alreadyExists) {
        return currentConnections;
      }

      return [
        ...currentConnections,
        {
          id: createConnectionId(connectionCounter.current++),
          fromId: selectedSourceId,
          toId: bubbleId,
          directed: directedMode,
        },
      ];
    });

    setSelectedSourceId(null);
  };

  return (
    <div className="appShell">
      <main className="appMain">
        <ControlPanel
          inputText={inputText}
          bubbleCount={bubbles.length}
          connectionCount={connections.length}
          connectionMode={connectionMode}
          directedMode={directedMode}
          onInputChange={setInputText}
          onGenerate={generateBubbles}
          onClearCanvas={clearCanvas}
          onResetPositions={resetPositions}
          onToggleConnectionMode={() => {
            // Clearing the transient source selection here avoids synchronously mutating state in an effect.
            setConnectionMode((current) => {
              const nextMode = !current;

              if (!nextMode) {
                setSelectedSourceId(null);
              }

              return nextMode;
            });
          }}
          onToggleDirectedMode={() => setDirectedMode((current) => !current)}
          onClearConnections={clearConnections}
        />

        <section className="canvasSection">
          <div
            ref={canvasRef}
            className="canvasFrame"
            onClick={(event) => {
              // Broken behavior: bubble clicks bubbled to the canvas frame and cleared the
              // origin selection immediately, so connection mode never kept the first node.
              // Fix: only clear when the frame itself is clicked, which preserves the
              // empty-space cancel gesture without interfering with bubble selection.
              if (connectionMode && event.target === event.currentTarget) {
                setSelectedSourceId(null);
              }
            }}
          >
            <BubbleCanvas
              bubbles={bubbles}
              connections={connections}
              selectedSourceId={selectedSourceId}
              canvasWidth={canvasSize.width}
              canvasHeight={canvasSize.height}
              bubbleDiameter={BUBBLE_DIAMETER}
              onBubblePointerDown={startDragging}
              onBubbleClick={finishConnection}
              onBubbleDelete={removeBubble}
              connectionMode={connectionMode}
            />

            {bubbles.length === 0 ? (
              <div className="emptyState">
                <p className="emptyState__title">No bubbles on the board yet</p>
                <p className="emptyState__body">
                  Enter values above and press Generate to place the first row of nodes.
                </p>
              </div>
            ) : null}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
