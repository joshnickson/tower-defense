import config from "./config";
import { Enemy } from "./enemy";

export class Projectile {
  x: number;
  y: number;
  done: boolean = false;

  private target: Enemy;

  constructor(x: number, y: number, target: Enemy) {
    this.x = x;
    this.y = y;
    this.target = target;
  }

  shift(dx: number, dy: number): void {
    this.x += dx;
    this.y += dy;
  }

  update(dt: number): void {
    if (this.done) return;
    if (this.target.done) {
      this.done = true;
      return;
    }

    const { projectileSpeed, projectileDamage, projectileRadius } = config.tower;
    const dx = this.target.x - this.x;
    const dy = this.target.y - this.y;
    const dist = Math.hypot(dx, dy);
    const hitThreshold = config.enemy.radius + projectileRadius;

    if (dist <= hitThreshold) {
      this.target.takeDamage(projectileDamage);
      this.done = true;
      return;
    }

    const step = projectileSpeed * dt;
    if (step >= dist) {
      this.x = this.target.x;
      this.y = this.target.y;
      this.target.takeDamage(projectileDamage);
      this.done = true;
    } else {
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (this.done) return;
    const r = config.tower.projectileRadius;
    ctx.save();

    // Top red half
    ctx.beginPath();
    ctx.arc(this.x, this.y, r, Math.PI, 2 * Math.PI);
    ctx.fillStyle = "#e03333";
    ctx.fill();

    // Bottom white half
    ctx.beginPath();
    ctx.arc(this.x, this.y, r, 0, Math.PI);
    ctx.fillStyle = "#f5f5f5";
    ctx.fill();

    // Black band
    ctx.fillStyle = "#202020";
    ctx.fillRect(this.x - r, this.y - 0.5, r * 2, 1);

    // Outline
    ctx.beginPath();
    ctx.arc(this.x, this.y, r, 0, 2 * Math.PI);
    ctx.strokeStyle = "#202020";
    ctx.lineWidth = 0.8;
    ctx.stroke();

    ctx.restore();
  }
}
