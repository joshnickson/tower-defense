import config from "./config";
import { gridOffset } from "./grid";
import { Enemy } from "./enemy";
import { Projectile } from "./projectile";

export class Tower {
  col: number;
  row: number;
  private cooldown: number = 0;

  constructor(col: number, row: number) {
    this.col = col;
    this.row = row;
  }

  // Targets the enemy that has traveled the farthest (closest to end).
  // Returns a new Projectile if fired this frame, otherwise null.
  update(dt: number, enemies: Enemy[], canvasWidth: number, canvasHeight: number): Projectile | null {
    this.cooldown -= dt;
    if (this.cooldown > 0) return null;

    const { x: ox, y: oy } = gridOffset(canvasWidth, canvasHeight);
    const { cellSize } = config.grid;
    const rangePx = config.tower.range * cellSize;
    const cx = ox + this.col * cellSize + cellSize / 2;
    const cy = oy + this.row * cellSize + cellSize / 2;

    let target: Enemy | null = null;
    for (const e of enemies) {
      if (Math.hypot(e.x - cx, e.y - cy) <= rangePx) {
        if (!target || e.progress > target.progress) target = e;
      }
    }

    if (!target) return null;

    this.cooldown = 1 / config.tower.fireRate;
    return new Projectile(cx, cy, target);
  }
}

// Computes path-blocked cells in grid space — canvas-size independent since
// waypoints are fixed grid coords and cellSize never changes.
export function buildPathCells(): Set<string> {
  const { pathWidth, waypoints } = config.path;
  const { cols, rows } = config.grid;
  const halfWidth = Math.floor(pathWidth / 2);
  const SAMPLES = 20;

  const wps = waypoints.map(([c, r]) => ({ x: c + 0.5, y: r + 0.5 }));
  const n = wps.length;
  const pts: { x: number; y: number }[] = [wps[0]!];

  if (n >= 3) {
    for (let i = 1; i < n - 1; i++) {
      const p0 = i === 1
        ? wps[0]!
        : { x: (wps[i - 1]!.x + wps[i]!.x) / 2, y: (wps[i - 1]!.y + wps[i]!.y) / 2 };
      const p1 = wps[i]!;
      const p2 = { x: (wps[i]!.x + wps[i + 1]!.x) / 2, y: (wps[i]!.y + wps[i + 1]!.y) / 2 };
      for (let s = 1; s <= SAMPLES; s++) {
        const t = s / SAMPLES, mt = 1 - t;
        pts.push({ x: mt*mt*p0.x + 2*mt*t*p1.x + t*t*p2.x, y: mt*mt*p0.y + 2*mt*t*p1.y + t*t*p2.y });
      }
    }
    const lm = { x: (wps[n - 2]!.x + wps[n - 1]!.x) / 2, y: (wps[n - 2]!.y + wps[n - 1]!.y) / 2 };
    for (let s = 1; s <= SAMPLES; s++) {
      const t = s / SAMPLES;
      pts.push({ x: lm.x + (wps[n - 1]!.x - lm.x) * t, y: lm.y + (wps[n - 1]!.y - lm.y) * t });
    }
  }

  const cells = new Set<string>();
  for (const pt of pts) {
    const col = Math.floor(pt.x), row = Math.floor(pt.y);
    for (let dc = -halfWidth; dc <= halfWidth; dc++) {
      for (let dr = -halfWidth; dr <= halfWidth; dr++) {
        const c = col + dc, r = row + dr;
        if (c >= 0 && c < cols && r >= 0 && r < rows) cells.add(`${c},${r}`);
      }
    }
  }
  return cells;
}

// col,row is the center cell of the 3x3 footprint.
export function canPlace(col: number, row: number, pathCells: Set<string>, towers: Tower[]): boolean {
  const { cols, rows } = config.grid;
  for (let dc = -1; dc <= 1; dc++) {
    for (let dr = -1; dr <= 1; dr++) {
      const c = col + dc, r = row + dr;
      if (c < 0 || c >= cols || r < 0 || r >= rows) return false;
      if (pathCells.has(`${c},${r}`)) return false;
    }
  }
  if (towers.some(t => Math.abs(t.col - col) <= 2 && Math.abs(t.row - row) <= 2)) return false;
  return true;
}

export function drawPokeBall(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number): void {
  // Top red half
  ctx.beginPath();
  ctx.arc(cx, cy, radius, Math.PI, 2 * Math.PI);
  ctx.fillStyle = "#e03333";
  ctx.fill();

  // Bottom white half
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI);
  ctx.fillStyle = "#f5f5f5";
  ctx.fill();

  // Black band across middle
  ctx.fillStyle = "#202020";
  ctx.fillRect(cx - radius, cy - 1, radius * 2, 2);

  // Outline
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
  ctx.strokeStyle = "#202020";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Center button
  const btn = Math.max(1.5, radius * 0.32);
  ctx.beginPath();
  ctx.arc(cx, cy, btn, 0, 2 * Math.PI);
  ctx.fillStyle = "#f5f5f5";
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = "#202020";
  ctx.stroke();
}

export function drawTowers(
  ctx: CanvasRenderingContext2D,
  towers: Tower[],
  canvasWidth: number,
  canvasHeight: number
): void {
  if (towers.length === 0) return;
  const { x: ox, y: oy } = gridOffset(canvasWidth, canvasHeight);
  const { cellSize } = config.grid;
  ctx.save();

  for (const t of towers) {
    const cx = ox + t.col * cellSize + cellSize / 2;
    const cy = oy + t.row * cellSize + cellSize / 2;
    const r = cellSize * 1.4;
    // Soft drop shadow under ball
    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + r - 1, r - 2, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    drawPokeBall(ctx, cx, cy, r);
  }
  ctx.restore();
}

export function drawRangeCircle(
  ctx: CanvasRenderingContext2D,
  tower: Tower,
  canvasWidth: number,
  canvasHeight: number
): void {
  const { x: ox, y: oy } = gridOffset(canvasWidth, canvasHeight);
  const { cellSize } = config.grid;
  const cx = ox + tower.col * cellSize + cellSize / 2;
  const cy = oy + tower.row * cellSize + cellSize / 2;
  const rangePx = config.tower.range * cellSize;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, rangePx, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 240, 200, 0.18)";
  ctx.fill();
  ctx.setLineDash([4, 3]);
  ctx.strokeStyle = "rgba(32, 32, 32, 0.65)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

export function drawHover(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  valid: boolean,
  canvasWidth: number,
  canvasHeight: number
): void {
  const { x: ox, y: oy } = gridOffset(canvasWidth, canvasHeight);
  const { cellSize } = config.grid;
  // Highlight the full 3x3 footprint centered on col,row
  const x = ox + (col - 1) * cellSize;
  const y = oy + (row - 1) * cellSize;
  const size = cellSize * 3;
  ctx.save();
  ctx.fillStyle = valid ? "rgba(255, 240, 180, 0.45)" : "rgba(200, 50, 50, 0.35)";
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = valid ? "#fff8c8" : "#ff8080";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
  ctx.restore();
}
