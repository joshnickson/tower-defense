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
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, config.tower.projectileRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#f0c040";
    ctx.fill();
    ctx.restore();
  }
}
