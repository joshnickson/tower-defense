import config from "./config";
import { gridOffset, cellCenter } from "./grid";

export class Enemy {
  x: number;
  y: number;
  done: boolean = false;

  private pts: { x: number; y: number }[];
  private prevIndex: number = 0;
  private targetIndex: number = 1;
  private segProgress: number = 0;

  constructor(canvasWidth: number, canvasHeight: number) {
    const { x: ox, y: oy } = gridOffset(canvasWidth, canvasHeight);
    this.pts = config.path.waypoints.map(([col, row]) => cellCenter(col, row, ox, oy));
    this.x = this.pts[0]!.x;
    this.y = this.pts[0]!.y;
  }

  resize(canvasWidth: number, canvasHeight: number): void {
    if (this.done) return;
    const { x: ox, y: oy } = gridOffset(canvasWidth, canvasHeight);
    this.pts = config.path.waypoints.map(([col, row]) => cellCenter(col, row, ox, oy));
    const prev = this.pts[this.prevIndex]!;
    const curr = this.pts[this.targetIndex]!;
    this.x = prev.x + (curr.x - prev.x) * this.segProgress;
    this.y = prev.y + (curr.y - prev.y) * this.segProgress;
  }

  update(dt: number): void {
    if (this.done) return;
    const target = this.pts[this.targetIndex]!;
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy);
    const step = config.enemy.speed * dt;

    if (step >= dist) {
      this.x = target.x;
      this.y = target.y;
      this.prevIndex = this.targetIndex;
      this.segProgress = 0;
      this.targetIndex++;
      if (this.targetIndex >= this.pts.length) {
        this.done = true;
      }
    } else {
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
      const prev = this.pts[this.prevIndex]!;
      const segLen = Math.hypot(target.x - prev.x, target.y - prev.y);
      this.segProgress = segLen > 0 ? Math.hypot(this.x - prev.x, this.y - prev.y) / segLen : 0;
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (this.done) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, config.enemy.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#e03030";
    ctx.fill();
    ctx.restore();
  }
}
