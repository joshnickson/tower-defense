import config from "./config";
import { gridOffset } from "./grid";

function cellCenter(col: number, row: number, ox: number, oy: number): { x: number; y: number } {
  const { cellSize } = config.grid;
  return { x: ox + col * cellSize + cellSize / 2, y: oy + row * cellSize + cellSize / 2 };
}

function tracePath(ctx: CanvasRenderingContext2D, waypoints: [number, number][], ox: number, oy: number): void {
  let started = false;
  for (const [col, row] of waypoints) {
    const { x, y } = cellCenter(col, row, ox, oy);
    if (!started) { ctx.moveTo(x, y); started = true; }
    else ctx.lineTo(x, y);
  }
}

export function drawPath(ctx: CanvasRenderingContext2D, canvasWidth: number, canvasHeight: number): void {
  const { waypoints } = config.path;
  if (waypoints.length < 2) return;

  const { cellSize } = config.grid;
  const { x: ox, y: oy } = gridOffset(canvasWidth, canvasHeight);

  ctx.save();
  ctx.lineCap = "square";
  ctx.lineJoin = "miter";

  ctx.strokeStyle = config.colors.pathBorder;
  ctx.lineWidth = cellSize - 2;
  ctx.beginPath();
  tracePath(ctx, waypoints, ox, oy);
  ctx.stroke();

  ctx.strokeStyle = config.colors.pathFill;
  ctx.lineWidth = cellSize - 8;
  ctx.beginPath();
  tracePath(ctx, waypoints, ox, oy);
  ctx.stroke();

  ctx.restore();
}
