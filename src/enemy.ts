import config from "./config";
import { gridOffset, cellCenter } from "./grid";

export class Enemy {
  x: number;
  y: number;
  done: boolean = false;

  private pts: { x: number; y: number }[];
  private targetIndex: number = 1;

  constructor(canvasWidth: number, canvasHeight: number) {
    const { x: ox, y: oy } = gridOffset(canvasWidth, canvasHeight);
    this.pts = config.path.waypoints.map(([col, row]) => cellCenter(col, row, ox, oy));
    this.x = this.pts[0]!.x;
    this.y = this.pts[0]!.y;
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
      this.targetIndex++;
      if (this.targetIndex >= this.pts.length) {
        this.done = true;
      }
    } else {
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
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
