import config from "./config";
import { gridOffset } from "./grid";

function cellCenter(col: number, row: number, ox: number, oy: number): { x: number; y: number } {
  const { cellSize } = config.grid;
  return { x: ox + col * cellSize + cellSize / 2, y: oy + row * cellSize + cellSize / 2 };
}

function tracePath(ctx: CanvasRenderingContext2D, waypoints: [number, number][], ox: number, oy: number): void {
  const pts = waypoints.map(([col, row]) => cellCenter(col, row, ox, oy));
  if (pts.length < 2) return;

  ctx.moveTo(pts[0]!.x, pts[0]!.y);

  for (let i = 1; i < pts.length - 1; i++) {
    const curr = pts[i]!;
    const next = pts[i + 1]!;
    const midX = (curr.x + next.x) / 2;
    const midY = (curr.y + next.y) / 2;
    ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
  }

  const last = pts[pts.length - 1]!;
  ctx.lineTo(last.x, last.y);
}

export function drawPath(ctx: CanvasRenderingContext2D, canvasWidth: number, canvasHeight: number): void {
  const { waypoints, pathWidth } = config.path;
  if (waypoints.length < 2) return;

  const { cellSize } = config.grid;
  const { x: ox, y: oy } = gridOffset(canvasWidth, canvasHeight);
  const widthPx = pathWidth * cellSize;

  const { cols, rows } = config.grid;

  ctx.save();
  ctx.beginPath();
  ctx.rect(ox, oy, cols * cellSize, rows * cellSize);
  ctx.clip();

  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.strokeStyle = config.colors.pathBorder;
  ctx.lineWidth = widthPx + 4;
  ctx.beginPath();
  tracePath(ctx, waypoints, ox, oy);
  ctx.stroke();

  ctx.strokeStyle = config.colors.pathFill;
  ctx.lineWidth = widthPx - 4;
  ctx.beginPath();
  tracePath(ctx, waypoints, ox, oy);
  ctx.stroke();

  ctx.restore();
}
