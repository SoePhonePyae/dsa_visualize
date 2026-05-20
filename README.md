# DSA Drag-and-Drop Visualizer

This is a front-end-only tutoring tool for demonstrating data structures and algorithms visually. Tutors can generate numbered bubbles, drag them freely across a large canvas, and create connections between nodes to explain linked lists, trees, graphs, or any custom arrangement.

## Run Locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open the local Vite URL shown in the terminal.

## Scripts

- `npm run dev` starts the Vite dev server.
- `npm run build` type-checks and builds the app for production.
- `npm run lint` runs ESLint across the project.

## Folder Structure

- `src/App.tsx` - application state and top-level layout.
- `src/components/` - control panel, canvas, bubbles, and connection overlay.
- `src/hooks/` - reusable hooks such as canvas measurement.
- `src/utils/` - parsing, layout, and geometry helpers.

## Notes

- The app is intentionally client-side only.
- SVG is used for connector lines so they update instantly as bubbles move.
