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

export function canPlace(col: number, row: number, pathCells: Set<string>, towers: Tower[]): boolean {
  const { cols, rows } = config.grid;
  if (col < 0 || col >= cols || row < 0 || row >= rows) return false;
  if (pathCells.has(`${col},${row}`)) return false;
  if (towers.some(t => t.col === col && t.row === row)) return false;
  return true;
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
  ctx.fillStyle = "#2a5fb8";
  for (const t of towers) {
    ctx.fillRect(ox + t.col * cellSize + 1, oy + t.row * cellSize + 1, cellSize - 2, cellSize - 2);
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
  ctx.fillStyle = "rgba(42, 95, 184, 0.08)";
  ctx.fill();
  ctx.strokeStyle = "rgba(42, 95, 184, 0.5)";
  ctx.lineWidth = 1;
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
  ctx.save();
  ctx.fillStyle = valid ? "rgba(42, 95, 184, 0.4)" : "rgba(200, 50, 50, 0.3)";
  ctx.fillRect(ox + col * cellSize, oy + row * cellSize, cellSize, cellSize);
  ctx.restore();
}
