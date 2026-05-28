import config from "./config";
import { buildPathPolyline, positionAtDistance, PathPolyline } from "./path-curve";

export class Enemy {
  x: number;
  y: number;
  done: boolean = false;
  reachedEnd: boolean = false;
  hp: number;

  private polyline: PathPolyline;
  private distTraveled: number = 0;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.polyline = buildPathPolyline(canvasWidth, canvasHeight);
    this.x = this.polyline.points[0]!.x;
    this.y = this.polyline.points[0]!.y;
    this.hp = config.enemy.hp;
  }

  get progress(): number {
    return this.distTraveled;
  }

  takeDamage(amount: number): void {
    this.hp -= amount;
    if (this.hp <= 0) this.done = true;
  }

  resize(canvasWidth: number, canvasHeight: number): void {
    if (this.done) return;
    this.polyline = buildPathPolyline(canvasWidth, canvasHeight);
    const pos = positionAtDistance(this.polyline, this.distTraveled);
    this.x = pos.x;
    this.y = pos.y;
  }

  update(dt: number): void {
    if (this.done) return;
    this.distTraveled += config.enemy.speed * dt;
    if (this.distTraveled >= this.polyline.totalLength) {
      this.done = true;
      this.reachedEnd = true;
      return;
    }
    const pos = positionAtDistance(this.polyline, this.distTraveled);
    this.x = pos.x;
    this.y = pos.y;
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
