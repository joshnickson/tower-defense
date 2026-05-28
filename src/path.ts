import { CELL_SIZE, gridOffset } from "./grid";

// Waypoints in grid coordinates [col, row] — path runs left to right, fits within 24×14
export const WAYPOINTS: [number, number][] = [
  [0, 3],
  [5, 3],
  [5, 9],
  [12, 9],
  [12, 2],
  [18, 2],
  [18, 10],
  [23, 10],
];

function cellCenter(col: number, row: number, ox: number, oy: number): [number, number] {
  return [ox + col * CELL_SIZE + CELL_SIZE / 2, oy + row * CELL_SIZE + CELL_SIZE / 2];
}

export function drawPath(ctx: CanvasRenderingContext2D, canvasWidth: number, canvasHeight: number): void {
  if (WAYPOINTS.length < 2) return;

  const { x: ox, y: oy } = gridOffset(canvasWidth, canvasHeight);

  ctx.save();
  ctx.lineCap = "square";
  ctx.lineJoin = "miter";

  // Dark border underneath
  ctx.strokeStyle = "#7a4f1a";
  ctx.lineWidth = CELL_SIZE - 2;
  ctx.beginPath();
  ctx.moveTo(...cellCenter(...WAYPOINTS[0], ox, oy));
  for (let i = 1; i < WAYPOINTS.length; i++) {
    ctx.lineTo(...cellCenter(...WAYPOINTS[i], ox, oy));
  }
  ctx.stroke();

  // Main path colour
  ctx.strokeStyle = "#c8943a";
  ctx.lineWidth = CELL_SIZE - 8;
  ctx.beginPath();
  ctx.moveTo(...cellCenter(...WAYPOINTS[0], ox, oy));
  for (let i = 1; i < WAYPOINTS.length; i++) {
    ctx.lineTo(...cellCenter(...WAYPOINTS[i], ox, oy));
  }
  ctx.stroke();

  ctx.restore();
}
