interface ControlPanelProps {
  inputText: string;
  bubbleCount: number;
  connectionCount: number;
  connectionMode: boolean;
  directedMode: boolean;
  onInputChange: (value: string) => void;
  onGenerate: () => void;
  onClearCanvas: () => void;
  onResetPositions: () => void;
  onToggleConnectionMode: () => void;
  onToggleDirectedMode: () => void;
  onClearConnections: () => void;
}

// The control bar groups all tutor actions so the canvas stays uncluttered and easy to explain live.
export function ControlPanel({
  inputText,
  bubbleCount,
  connectionCount,
  connectionMode,
  directedMode,
  onInputChange,
  onGenerate,
  onClearCanvas,
  onResetPositions,
  onToggleConnectionMode,
  onToggleDirectedMode,
  onClearConnections,
}: ControlPanelProps) {
  return (
    <section className="controlPanel" aria-label="Visualization controls">
      <div className="controlPanel__group controlPanel__group--input">
        <div className="controlPanel__inputRow">
          <input
            id="number-input"
            className="controlPanel__input"
            type="text"
            value={inputText}
            onChange={(event) => onInputChange(event.target.value)}
            placeholder="5, 3, 9, 1, 7"
            aria-label="Enter numbers separated by commas or spaces"
          />
          <button type="button" className="primaryAction" onClick={onGenerate}>
            Generate
          </button>
        </div>
      </div>

      <div className="controlPanel__group controlPanel__group--buttons">
        {/*
          Fix: The requirements specify this label should display the current state
          rather than the action. Previously it showed an action-oriented label
          which could confuse tutors. We now show 'Connections Enabled' when
          connection mode is active and 'Connections Disabled' when it is not.
          Handler wiring is unchanged — clicking still toggles the mode.
        */}
        <button type="button" className="secondaryAction" onClick={onToggleConnectionMode}>
          {connectionMode ? 'Connections Enabled' : 'Connections Disabled'}
        </button>
        {/*
          Fix: Remove the visual "blue highlight" that previously indicated active
          state via a CSS class. The spec requires no highlight; the label alone
          must communicate the current mode. We therefore remove the active class
          while keeping the toggle behavior and the label text.
        */}
        <button type="button" className="secondaryAction" onClick={onToggleDirectedMode}>
          {directedMode ? 'Directed Lines' : 'Undirected Lines'}
        </button>
        <button type="button" className="secondaryAction" onClick={onClearConnections}>
          Clear Connections
        </button>
        <button type="button" className="secondaryAction" onClick={onResetPositions}>
          Reset Positions
        </button>
        <button type="button" className="dangerAction" onClick={onClearCanvas}>
          Clear Canvas
        </button>
      </div>

      <div className="controlPanel__group controlPanel__group--status">
        <div className="statusCard">
          <span className="statusCard__label">Bubbles</span>
          <strong className="statusCard__value">Nodes: {bubbleCount}</strong>
        </div>
        <div className="statusCard">
          <span className="statusCard__label">Connections</span>
          <strong className="statusCard__value">Edges: {connectionCount}</strong>
        </div>
      </div>
    </section>
  );
}