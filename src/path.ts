import { CELL_SIZE } from "./grid";

// Waypoints in grid coordinates [col, row] — path runs left to right
export const WAYPOINTS: [number, number][] = [
  [0, 3],
  [5, 3],
  [5, 8],
  [12, 8],
  [12, 2],
  [18, 2],
  [18, 10],
  [25, 10],
];

function cellCenter(col: number, row: number): [number, number] {
  return [col * CELL_SIZE + CELL_SIZE / 2, row * CELL_SIZE + CELL_SIZE / 2];
}

export function drawPath(ctx: CanvasRenderingContext2D): void {
  if (WAYPOINTS.length < 2) return;

  ctx.save();
  ctx.lineCap = "square";
  ctx.lineJoin = "miter";

  // Dark border underneath
  ctx.strokeStyle = "#7a4f1a";
  ctx.lineWidth = CELL_SIZE - 2;
  ctx.beginPath();
  ctx.moveTo(...cellCenter(...WAYPOINTS[0]));
  for (let i = 1; i < WAYPOINTS.length; i++) {
    ctx.lineTo(...cellCenter(...WAYPOINTS[i]));
  }
  ctx.stroke();

  // Main path fill colour
  ctx.strokeStyle = "#c8943a";
  ctx.lineWidth = CELL_SIZE - 8;
  ctx.beginPath();
  ctx.moveTo(...cellCenter(...WAYPOINTS[0]));
  for (let i = 1; i < WAYPOINTS.length; i++) {
    ctx.lineTo(...cellCenter(...WAYPOINTS[i]));
  }
  ctx.stroke();

  ctx.restore();
}
